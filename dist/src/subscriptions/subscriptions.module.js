"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SubscriptionsModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const subscriptions_service_1 = require("./services/subscriptions.service");
const subscription_limits_service_1 = require("./services/subscription-limits.service");
const subscriptions_controller_1 = require("./controllers/subscriptions.controller");
const subscription_entity_1 = require("./entities/subscription.entity");
const transaction_entity_1 = require("../transactions/entities/transaction.entity");
const staff_entity_1 = require("../staff/entities/staff.entity");
const car_entity_1 = require("../cars/entities/car.entity");
const families_module_1 = require("../families/families.module");
let SubscriptionsModule = class SubscriptionsModule {
};
exports.SubscriptionsModule = SubscriptionsModule;
exports.SubscriptionsModule = SubscriptionsModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([subscription_entity_1.Subscription, transaction_entity_1.Transaction, staff_entity_1.Staff, car_entity_1.Car]),
            families_module_1.FamiliesModule,
        ],
        providers: [subscriptions_service_1.SubscriptionsService, subscription_limits_service_1.SubscriptionLimitsService],
        controllers: [subscriptions_controller_1.SubscriptionsController],
        exports: [subscriptions_service_1.SubscriptionsService, subscription_limits_service_1.SubscriptionLimitsService],
    })
], SubscriptionsModule);
//# sourceMappingURL=subscriptions.module.js.map