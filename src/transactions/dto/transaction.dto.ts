import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsEnum, IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateTransactionDto {
  @ApiProperty({ example: '768c85c2-9e9c-4dba-8bb4-ee478ae06c21', description: 'Family ID' })
  @IsString()
  @IsNotEmpty()
  family_id: string;

  @ApiProperty({ example: '878c85c2-9e9c-4dba-8bb4-ee478ae06c21', description: 'Wallet ID' })
  @IsString()
  @IsNotEmpty()
  wallet_id: string;

  @ApiProperty({ example: '988c85c2-9e9c-4dba-8bb4-ee478ae06c21', description: 'Category ID' })
  @IsString()
  @IsNotEmpty()
  category_id: string;

  @ApiProperty({ example: 1200, description: 'Amount in BDT' })
  @IsNumber()
  @IsPositive()
  @Type(() => Number)
  amount: number;

  @ApiProperty({ example: 'expense', enum: ['income', 'expense'] })
  @IsEnum(['income', 'expense'])
  @IsNotEmpty()
  type: string;

  @ApiPropertyOptional({ example: 'cash' })
  @IsString()
  @IsOptional()
  payment_method?: string;

  @ApiPropertyOptional({ example: 'Daily groceries' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({ example: '2026-05-06T11:38:00Z' })
  @IsDateString()
  @IsOptional()
  transaction_date?: Date;
}
