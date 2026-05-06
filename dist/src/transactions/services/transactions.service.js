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
exports.TransactionsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const transaction_entity_1 = require("../entities/transaction.entity");
const wallets_service_1 = require("../../wallets/services/wallets.service");
const budgets_service_1 = require("../../budgets/services/budgets.service");
const families_service_1 = require("../../families/services/families.service");
const subscription_limits_service_1 = require("../../subscriptions/services/subscription-limits.service");
let TransactionsService = class TransactionsService {
    transactionsRepository;
    walletsService;
    budgetsService;
    familiesService;
    subscriptionLimits;
    constructor(transactionsRepository, walletsService, budgetsService, familiesService, subscriptionLimits) {
        this.transactionsRepository = transactionsRepository;
        this.walletsService = walletsService;
        this.budgetsService = budgetsService;
        this.familiesService = familiesService;
        this.subscriptionLimits = subscriptionLimits;
    }
    async create(createTransactionDto, userId) {
        const families = await this.familiesService.findByUser(userId);
        if (!families.some(f => f.id === createTransactionDto.family_id)) {
            throw new Error('Unauthorized family access');
        }
        if (createTransactionDto.type === 'expense') {
            await this.subscriptionLimits.enforceTransactionLimit(createTransactionDto.family_id);
        }
        const transaction = this.transactionsRepository.create({
            ...createTransactionDto,
            user_id: userId,
            transaction_date: createTransactionDto.transaction_date || new Date(),
        });
        const savedTx = await this.transactionsRepository.save(transaction);
        const amountChange = savedTx.type === 'expense' ? -savedTx.amount : savedTx.amount;
        await this.walletsService.updateBalance(savedTx.wallet_id, amountChange);
        if (savedTx.type === 'expense') {
            await this.budgetsService.updateUsedAmount(savedTx.family_id, savedTx.category_id, savedTx.amount);
        }
        return savedTx;
    }
    async findByFamily(familyId, userId) {
        const families = await this.familiesService.findByUser(userId);
        if (!families.some(f => f.id === familyId)) {
            throw new Error('Unauthorized family access');
        }
        return this.transactionsRepository.find({
            where: { family_id: familyId },
            order: { transaction_date: 'DESC' },
        });
    }
    async findById(id, userId) {
        const tx = await this.transactionsRepository.findOne({ where: { id } });
        if (!tx)
            throw new common_1.NotFoundException('Transaction not found');
        const families = await this.familiesService.findByUser(userId);
        if (!families.some(f => f.id === tx.family_id))
            throw new Error('Unauthorized');
        return tx;
    }
    async update(id, updateDto, userId) {
        const tx = await this.findById(id, userId);
        const oldAmount = Number(tx.amount);
        const oldType = tx.type;
        Object.assign(tx, updateDto);
        const saved = await this.transactionsRepository.save(tx);
        if (tx.wallet_id && oldAmount !== Number(updateDto.amount)) {
            const oldChange = oldType === 'expense' ? oldAmount : -oldAmount;
            await this.walletsService.updateBalance(tx.wallet_id, oldChange);
            const newChange = saved.type === 'expense' ? -Number(saved.amount) : Number(saved.amount);
            await this.walletsService.updateBalance(saved.wallet_id, newChange);
        }
        return saved;
    }
    async remove(id, userId) {
        const tx = await this.findById(id, userId);
        if (tx.wallet_id) {
            const revert = tx.type === 'expense' ? Number(tx.amount) : -Number(tx.amount);
            await this.walletsService.updateBalance(tx.wallet_id, revert);
        }
        if (tx.type === 'expense' && tx.category_id) {
            await this.budgetsService.reverseUsedAmount(tx.family_id, tx.category_id, Number(tx.amount), new Date(tx.transaction_date));
        }
        await this.transactionsRepository.remove(tx);
        return { success: true };
    }
    async getDashboardSummary(familyId, userId) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const transactions = await this.findByFamily(familyId, userId);
        const spentToday = transactions
            .filter(tx => tx.type === 'expense' && new Date(tx.transaction_date) >= today)
            .reduce((sum, tx) => sum + Number(tx.amount), 0);
        const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
        const spentThisMonth = transactions
            .filter(tx => tx.type === 'expense' && new Date(tx.transaction_date) >= firstDayOfMonth)
            .reduce((sum, tx) => sum + Number(tx.amount), 0);
        return { spent_today: spentToday, spent_this_month: spentThisMonth };
    }
};
exports.TransactionsService = TransactionsService;
exports.TransactionsService = TransactionsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(transaction_entity_1.Transaction)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        wallets_service_1.WalletsService,
        budgets_service_1.BudgetsService,
        families_service_1.FamiliesService,
        subscription_limits_service_1.SubscriptionLimitsService])
], TransactionsService);
//# sourceMappingURL=transactions.service.js.map