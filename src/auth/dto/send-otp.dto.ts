import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, Matches, ValidateIf } from 'class-validator';
import { BD_MOBILE, BD_MOBILE_MSG } from './constants';

export class SendOtpDto {
  @ApiPropertyOptional({
    example: '01711223344',
    description: 'Mobile number. Provide mobile OR email.',
  })
  @ValidateIf((o) => !o.email)
  @IsNotEmpty({ message: 'Provide a mobile number or email address.' })
  @Matches(BD_MOBILE, { message: BD_MOBILE_MSG })
  mobile?: string;

  @ApiPropertyOptional({
    example: 'demo@example.com',
    description: 'Email address. Provide mobile OR email.',
  })
  @ValidateIf((o) => !o.mobile)
  @IsNotEmpty({ message: 'Provide a mobile number or email address.' })
  @IsEmail({}, { message: 'Enter a valid email address.' })
  email?: string;
}
