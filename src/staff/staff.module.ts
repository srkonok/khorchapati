import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { StaffService } from './services/staff.service';
import { StaffController } from './controllers/staff.controller';
import { Staff } from './entities/staff.entity';
import { StaffAttendance } from './entities/staff-attendance.entity';
import { StaffSalary } from './entities/staff-salary.entity';
import { FamiliesModule } from '../families/families.module';
import { SubscriptionsModule } from '../subscriptions/subscriptions.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Staff, StaffAttendance, StaffSalary]),
    FamiliesModule,
    SubscriptionsModule,
  ],
  providers: [StaffService],
  controllers: [StaffController],
  exports: [StaffService],
})
export class StaffModule {}
