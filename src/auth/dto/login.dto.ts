import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEmail,
  IsNotEmpty,
  IsString,
  Matches,
  ValidateIf,
} from 'class-validator';
import { BD_MOBILE, BD_MOBILE_MSG } from './constants';

export class LoginDto {
  @ApiPropertyOptional({ example: '01711223344', description: 'Registered mobile number. Provide mobile OR email.' })
  @ValidateIf((o) => !o.email)
  @IsNotEmpty({ message: 'Provide a mobile number or email address.' })
  @Matches(BD_MOBILE, { message: BD_MOBILE_MSG })
  mobile?: string;

  @ApiPropertyOptional({ example: 'demo@example.com', description: 'Registered email address. Provide mobile OR email.' })
  @ValidateIf((o) => !o.mobile)
  @IsNotEmpty({ message: 'Provide a mobile number or email address.' })
  @IsEmail({}, { message: 'Enter a valid email address.' })
  email?: string;

  @ApiProperty({ example: 'password123' })
  @IsString()
  @IsNotEmpty({ message: 'Password is required.' })
  password: string;
}
