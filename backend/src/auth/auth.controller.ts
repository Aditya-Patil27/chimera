import { Controller, Get, Req, Res, UseGuards, Logger } from '@nestjs/common';
import type { Response } from 'express';
import { ConfigService } from '@nestjs/config';
import { GoogleAuthGuard } from './guards/google-auth.guard';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { AuthService, GoogleUser } from './auth.service';

@Controller('auth')
export class AuthController {
  private readonly logger = new Logger(AuthController.name);

  constructor(
    private authService: AuthService,
    private configService: ConfigService,
  ) {}

  @Get('google')
  @UseGuards(GoogleAuthGuard)
  async googleAuth() {
    // Guard will redirect to Google
  }

  @Get('google/callback')
  @UseGuards(GoogleAuthGuard)
  async googleAuthCallback(@Req() req: any, @Res() res: Response) {
    try {
      const googleUser: GoogleUser = req.user;
      this.logger.log(`Google callback for ${googleUser.email}`);

      const { accessToken, user } = await this.authService.handleGoogleLogin(googleUser);

      // Redirect to frontend with token
      const frontendUrl = this.configService.get<string>('frontend.url') || this.configService.get<string>('FRONTEND_URL') || 'http://localhost:5173';
      const redirectUrl = `${frontendUrl}/auth/callback?token=${accessToken}&user=${encodeURIComponent(JSON.stringify(user))}`;

      this.logger.log(`Frontend URL: ${frontendUrl}`);
      this.logger.log(`Full redirect URL: ${redirectUrl}`);
      this.logger.log(`Sending HTML redirect page`);

      // Use HTML redirect instead of HTTP redirect to avoid CORS issues
      res.send(`
        <!DOCTYPE html>
        <html>
          <head>
            <title>Redirecting...</title>
            <script>
              console.log('Backend redirect page loaded');
              console.log('Redirecting to:', '${redirectUrl}');
              window.location.href = '${redirectUrl}';
            </script>
          </head>
          <body>
            <p>Redirecting to Chimera...</p>
          </body>
        </html>
      `);

      this.logger.log(`HTML redirect page sent successfully`);
    } catch (error) {
      this.logger.error(`OAuth callback error: ${error.message}`);
      const frontendUrl = this.configService.get<string>('frontend.url') || this.configService.get<string>('FRONTEND_URL') || 'http://localhost:5173';
      res.redirect(`${frontendUrl}/login?error=auth_failed`);
    }
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  async getMe(@Req() req: any) {
    return this.authService.getMe(req.user.sub);
  }

  @Get('logout')
  async logout(@Res() res: Response) {
    const frontendUrl = this.configService.get<string>('frontend.url');
    res.redirect(`${frontendUrl}/login`);
  }
}
