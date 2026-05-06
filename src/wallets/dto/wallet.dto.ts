import { IsString, IsNumber, IsOptional, IsUUID, IsIn } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateWalletDto {
  @IsUUID()
  family_id: string;

  @IsString()
  name: string;

  @IsIn(['cash', 'bank', 'bkash', 'nagad', 'rocket', 'card'])
  type: string;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  current_balance?: number;
}

export class UpdateWalletDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  current_balance?: number;
}
