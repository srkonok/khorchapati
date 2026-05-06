import { ApiProperty } from '@nestjs/swagger';

export class CreateTransactionDto {
  @ApiProperty({ example: '768c85c2-9e9c-4dba-8bb4-ee478ae06c21', description: 'Family ID' })
  family_id: string;

  @ApiProperty({ example: '878c85c2-9e9c-4dba-8bb4-ee478ae06c21', description: 'Wallet ID' })
  wallet_id: string;

  @ApiProperty({ example: '988c85c2-9e9c-4dba-8bb4-ee478ae06c21', description: 'Category ID' })
  category_id: string;

  @ApiProperty({ example: 1200, description: 'Amount in BDT' })
  amount: number;

  @ApiProperty({ example: 'expense', enum: ['income', 'expense'] })
  type: string;

  @ApiProperty({ example: 'Daily groceries', required: false })
  description?: string;

  @ApiProperty({ example: '2026-05-06T11:38:00Z', required: false })
  transaction_date?: Date;
}
