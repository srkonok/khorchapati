"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SubscriptionLimitsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const subscription_entity_1 = require("../entities/subscription.entity");
const transaction_entity_1 = require("../../transactions/entities/transaction.entity");
const staff_entity_1 = require("../../staff/entities/staff.entity");
const car_entity_1 = require("../../cars/entities/car.entity");
const constants_1 = require("../constants");
let SubscriptionLimitsService = class SubscriptionLimitsService {
    subscriptionRepo;
    transactionRepo;
    staffRepo;
    carRepo;
    constructor(subscriptionRepo, transactionRepo, staffRepo, carRepo) {
        this.subscriptionRepo = subscriptionRepo;
        this.transactionRepo = transactionRepo;
        this.staffRepo = staffRepo;
        this.carRepo = carRepo;
    }
    async getActivePlan(familyId) {
        const sub = await this.subscriptionRepo.findOne({
            where: { family_id: familyId, status: 'active' },
        });
        if (!sub)
            return 'free';
        if (sub.expires_at && new Date(sub.expires_at) < new Date())
            return 'free';
        return sub.plan;
    }
    getLimits(plan) {
        return constants_1.PLAN_LIMITS[plan] ?? constants_1.PLAN_LIMITS.free;
    }
    async enforceTransactionLimit(familyId) {
        const plan = await this.getActivePlan(familyId);
        const limits = this.getLimits(plan);
        if (limits.transactions_per_month === Infinity)
            return;
        const now = new Date();
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        const count = await this.transactionRepo
            .createQueryBuilder('t')
            .where('t.family_id = :familyId', { familyId })
            .andWhere('t.type = :type', { type: 'expense' })
            .andWhere('t.transaction_date >= :start', { start: monthStart })
            .getCount();
        if (count >= limits.transactions_per_month) {
            throw new common_1.ForbiddenException(`Free plan limit reached: ${limits.transactions_per_month} expense entries per month. Upgrade to continue adding entries.`);
        }
    }
    async enforceStaffLimit(familyId) {
        const plan = await this.getActivePlan(familyId);
        const limits = this.getLimits(plan);
        if (limits.max_staff === Infinity)
            return;
        const count = await this.staffRepo.count({ where: { family_id: familyId, status: 'active' } });
        if (count >= limits.max_staff) {
            throw new common_1.ForbiddenException(`Free plan limit reached: ${limits.max_staff} staff member. Upgrade to add more staff.`);
        }
    }
    async enforceCarLimit(familyId) {
        const plan = await this.getActivePlan(familyId);
        const limits = this.getLimits(plan);
        if (limits.max_cars === Infinity)
            return;
        const count = await this.carRepo.count({ where: { family_id: familyId } });
        if (count >= limits.max_cars) {
            throw new common_1.ForbiddenException(`Free plan limit reached: ${limits.max_cars} car. Upgrade to add more cars.`);
        }
    }
    async enforceCanISpendLimit(familyId) {
        const plan = await this.getActivePlan(familyId);
        const limits = this.getLimits(plan);
        if (limits.can_i_spend_per_month === Infinity)
            return;
    }
    async canUseFeature(familyId, feature) {
        const plan = await this.getActivePlan(familyId);
        const limits = this.getLimits(plan);
        const val = limits[feature];
        if (typeof val === 'boolean')
            return val;
        return true;
    }
    async getPlanInfo(familyId) {
        const plan = await this.getActivePlan(familyId);
        const limits = this.getLimits(plan);
        return { plan, limits };
    }
};
exports.SubscriptionLimitsService = SubscriptionLimitsService;
exports.SubscriptionLimitsService = SubscriptionLimitsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(subscription_entity_1.Subscription)),
    __param(1, (0, typeorm_1.InjectRepository)(transaction_entity_1.Transaction)),
    __param(2, (0, typeorm_1.InjectRepository)(staff_entity_1.Staff)),
    __param(3, (0, typeorm_1.InjectRepository)(car_entity_1.Car)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], SubscriptionLimitsService);
//# sourceMappingURL=subscription-limits.service.js.map