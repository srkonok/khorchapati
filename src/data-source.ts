import { DataSource } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { config } from 'dotenv';
import { User } from './users/entities/user.entity';
import { Family } from './families/entities/family.entity';
import { FamilyMember } from './families/entities/family-member.entity';
import { Category } from './categories/entities/category.entity';
import { Wallet } from './wallets/entities/wallet.entity';
import { Budget } from './budgets/entities/budget.entity';
import { Transaction } from './transactions/entities/transaction.entity';
import { Staff } from './staff/entities/staff.entity';
import { StaffAttendance } from './staff/entities/staff-attendance.entity';
import { StaffSalary } from './staff/entities/staff-salary.entity';
import { Car } from './cars/entities/car.entity';
import { FuelLog } from './cars/entities/fuel-log.entity';
import { Bill } from './bills/entities/bill.entity';
import { Subscription } from './subscriptions/entities/subscription.entity';
import { StorageUsage } from './storage/storage-usage.entity';
import { Document } from './documents/entities/document.entity';
import { Notification } from './notifications/notification.entity';
import { AuditLog } from './audit-logs/audit-log.entity';
import { Setting } from './settings/setting.entity';
import { Reminder } from './reminders/reminder.entity';
import { AiAlert } from './ai/entities/ai-alert.entity';
import { RefreshToken } from './auth/entities/refresh-token.entity';

config(); // Load .env

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  username: process.env.DB_USERNAME || 'khorchapati_user',
  password: process.env.DB_PASSWORD || 'khorchapati_password',
  database: process.env.DB_DATABASE || 'khorchapati',
  synchronize: false, // AS PER THE LAW
  logging: true,
  entities: [
    User, Family, FamilyMember, Category, Wallet, Budget, Transaction,
    Staff, StaffAttendance, StaffSalary, Car, FuelLog, Bill,
    Subscription, StorageUsage, Document, Notification, AuditLog,
    Setting, Reminder, AiAlert, RefreshToken
  ],
  migrations: ['./src/migrations/*.ts'],
  subscribers: [],
});
