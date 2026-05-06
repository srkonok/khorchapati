import { ApiProperty } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsString,
  Length,
} from 'class-validator';

export class VerifyOtpDto {
  @ApiProperty({
    example: '01711223344',
    description: 'The mobile number or email used when requesting the OTP.',
  })
  @IsString()
  @IsNotEmpty({ message: 'Identifier (mobile or email) is required.' })
  identifier: string;

  @ApiProperty({ example: '123456', description: '6-digit OTP (use 123456 in development).' })
  @IsString()
  @IsNotEmpty({ message: 'OTP প্রয়োজন' })
  @Length(6, 6, { message: 'OTP অবশ্যই ৬ সংখ্যার হতে হবে' })
  otp: string;
}
