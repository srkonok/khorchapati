import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DashboardService } from './services/dashboard.service';
import { DashboardController } from './controllers/dashboard.controller';
import { Transaction } from '../transactions/entities/transaction.entity';
import { Wallet } from '../wallets/entities/wallet.entity';
import { Bill } from '../bills/entities/bill.entity';
import { Staff } from '../staff/entities/staff.entity';
import { StaffSalary } from '../staff/entities/staff-salary.entity';
import { FuelLog } from '../cars/entities/fuel-log.entity';
import { AiAlert } from '../ai/entities/ai-alert.entity';
import { Budget } from '../budgets/entities/budget.entity';
import { FamiliesModule } from '../families/families.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Transaction, Wallet, Bill, Staff, StaffSalary, FuelLog, AiAlert, Budget]),
    FamiliesModule,
  ],
  providers: [DashboardService],
  controllers: [DashboardController],
})
export class DashboardModule {}
