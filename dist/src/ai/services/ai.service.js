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
exports.AiService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const wallets_service_1 = require("../../wallets/services/wallets.service");
const bills_service_1 = require("../../bills/services/bills.service");
const families_service_1 = require("../../families/services/families.service");
const transaction_entity_1 = require("../../transactions/entities/transaction.entity");
const budget_entity_1 = require("../../budgets/entities/budget.entity");
const staff_salary_entity_1 = require("../../staff/entities/staff-salary.entity");
const EMERGENCY_BUFFER_PERCENT = 0.10;
let AiService = class AiService {
    walletsService;
    billsService;
    familiesService;
    transactionRepo;
    budgetRepo;
    salaryRepo;
    constructor(walletsService, billsService, familiesService, transactionRepo, budgetRepo, salaryRepo) {
        this.walletsService = walletsService;
        this.billsService = billsService;
        this.familiesService = familiesService;
        this.transactionRepo = transactionRepo;
        this.budgetRepo = budgetRepo;
        this.salaryRepo = salaryRepo;
    }
    async canISpend(familyId, requestedAmount, userId) {
        const families = await this.familiesService.findByUser(userId);
        if (!families.some(f => f.id === familyId)) {
            throw new Error('Unauthorized family access');
        }
        const now = new Date();
        const sevenDaysLater = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const wallets = await this.walletsService.findByFamily(familyId, userId);
        const totalBalance = wallets.reduce((sum, w) => sum + Number(w.current_balance), 0);
        const bills = await this.billsService.findBillsByFamily(familyId, userId);
        const upcomingBills = bills.filter(b => {
            if (b.status === 'paid')
                return false;
            const due = new Date(b.due_date);
            return due >= now && due <= sevenDaysLater;
        });
        const upcomingBillsAmount = upcomingBills.reduce((sum, b) => sum + Number(b.amount), 0);
        const currentMonth = now.getMonth() + 1;
        const currentYear = now.getFullYear();
        const pendingSalaries = await this.salaryRepo.find({
            where: { family_id: familyId, month: currentMonth, year: currentYear, paid_status: 'unpaid' },
        });
        const pendingSalaryAmount = pendingSalaries.reduce((sum, s) => sum + Number(s.final_payable || s.base_salary), 0);
        const budgets = await this.budgetRepo.find({ where: { family_id: familyId } });
        const totalBudgetLimit = budgets.reduce((sum, b) => sum + Number(b.limit_amount), 0);
        const totalBudgetUsed = budgets.reduce((sum, b) => sum + Number(b.used_amount), 0);
        const remainingBudget = Math.max(0, totalBudgetLimit - totalBudgetUsed);
        const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        const recentExpenses = await this.transactionRepo
            .createQueryBuilder('t')
            .where('t.family_id = :familyId', { familyId })
            .andWhere('t.type = :type', { type: 'expense' })
            .andWhere('t.transaction_date >= :start', { start: thirtyDaysAgo })
            .getMany();
        const avgDailySpending = recentExpenses.length > 0
            ? recentExpenses.reduce((s, t) => s + Number(t.amount), 0) / 30
            : 0;
        const daysRemainingInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate() - now.getDate();
        const expectedRemainingSpend = avgDailySpending * daysRemainingInMonth;
        const emergencyBuffer = totalBalance * EMERGENCY_BUFFER_PERCENT;
        const obligated = upcomingBillsAmount + pendingSalaryAmount + emergencyBuffer;
        const safeFromBalance = Math.max(0, totalBalance - obligated);
        const safeFromBudget = remainingBudget > 0 ? Math.max(0, remainingBudget - expectedRemainingSpend) : safeFromBalance;
        const safeAmount = Math.min(safeFromBalance, safeFromBudget > 0 ? safeFromBudget : safeFromBalance);
        const reasons = [];
        if (upcomingBills.length > 0) {
            reasons.push(`${upcomingBills.length} bill(s) due within 7 days: BDT ${Math.round(upcomingBillsAmount)}`);
        }
        if (pendingSalaries.length > 0) {
            reasons.push(`${pendingSalaries.length} staff salary pending: BDT ${Math.round(pendingSalaryAmount)}`);
        }
        if (emergencyBuffer > 0) {
            reasons.push(`Emergency buffer reserved: BDT ${Math.round(emergencyBuffer)}`);
        }
        if (remainingBudget > 0 && expectedRemainingSpend > remainingBudget) {
            reasons.push(`Monthly budget nearly exhausted (BDT ${Math.round(remainingBudget)} remaining)`);
        }
        const canSpend = requestedAmount <= safeAmount;
        const severity = requestedAmount > totalBalance ? 'high'
            : requestedAmount > safeAmount ? 'medium' : 'low';
        let answer_en;
        let answer_bn;
        if (canSpend) {
            answer_en = `Yes, you can safely spend BDT ${requestedAmount.toLocaleString()}. Your safe spending limit is BDT ${Math.round(safeAmount).toLocaleString()}.`;
            answer_bn = `হ্যাঁ, আপনি নিরাপদে ${requestedAmount.toLocaleString()} টাকা খরচ করতে পারবেন। আপনার নিরাপদ সীমা ${Math.round(safeAmount).toLocaleString()} টাকা।`;
        }
        else if (safeAmount > 0) {
            answer_en = `Safe to spend: BDT ${Math.round(safeAmount).toLocaleString()} only. You requested BDT ${requestedAmount.toLocaleString()} but have upcoming obligations.`;
            answer_bn = `নিরাপদে খরচ করা যাবে: মাত্র ${Math.round(safeAmount).toLocaleString()} টাকা। আপনি ${requestedAmount.toLocaleString()} টাকা চেয়েছেন কিন্তু আসন্ন বাধ্যবাধকতা আছে।`;
        }
        else {
            answer_en = `Not recommended. Your balance after obligations is BDT ${Math.round(safeFromBalance).toLocaleString()}. Please review your upcoming bills and salary commitments.`;
            answer_bn = `এখন খরচ না করাই ভালো। বাধ্যবাধকতার পরে আপনার হাতে ${Math.round(safeFromBalance).toLocaleString()} টাকা থাকবে। বিল ও বেতনের দিকে নজর দিন।`;
        }
        return {
            requested_amount: requestedAmount,
            safe_amount: Math.round(safeAmount),
            can_spend: canSpend,
            answer_en,
            answer_bn,
            reasons,
            severity,
            breakdown: {
                total_balance: Math.round(totalBalance),
                upcoming_bills_amount: Math.round(upcomingBillsAmount),
                pending_salary_amount: Math.round(pendingSalaryAmount),
                emergency_buffer: Math.round(emergencyBuffer),
                remaining_budget: Math.round(remainingBudget),
                avg_daily_spending: Math.round(avgDailySpending),
                expected_remaining_spend: Math.round(expectedRemainingSpend),
            },
        };
    }
};
exports.AiService = AiService;
exports.AiService = AiService = __decorate([
    (0, common_1.Injectable)(),
    __param(3, (0, typeorm_1.InjectRepository)(transaction_entity_1.Transaction)),
    __param(4, (0, typeorm_1.InjectRepository)(budget_entity_1.Budget)),
    __param(5, (0, typeorm_1.InjectRepository)(staff_salary_entity_1.StaffSalary)),
    __metadata("design:paramtypes", [wallets_service_1.WalletsService,
        bills_service_1.BillsService,
        families_service_1.FamiliesService,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], AiService);
//# sourceMappingURL=ai.service.js.map