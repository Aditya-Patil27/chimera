import { IsString, IsArray, IsOptional, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class EmailDataDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  subject?: string;

  @ApiProperty()
  @IsString()
  body: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  sender?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  timestamp?: string;
}

export class ThreadDataDto {
  @ApiProperty({ type: [EmailDataDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => EmailDataDto)
  emails: EmailDataDto[];

  @ApiProperty({ type: [String], required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  participants?: string[];

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  subject?: string;
}

export class ProcessThreadDto {
  @ApiProperty({ type: ThreadDataDto })
  @ValidateNested()
  @Type(() => ThreadDataDto)
  threadData: ThreadDataDto;

  @ApiProperty({ type: [String], required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  agents?: string[];
}

export class QuestionDto {
  @ApiProperty()
  @IsString()
  question: string;

  @ApiProperty({ type: ThreadDataDto })
  @ValidateNested()
  @Type(() => ThreadDataDto)
  threadData: ThreadDataDto;
}