import { Module, MiddlewareConsumer, NestModule } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';

// Feature modules
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { FamiliesModule } from './families/families.module';
import { CategoriesModule } from './categories/categories.module';
import { WalletsModule } from './wallets/wallets.module';
import { BudgetsModule } from './budgets/budgets.module';
import { TransactionsModule } from './transactions/transactions.module';
import { StaffModule } from './staff/staff.module';
import { CarsModule } from './cars/cars.module';
import { BillsModule } from './bills/bills.module';
import { AiModule } from './ai/ai.module';
import { SubscriptionsModule } from './subscriptions/subscriptions.module';
import { DocumentsModule } from './documents/documents.module';
import { ReportsModule } from './reports/reports.module';
import { NotificationsModule } from './notifications/notifications.module';
import { RemindersModule } from './reminders/reminders.module';
import { SettingsModule } from './settings/settings.module';
import { AuditLogsModule } from './audit-logs/audit-logs.module';
import { StorageModule } from './storage/storage.module';
import { AdminModule } from './admin/admin.module';
import { DashboardModule } from './dashboard/dashboard.module';

// Entities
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

import { CorrelationIdMiddleware } from './common/correlation-id.middleware';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get<string>('DB_HOST', 'localhost'),
        port: configService.get<number>('DB_PORT', 5432),
        username: configService.get<string>('DB_USERNAME', 'khorchapati_user'),
        password: configService.get<string>('DB_PASSWORD', 'khorchapati_password'),
        database: configService.get<string>('DB_DATABASE', 'khorchapati'),
        entities: [
          User, Family, FamilyMember, Category, Wallet, Budget,
          Transaction, Staff, StaffAttendance, StaffSalary, Car, FuelLog,
          Bill, Subscription, StorageUsage, Document, Notification, AuditLog,
          Setting, Reminder, AiAlert, RefreshToken,
        ],
        migrations: [__dirname + '/migrations/*.ts'],
        synchronize: false,
        migrationsRun: configService.get<string>('NODE_ENV') !== 'development',
      }),
    }),
    // Core
    UsersModule,
    AuthModule,
    FamiliesModule,
    CategoriesModule,
    WalletsModule,
    BudgetsModule,
    TransactionsModule,
    // Domain
    StaffModule,
    CarsModule,
    BillsModule,
    DocumentsModule,
    SubscriptionsModule,
    // Intelligence
    AiModule,
    DashboardModule,
    ReportsModule,
    // Cross-cutting
    NotificationsModule,
    RemindersModule,
    SettingsModule,
    AuditLogsModule,
    StorageModule,
    // Admin
    AdminModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(CorrelationIdMiddleware).forRoutes('*');
  }
}
