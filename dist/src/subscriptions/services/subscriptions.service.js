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
exports.SubscriptionsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const subscription_entity_1 = require("../entities/subscription.entity");
const families_service_1 = require("../../families/services/families.service");
const constants_1 = require("../constants");
let SubscriptionsService = class SubscriptionsService {
    subscriptionsRepository;
    familiesService;
    constructor(subscriptionsRepository, familiesService) {
        this.subscriptionsRepository = subscriptionsRepository;
        this.familiesService = familiesService;
    }
    async verifyAccess(familyId, userId) {
        const families = await this.familiesService.findByUser(userId);
        if (!families.some(f => f.id === familyId)) {
            throw new common_1.UnauthorizedException('Unauthorized family access');
        }
    }
    async findByFamily(familyId, userId) {
        await this.verifyAccess(familyId, userId);
        let sub = await this.subscriptionsRepository.findOne({ where: { family_id: familyId } });
        if (!sub) {
            sub = await this.createFreePlan(familyId);
        }
        const limits = constants_1.PLAN_LIMITS[sub.plan] || constants_1.PLAN_LIMITS.free;
        return { ...sub, limits };
    }
    async getActivePlan(familyId) {
        const sub = await this.subscriptionsRepository.findOne({ where: { family_id: familyId, status: 'active' } });
        if (!sub)
            return 'free';
        if (sub.expires_at && new Date(sub.expires_at) < new Date()) {
            await this.subscriptionsRepository.update(sub.id, { status: 'expired' });
            return 'free';
        }
        return sub.plan;
    }
    async getLimits(familyId) {
        const plan = await this.getActivePlan(familyId);
        return constants_1.PLAN_LIMITS[plan] || constants_1.PLAN_LIMITS.free;
    }
    async createFreePlan(familyId) {
        const sub = this.subscriptionsRepository.create({
            family_id: familyId,
            plan: 'free',
            status: 'active',
            price_bdt: 0,
            started_at: new Date(),
        });
        return this.subscriptionsRepository.save(sub);
    }
    async upgrade(familyId, plan, priceBdt, monthsDuration) {
        let sub = await this.subscriptionsRepository.findOne({ where: { family_id: familyId } });
        if (!sub)
            sub = this.subscriptionsRepository.create({ family_id: familyId });
        const expiresAt = new Date();
        expiresAt.setMonth(expiresAt.getMonth() + monthsDuration);
        sub.plan = plan;
        sub.status = 'active';
        sub.price_bdt = priceBdt;
        sub.started_at = new Date();
        sub.expires_at = expiresAt;
        return this.subscriptionsRepository.save(sub);
    }
    async upgradeToLaunchPack(familyId, userId) {
        await this.verifyAccess(familyId, userId);
        return this.upgrade(familyId, 'launch_pack', 99, 3);
    }
    async upgradeToMonthly(familyId, userId) {
        await this.verifyAccess(familyId, userId);
        return this.upgrade(familyId, 'family_basic', 99, 1);
    }
    async upgradeToYearly(familyId, userId) {
        await this.verifyAccess(familyId, userId);
        return this.upgrade(familyId, 'family_yearly', 999, 12);
    }
    async cancel(familyId, userId) {
        await this.verifyAccess(familyId, userId);
        const sub = await this.subscriptionsRepository.findOne({ where: { family_id: familyId } });
        if (!sub)
            throw new common_1.NotFoundException('Subscription not found');
        sub.status = 'cancelled';
        return this.subscriptionsRepository.save(sub);
    }
};
exports.SubscriptionsService = SubscriptionsService;
exports.SubscriptionsService = SubscriptionsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(subscription_entity_1.Subscription)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        families_service_1.FamiliesService])
], SubscriptionsService);
//# sourceMappingURL=subscriptions.service.js.map