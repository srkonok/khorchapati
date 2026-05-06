import { IsString, IsNumber, IsOptional, IsUUID, IsIn } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateCarDto {
  @IsUUID()
  family_id: string;

  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  brand?: string;

  @IsOptional()
  @IsString()
  model?: string;

  @IsOptional()
  @IsString()
  registration_number?: string;

  @IsOptional()
  @IsIn(['petrol', 'diesel', 'octane', 'cng', 'electric', 'hybrid'])
  fuel_type?: string;

  @IsOptional()
  @IsUUID()
  default_driver_staff_id?: string;
}

export class CreateFuelLogDto {
  @IsUUID()
  car_id: string;

  @IsOptional()
  @IsUUID()
  driver_staff_id?: string;

  @IsString()
  fuel_date: string;

  @IsNumber()
  @Type(() => Number)
  amount_bdt: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  litres?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  odometer?: number;

  @IsOptional()
  @IsString()
  fuel_station?: string;

  @IsOptional()
  @IsString()
  receipt_url?: string;
}
