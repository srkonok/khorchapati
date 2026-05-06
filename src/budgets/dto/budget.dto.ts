import { IsString, IsNumber, IsOptional, IsUUID, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateBudgetDto {
  @IsUUID()
  family_id: string;

  @IsUUID()
  category_id: string;

  @IsNumber()
  @Type(() => Number)
  @Min(1)
  @Max(12)
  month: number;

  @IsNumber()
  @Type(() => Number)
  @Min(2020)
  year: number;

  @IsNumber()
  @Type(() => Number)
  @Min(0)
  limit_amount: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @Min(50)
  @Max(100)
  warning_threshold?: number;
}

export class UpdateBudgetDto {
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @Min(0)
  limit_amount?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @Min(50)
  @Max(100)
  warning_threshold?: number;
}
