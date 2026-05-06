import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AiService } from './services/ai.service';
import { AiRuleEngineService } from './services/ai-rule-engine.service';
import { AiController } from './controllers/ai.controller';
import { AiAlert } from './entities/ai-alert.entity';
import { Budget } from '../budgets/entities/budget.entity';
import { Transaction } from '../transactions/entities/transaction.entity';
import { FuelLog } from '../cars/entities/fuel-log.entity';
import { Staff } from '../staff/entities/staff.entity';
import { StaffSalary } from '../staff/entities/staff-salary.entity';
import { Bill } from '../bills/entities/bill.entity';
import { StorageUsage } from '../storage/storage-usage.entity';
import { WalletsModule } from '../wallets/wallets.module';
import { BillsModule } from '../bills/bills.module';
import { FamiliesModule } from '../families/families.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([AiAlert, Budget, Transaction, FuelLog, Staff, StaffSalary, Bill, StorageUsage]),
    WalletsModule,
    BillsModule,
    FamiliesModule,
  ],
  providers: [AiService, AiRuleEngineService],
  // AiService now directly uses Transaction, Budget, StaffSalary repos (all registered above)
  controllers: [AiController],
  exports: [AiRuleEngineService],
})
export class AiModule {}
