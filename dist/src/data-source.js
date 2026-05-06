"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppDataSource = void 0;
const typeorm_1 = require("typeorm");
const dotenv_1 = require("dotenv");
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
(0, dotenv_1.config)();
exports.AppDataSource = new typeorm_1.DataSource({
    type: 'postgres',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432'),
    username: process.env.DB_USERNAME || 'khorchapati_user',
    password: process.env.DB_PASSWORD || 'khorchapati_password',
    database: process.env.DB_DATABASE || 'khorchapati',
    synchronize: false,
    logging: true,
    entities: [
        user_entity_1.User, family_entity_1.Family, family_member_entity_1.FamilyMember, category_entity_1.Category, wallet_entity_1.Wallet, budget_entity_1.Budget, transaction_entity_1.Transaction,
        staff_entity_1.Staff, staff_attendance_entity_1.StaffAttendance, staff_salary_entity_1.StaffSalary, car_entity_1.Car, fuel_log_entity_1.FuelLog, bill_entity_1.Bill,
        subscription_entity_1.Subscription, storage_usage_entity_1.StorageUsage, document_entity_1.Document, notification_entity_1.Notification, audit_log_entity_1.AuditLog,
        setting_entity_1.Setting, reminder_entity_1.Reminder, ai_alert_entity_1.AiAlert, refresh_token_entity_1.RefreshToken
    ],
    migrations: ['./src/migrations/*.ts'],
    subscribers: [],
});
//# sourceMappingURL=data-source.js.map