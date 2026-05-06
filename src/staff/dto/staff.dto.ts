import { IsString, IsNumber, IsOptional, IsUUID, IsDateString, IsIn } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateStaffDto {
  @IsUUID()
  family_id: string;

  @IsString()
  name: string;

  @IsIn(['maid', 'driver', 'cook', 'cleaner', 'guard', 'caretaker'])
  type: string;

  @IsOptional()
  @IsString()
  mobile?: string;

  @IsIn(['monthly', 'daily'])
  salary_type: string;

  @IsNumber()
  @Type(() => Number)
  base_salary: number;

  @IsOptional()
  @IsDateString()
  joining_date?: string;

  @IsOptional()
  @IsIn(['active', 'inactive', 'terminated'])
  status?: string;
}

export class CreateAttendanceDto {
  @IsUUID()
  staff_id: string;

  @IsDateString()
  attendance_date: string;

  @IsIn(['present', 'absent', 'half_day', 'late'])
  status: string;

  @IsOptional()
  @IsString()
  check_in_time?: string;

  @IsOptional()
  @IsString()
  check_out_time?: string;

  @IsOptional()
  @IsString()
  note?: string;
}

export class CalculateSalaryDto {
  @IsNumber()
  @Type(() => Number)
  month: number;

  @IsNumber()
  @Type(() => Number)
  year: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  advance_paid?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  bonus?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  overtime?: number;
}
