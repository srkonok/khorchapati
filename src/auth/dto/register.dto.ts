import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MinLength,
  ValidateIf,
} from 'class-validator';
import { BD_MOBILE, BD_MOBILE_MSG } from './constants';

export class RegisterDto {
  @ApiPropertyOptional({ example: '01711223344', description: 'Bangladesh mobile number. Provide mobile OR email.' })
  @ValidateIf((o) => !o.email)
  @IsNotEmpty({ message: 'Provide a mobile number or email address.' })
  @Matches(BD_MOBILE, { message: BD_MOBILE_MSG })
  mobile?: string;

  @ApiPropertyOptional({ example: 'demo@example.com', description: 'Email address. Provide mobile OR email.' })
  @ValidateIf((o) => !o.mobile)
  @IsNotEmpty({ message: 'Provide a mobile number or email address.' })
  @IsEmail({}, { message: 'Enter a valid email address.' })
  email?: string;

  @ApiPropertyOptional({ example: 'Konok Ahmed' })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiProperty({ example: 'password123', description: 'Password (min 8 characters).' })
  @IsString()
  @IsNotEmpty({ message: 'Password is required.' })
  @MinLength(8, { message: 'Password must be at least 8 characters.' })
  password: string;
}
