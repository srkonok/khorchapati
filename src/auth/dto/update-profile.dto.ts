import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsEmail,
  IsIn,
  IsOptional,
  IsString,
  Matches,
} from 'class-validator';
import { BD_MOBILE, BD_MOBILE_MSG } from './constants';

export class UpdateProfileDto {
  @ApiPropertyOptional({ example: 'Konok Ahmed' })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiPropertyOptional({ example: 'demo@example.com' })
  @IsEmail({}, { message: 'Enter a valid email address.' })
  @IsOptional()
  email?: string;

  @ApiPropertyOptional({ example: '01711223344' })
  @Matches(BD_MOBILE, { message: BD_MOBILE_MSG })
  @IsOptional()
  mobile?: string;

  @ApiPropertyOptional({ example: 'bn', enum: ['bn', 'en'] })
  @IsIn(['bn', 'en'], { message: 'Language must be "bn" or "en".' })
  @IsOptional()
  language?: string;

  @ApiPropertyOptional()
  @IsBoolean()
  @IsOptional()
  pin_enabled?: boolean;
}
