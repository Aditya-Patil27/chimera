import { IsString, IsOptional, IsArray, IsBoolean, IsDateString } from 'class-validator';

export class ThreadDto {
  @IsString()
  id: string;

  @IsString()
  gmail_thread_id: string;

  @IsString()
  subject: string;

  @IsString()
  @IsOptional()
  snippet?: string;

  @IsArray()
  @IsString({ each: true })
  participants: string[];

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  labels?: string[];

  @IsDateString()
  last_message_at: string;

  @IsBoolean()
  unread: boolean;

  @IsBoolean()
  starred: boolean;
}

export class EmailDto {
  @IsString()
  id: string;

  @IsString()
  thread_id: string;

  @IsString()
  gmail_message_id: string;

  @IsString()
  from_email: string;

  @IsString()
  @IsOptional()
  from_name?: string;

  @IsArray()
  @IsString({ each: true })
  to_emails: string[];

  @IsString()
  subject: string;

  @IsString()
  body_text: string;

  @IsString()
  @IsOptional()
  body_html?: string;

  @IsDateString()
  timestamp: string;
}

export class ThreadWithEmailsDto extends ThreadDto {
  emails: EmailDto[];
}
