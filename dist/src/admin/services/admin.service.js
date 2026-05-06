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
exports.AdminService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const user_entity_1 = require("../../users/entities/user.entity");
const family_entity_1 = require("../../families/entities/family.entity");
const subscription_entity_1 = require("../../subscriptions/entities/subscription.entity");
const storage_usage_entity_1 = require("../../storage/storage-usage.entity");
const transaction_entity_1 = require("../../transactions/entities/transaction.entity");
const ai_alert_entity_1 = require("../../ai/entities/ai-alert.entity");
let AdminService = class AdminService {
    userRepository;
    familyRepository;
    subscriptionRepository;
    storageRepository;
    transactionRepository;
    aiAlertRepository;
    constructor(userRepository, familyRepository, subscriptionRepository, storageRepository, transactionRepository, aiAlertRepository) {
        this.userRepository = userRepository;
        this.familyRepository = familyRepository;
        this.subscriptionRepository = subscriptionRepository;
        this.storageRepository = storageRepository;
        this.transactionRepository = transactionRepository;
        this.aiAlertRepository = aiAlertRepository;
    }
    async getDashboard() {
        const [totalUsers, totalFamilies, totalTransactions, activeSubscriptions] = await Promise.all([
            this.userRepository.count(),
            this.familyRepository.count(),
            this.transactionRepository.count(),
            this.subscriptionRepository.count({ where: { status: 'active' } }),
        ]);
        const storageStats = await this.storageRepository
            .createQueryBuilder('s')
            .select('SUM(s.used_bytes)', 'total_used')
            .getRawOne();
        const recentAlerts = await this.aiAlertRepository.find({
            order: { created_at: 'DESC' },
            take: 10,
        });
        return {
            stats: {
                total_users: totalUsers,
                total_families: totalFamilies,
                total_transactions: totalTransactions,
                active_subscriptions: activeSubscriptions,
                total_storage_used_bytes: Number(storageStats?.total_used || 0),
                total_storage_used_mb: +(Number(storageStats?.total_used || 0) / (1024 * 1024)).toFixed(2),
            },
            recent_alerts: recentAlerts,
        };
    }
    async listUsers(limit = 50, offset = 0) {
        const [users, total] = await this.userRepository.findAndCount({
            order: { created_at: 'DESC' },
            take: limit,
            skip: offset,
        });
        return { users, total, limit, offset };
    }
    async listFamilies(limit = 50, offset = 0) {
        const families = await this.familyRepository
            .createQueryBuilder('family')
            .leftJoinAndSelect('family', 'owner', 'owner.id = family.owner_user_id')
            .orderBy('family.created_at', 'DESC')
            .take(limit)
            .skip(offset)
            .getMany();
        const total = await this.familyRepository.count();
        return { families, total, limit, offset };
    }
    async listSubscriptions(limit = 50, offset = 0) {
        const [subscriptions, total] = await this.subscriptionRepository.findAndCount({
            order: { created_at: 'DESC' },
            take: limit,
            skip: offset,
        });
        return { subscriptions, total, limit, offset };
    }
    async listStorageUsage(limit = 50, offset = 0) {
        const [usage, total] = await this.storageRepository.findAndCount({
            order: { updated_at: 'DESC' },
            take: limit,
            skip: offset,
        });
        return {
            usage: usage.map(u => ({
                ...u,
                used_mb: +(Number(u.used_bytes) / (1024 * 1024)).toFixed(2),
                limit_mb: +(Number(u.paid_limit_bytes || u.free_limit_bytes) / (1024 * 1024)).toFixed(2),
                percent_used: Math.round((Number(u.used_bytes) / Number(u.paid_limit_bytes || u.free_limit_bytes)) * 100),
            })),
            total,
            limit,
            offset,
        };
    }
    async listAiAlerts(limit = 100, offset = 0) {
        const [alerts, total] = await this.aiAlertRepository.findAndCount({
            order: { created_at: 'DESC' },
            take: limit,
            skip: offset,
        });
        return { alerts, total, limit, offset };
    }
    async getFamilyDetail(familyId) {
        const family = await this.familyRepository.findOne({ where: { id: familyId } });
        if (!family)
            throw new Error('Family not found');
        const [subscription, storageUsage, transactionCount] = await Promise.all([
            this.subscriptionRepository.findOne({ where: { family_id: familyId, status: 'active' } }),
            this.storageRepository.findOne({ where: { family_id: familyId } }),
            this.transactionRepository.count({ where: { family_id: familyId } }),
        ]);
        return { family, subscription, storageUsage, transaction_count: transactionCount };
    }
    async getUserDetail(userId) {
        const user = await this.userRepository.findOne({ where: { id: userId } });
        if (!user)
            throw new Error('User not found');
        const families = await this.familyRepository
            .createQueryBuilder('family')
            .where('family.owner_user_id = :userId', { userId })
            .getMany();
        return { user, families };
    }
};
exports.AdminService = AdminService;
exports.AdminService = AdminService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(1, (0, typeorm_1.InjectRepository)(family_entity_1.Family)),
    __param(2, (0, typeorm_1.InjectRepository)(subscription_entity_1.Subscription)),
    __param(3, (0, typeorm_1.InjectRepository)(storage_usage_entity_1.StorageUsage)),
    __param(4, (0, typeorm_1.InjectRepository)(transaction_entity_1.Transaction)),
    __param(5, (0, typeorm_1.InjectRepository)(ai_alert_entity_1.AiAlert)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], AdminService);
//# sourceMappingURL=admin.service.js.map