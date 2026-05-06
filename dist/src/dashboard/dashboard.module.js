"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DashboardModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const dashboard_service_1 = require("./services/dashboard.service");
const dashboard_controller_1 = require("./controllers/dashboard.controller");
const transaction_entity_1 = require("../transactions/entities/transaction.entity");
const wallet_entity_1 = require("../wallets/entities/wallet.entity");
const bill_entity_1 = require("../bills/entities/bill.entity");
const staff_entity_1 = require("../staff/entities/staff.entity");
const staff_salary_entity_1 = require("../staff/entities/staff-salary.entity");
const fuel_log_entity_1 = require("../cars/entities/fuel-log.entity");
const ai_alert_entity_1 = require("../ai/entities/ai-alert.entity");
const budget_entity_1 = require("../budgets/entities/budget.entity");
const families_module_1 = require("../families/families.module");
let DashboardModule = class DashboardModule {
};
exports.DashboardModule = DashboardModule;
exports.DashboardModule = DashboardModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([transaction_entity_1.Transaction, wallet_entity_1.Wallet, bill_entity_1.Bill, staff_entity_1.Staff, staff_salary_entity_1.StaffSalary, fuel_log_entity_1.FuelLog, ai_alert_entity_1.AiAlert, budget_entity_1.Budget]),
            families_module_1.FamiliesModule,
        ],
        providers: [dashboard_service_1.DashboardService],
        controllers: [dashboard_controller_1.DashboardController],
    })
], DashboardModule);
//# sourceMappingURL=dashboard.module.js.map