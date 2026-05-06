import { Module } from '@nestjs/common';
import { ReportsService } from './services/reports.service';
import { ReportsController } from './controllers/reports.controller';
import { TransactionsModule } from '../transactions/transactions.module';
import { StaffModule } from '../staff/staff.module';
import { CarsModule } from '../cars/cars.module';
import { BillsModule } from '../bills/bills.module';

@Module({
  imports: [TransactionsModule, StaffModule, CarsModule, BillsModule],
  providers: [ReportsService],
  controllers: [ReportsController],
})
export class ReportsModule {}
