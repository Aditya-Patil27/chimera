import { Injectable, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { SupabaseService } from '../database/supabase.service';
import { google } from 'googleapis';

export interface GoogleUser {
  googleId: string;
  email: string;
  firstName: string;
  lastName: string;
  picture: string;
  accessToken: string;
  refreshToken: string;
}

export interface JwtPayload {
  sub: string;
  email: string;
  googleId: string;
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  private oauth2Client: any;

  constructor(
    private jwtService: JwtService,
    private configService: ConfigService,
    private supabaseService: SupabaseService,
  ) {
    this.oauth2Client = new google.auth.OAuth2(
      this.configService.get<string>('google.clientId'),
      this.configService.get<string>('google.clientSecret'),
      this.configService.get<string>('google.callbackUrl'),
    );
  }

  async handleGoogleLogin(googleUser: GoogleUser) {
    this.logger.log(`Processing login for ${googleUser.email}`);

    // Create or get user in Supabase Auth
    const supabase = this.supabaseService.getClient();

    // Check if user exists by querying the users table
    const { data: usersData } = await supabase.auth.admin.listUsers();
    const existingUser = usersData?.users?.find((u: any) => u.email === googleUser.email);

    let userId: string;

    if (existingUser) {
      userId = existingUser.id;
      this.logger.log(`Existing user found: ${userId}`);
    } else {
      // Create new user
      const { data: newUser, error } = await supabase.auth.admin.createUser({
        email: googleUser.email,
        email_confirm: true,
        user_metadata: {
          google_id: googleUser.googleId,
          first_name: googleUser.firstName,
          last_name: googleUser.lastName,
          avatar_url: googleUser.picture,
        },
      });

      if (error) {
        this.logger.error(`Failed to create user: ${error.message}`);
        throw error;
      }

      userId = newUser.user.id;
      this.logger.log(`New user created: ${userId}`);
    }

    // Calculate token expiry (Google tokens typically expire in 1 hour)
    const expiresAt = new Date(Date.now() + 3600 * 1000);

    // Save Google OAuth tokens
    await this.supabaseService.saveUserToken(
      userId,
      googleUser.accessToken,
      googleUser.refreshToken,
      expiresAt,
    );

    // Generate JWT for our app
    const payload: JwtPayload = {
      sub: userId,
      email: googleUser.email,
      googleId: googleUser.googleId,
    };

    const accessToken = this.jwtService.sign(payload);

    return {
      accessToken,
      user: {
        id: userId,
        email: googleUser.email,
        firstName: googleUser.firstName,
        lastName: googleUser.lastName,
        picture: googleUser.picture,
      },
    };
  }

  async refreshGoogleToken(userId: string): Promise<string> {
    const tokenData = await this.supabaseService.getUserToken(userId);

    if (!tokenData?.refresh_token) {
      throw new Error('No refresh token available');
    }

    this.oauth2Client.setCredentials({
      refresh_token: tokenData.refresh_token,
    });

    const { credentials } = await this.oauth2Client.refreshAccessToken();
    const newAccessToken = credentials.access_token;
    const expiresAt = new Date(credentials.expiry_date || Date.now() + 3600 * 1000);

    await this.supabaseService.updateAccessToken(userId, newAccessToken, expiresAt);

    return newAccessToken;
  }

  async getValidAccessToken(userId: string): Promise<string> {
    const tokenData = await this.supabaseService.getUserToken(userId);

    if (!tokenData) {
      throw new Error('No token data found for user');
    }

    const expiresAt = new Date(tokenData.expires_at);
    const now = new Date();

    // Refresh if token expires in less than 5 minutes
    if (expiresAt.getTime() - now.getTime() < 5 * 60 * 1000) {
      this.logger.log(`Refreshing expired token for user ${userId}`);
      return this.refreshGoogleToken(userId);
    }

    return tokenData.access_token;
  }

  async getMe(userId: string) {
    const supabase = this.supabaseService.getClient();
    const { data, error } = await supabase.auth.admin.getUserById(userId);

    if (error) throw error;

    return {
      id: data.user.id,
      email: data.user.email,
      firstName: data.user.user_metadata?.first_name,
      lastName: data.user.user_metadata?.last_name,
      picture: data.user.user_metadata?.avatar_url,
    };
  }
}
