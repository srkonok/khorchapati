"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const typeorm_1 = require("@nestjs/typeorm");
const app_controller_1 = require("./app.controller");
const app_service_1 = require("./app.service");
const users_module_1 = require("./users/users.module");
const auth_module_1 = require("./auth/auth.module");
const families_module_1 = require("./families/families.module");
const categories_module_1 = require("./categories/categories.module");
const wallets_module_1 = require("./wallets/wallets.module");
const budgets_module_1 = require("./budgets/budgets.module");
const transactions_module_1 = require("./transactions/transactions.module");
const staff_module_1 = require("./staff/staff.module");
const cars_module_1 = require("./cars/cars.module");
const bills_module_1 = require("./bills/bills.module");
const ai_module_1 = require("./ai/ai.module");
const subscriptions_module_1 = require("./subscriptions/subscriptions.module");
const documents_module_1 = require("./documents/documents.module");
const reports_module_1 = require("./reports/reports.module");
const notifications_module_1 = require("./notifications/notifications.module");
const reminders_module_1 = require("./reminders/reminders.module");
const settings_module_1 = require("./settings/settings.module");
const audit_logs_module_1 = require("./audit-logs/audit-logs.module");
const storage_module_1 = require("./storage/storage.module");
const admin_module_1 = require("./admin/admin.module");
const dashboard_module_1 = require("./dashboard/dashboard.module");
const user_entity_1 = require("./users/entities/user.entity");
const family_entity_1 = require("./families/entities/family.entity");
const family_member_entity_1 = require("./families/entities/family-member.entity");
const category_entity_1 = require("./categories/entities/category.entity");
const wallet_entity_1 = require("./wallets/entities/wallet.entity");
const budget_entity_1 = require("./budgets/entities/budget.entity");
const transaction_entity_1 = require("./transactions/entities/transaction.entity");
const staff_entity_1 = require("./staff/entities/staff.entity");
const staff_attendance_entity_1 = require("./staff/entities/staff-attendance.entity");
const staff_salary_entity_1 = require("./staff/entities/staff-salary.entity");
const car_entity_1 = require("./cars/entities/car.entity");
const fuel_log_entity_1 = require("./cars/entities/fuel-log.entity");
const bill_entity_1 = require("./bills/entities/bill.entity");
const subscription_entity_1 = require("./subscriptions/entities/subscription.entity");
const storage_usage_entity_1 = require("./storage/storage-usage.entity");
const document_entity_1 = require("./documents/entities/document.entity");
const notification_entity_1 = require("./notifications/notification.entity");
const audit_log_entity_1 = require("./audit-logs/audit-log.entity");
const setting_entity_1 = require("./settings/setting.entity");
const reminder_entity_1 = require("./reminders/reminder.entity");
const ai_alert_entity_1 = require("./ai/entities/ai-alert.entity");
const refresh_token_entity_1 = require("./auth/entities/refresh-token.entity");
const correlation_id_middleware_1 = require("./common/correlation-id.middleware");
let AppModule = class AppModule {
    configure(consumer) {
        consumer.apply(correlation_id_middleware_1.CorrelationIdMiddleware).forRoutes('*');
    }
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({
                isGlobal: true,
                envFilePath: '.env',
            }),
            typeorm_1.TypeOrmModule.forRootAsync({
                imports: [config_1.ConfigModule],
                inject: [config_1.ConfigService],
                useFactory: (configService) => ({
                    type: 'postgres',
                    host: configService.get('DB_HOST', 'localhost'),
                    port: configService.get('DB_PORT', 5432),
                    username: configService.get('DB_USERNAME', 'khorchapati_user'),
                    password: configService.get('DB_PASSWORD', 'khorchapati_password'),
                    database: configService.get('DB_DATABASE', 'khorchapati'),
                    entities: [
                        user_entity_1.User, family_entity_1.Family, family_member_entity_1.FamilyMember, category_entity_1.Category, wallet_entity_1.Wallet, budget_entity_1.Budget,
                        transaction_entity_1.Transaction, staff_entity_1.Staff, staff_attendance_entity_1.StaffAttendance, staff_salary_entity_1.StaffSalary, car_entity_1.Car, fuel_log_entity_1.FuelLog,
                        bill_entity_1.Bill, subscription_entity_1.Subscription, storage_usage_entity_1.StorageUsage, document_entity_1.Document, notification_entity_1.Notification, audit_log_entity_1.AuditLog,
                        setting_entity_1.Setting, reminder_entity_1.Reminder, ai_alert_entity_1.AiAlert, refresh_token_entity_1.RefreshToken,
                    ],
                    migrations: [__dirname + '/migrations/*.ts'],
                    synchronize: false,
                    migrationsRun: configService.get('NODE_ENV') !== 'development',
                }),
            }),
            users_module_1.UsersModule,
            auth_module_1.AuthModule,
            families_module_1.FamiliesModule,
            categories_module_1.CategoriesModule,
            wallets_module_1.WalletsModule,
            budgets_module_1.BudgetsModule,
            transactions_module_1.TransactionsModule,
            staff_module_1.StaffModule,
            cars_module_1.CarsModule,
            bills_module_1.BillsModule,
            documents_module_1.DocumentsModule,
            subscriptions_module_1.SubscriptionsModule,
            ai_module_1.AiModule,
            dashboard_module_1.DashboardModule,
            reports_module_1.ReportsModule,
            notifications_module_1.NotificationsModule,
            reminders_module_1.RemindersModule,
            settings_module_1.SettingsModule,
            audit_logs_module_1.AuditLogsModule,
            storage_module_1.StorageModule,
            admin_module_1.AdminModule,
        ],
        controllers: [app_controller_1.AppController],
        providers: [app_service_1.AppService],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map