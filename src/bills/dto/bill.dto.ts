import { IsString, IsNumber, IsOptional, IsUUID, IsBoolean, IsDateString, IsIn } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateBillDto {
  @IsUUID()
  family_id: string;

  @IsIn([
    'electricity', 'gas', 'wasa', 'internet', 'service_charge', 'rent_emi',
    'school_fee', 'credit_card', 'car_insurance', 'tax_token', 'fitness',
    'ips_service', 'solar_service', 'generator_service', 'other',
  ])
  bill_type: string;

  @IsString()
  title: string;

  @IsNumber()
  @Type(() => Number)
  amount: number;

  @IsDateString()
  due_date: string;

  @IsOptional()
  @IsIn(['cash', 'bank', 'bkash', 'nagad', 'rocket', 'card'])
  payment_method?: string;

  @IsOptional()
  @IsBoolean()
  reminder_enabled?: boolean;
}

export class UpdateBillDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  amount?: number;

  @IsOptional()
  @IsDateString()
  due_date?: string;

  @IsOptional()
  @IsBoolean()
  reminder_enabled?: boolean;
}
