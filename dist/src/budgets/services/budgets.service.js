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
exports.BudgetsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const budget_entity_1 = require("../entities/budget.entity");
const families_service_1 = require("../../families/services/families.service");
let BudgetsService = class BudgetsService {
    budgetsRepository;
    familiesService;
    constructor(budgetsRepository, familiesService) {
        this.budgetsRepository = budgetsRepository;
        this.familiesService = familiesService;
    }
    async verifyAccess(familyId, userId) {
        const families = await this.familiesService.findByUser(userId);
        if (!families.some(f => f.id === familyId)) {
            throw new common_1.UnauthorizedException('Unauthorized family access');
        }
    }
    async create(createBudgetDto, userId) {
        await this.verifyAccess(createBudgetDto.family_id, userId);
        const budget = this.budgetsRepository.create({
            ...createBudgetDto,
            used_amount: 0,
        });
        return this.budgetsRepository.save(budget);
    }
    async findByFamily(familyId, month, year, userId) {
        await this.verifyAccess(familyId, userId);
        return this.budgetsRepository.find({ where: { family_id: familyId, month, year } });
    }
    async update(id, updateDto, userId) {
        const budget = await this.budgetsRepository.findOne({ where: { id } });
        if (!budget)
            throw new common_1.NotFoundException('Budget not found');
        await this.verifyAccess(budget.family_id, userId);
        const { used_amount, ...safeUpdate } = updateDto;
        Object.assign(budget, safeUpdate);
        return this.budgetsRepository.save(budget);
    }
    async remove(id, userId) {
        const budget = await this.budgetsRepository.findOne({ where: { id } });
        if (!budget)
            throw new common_1.NotFoundException('Budget not found');
        await this.verifyAccess(budget.family_id, userId);
        await this.budgetsRepository.remove(budget);
        return { success: true };
    }
    async updateUsedAmount(familyId, categoryId, amountChange) {
        const date = new Date();
        const budget = await this.budgetsRepository.findOne({
            where: {
                family_id: familyId,
                category_id: categoryId,
                month: date.getMonth() + 1,
                year: date.getFullYear(),
            },
        });
        if (budget) {
            const newUsed = Math.max(0, Number(budget.used_amount) + Number(amountChange));
            budget.used_amount = newUsed;
            await this.budgetsRepository.save(budget);
        }
    }
    async reverseUsedAmount(familyId, categoryId, amount, txDate) {
        const month = txDate.getMonth() + 1;
        const year = txDate.getFullYear();
        const budget = await this.budgetsRepository.findOne({
            where: { family_id: familyId, category_id: categoryId, month, year },
        });
        if (budget) {
            budget.used_amount = Math.max(0, Number(budget.used_amount) - Number(amount));
            await this.budgetsRepository.save(budget);
        }
    }
};
exports.BudgetsService = BudgetsService;
exports.BudgetsService = BudgetsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(budget_entity_1.Budget)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        families_service_1.FamiliesService])
], BudgetsService);
//# sourceMappingURL=budgets.service.js.map