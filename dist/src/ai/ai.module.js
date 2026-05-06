"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AiModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const ai_service_1 = require("./services/ai.service");
const ai_rule_engine_service_1 = require("./services/ai-rule-engine.service");
const ai_controller_1 = require("./controllers/ai.controller");
const ai_alert_entity_1 = require("./entities/ai-alert.entity");
const budget_entity_1 = require("../budgets/entities/budget.entity");
const transaction_entity_1 = require("../transactions/entities/transaction.entity");
const fuel_log_entity_1 = require("../cars/entities/fuel-log.entity");
const staff_entity_1 = require("../staff/entities/staff.entity");
const staff_salary_entity_1 = require("../staff/entities/staff-salary.entity");
const bill_entity_1 = require("../bills/entities/bill.entity");
const storage_usage_entity_1 = require("../storage/storage-usage.entity");
const wallets_module_1 = require("../wallets/wallets.module");
const bills_module_1 = require("../bills/bills.module");
const families_module_1 = require("../families/families.module");
let AiModule = class AiModule {
};
exports.AiModule = AiModule;
exports.AiModule = AiModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([ai_alert_entity_1.AiAlert, budget_entity_1.Budget, transaction_entity_1.Transaction, fuel_log_entity_1.FuelLog, staff_entity_1.Staff, staff_salary_entity_1.StaffSalary, bill_entity_1.Bill, storage_usage_entity_1.StorageUsage]),
            wallets_module_1.WalletsModule,
            bills_module_1.BillsModule,
            families_module_1.FamiliesModule,
        ],
        providers: [ai_service_1.AiService, ai_rule_engine_service_1.AiRuleEngineService],
        controllers: [ai_controller_1.AiController],
        exports: [ai_rule_engine_service_1.AiRuleEngineService],
    })
], AiModule);
//# sourceMappingURL=ai.module.js.map