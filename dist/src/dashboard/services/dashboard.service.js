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
exports.DashboardService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const transaction_entity_1 = require("../../transactions/entities/transaction.entity");
const wallet_entity_1 = require("../../wallets/entities/wallet.entity");
const bill_entity_1 = require("../../bills/entities/bill.entity");
const staff_entity_1 = require("../../staff/entities/staff.entity");
const staff_salary_entity_1 = require("../../staff/entities/staff-salary.entity");
const fuel_log_entity_1 = require("../../cars/entities/fuel-log.entity");
const ai_alert_entity_1 = require("../../ai/entities/ai-alert.entity");
const budget_entity_1 = require("../../budgets/entities/budget.entity");
const families_service_1 = require("../../families/services/families.service");
let DashboardService = class DashboardService {
    transactionRepo;
    walletRepo;
    billRepo;
    staffRepo;
    salaryRepo;
    fuelLogRepo;
    alertRepo;
    budgetRepo;
    familiesService;
    constructor(transactionRepo, walletRepo, billRepo, staffRepo, salaryRepo, fuelLogRepo, alertRepo, budgetRepo, familiesService) {
        this.transactionRepo = transactionRepo;
        this.walletRepo = walletRepo;
        this.billRepo = billRepo;
        this.staffRepo = staffRepo;
        this.salaryRepo = salaryRepo;
        this.fuelLogRepo = fuelLogRepo;
        this.alertRepo = alertRepo;
        this.budgetRepo = budgetRepo;
        this.familiesService = familiesService;
    }
    async getSummary(familyId, userId) {
        const families = await this.familiesService.findByUser(userId);
        if (!families.some(f => f.id === familyId)) {
            throw new Error('Unauthorized family access');
        }
        const now = new Date();
        const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        const sevenDaysLater = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
        const [allTransactions, wallets, unpaidBills, staff, pendingSalaries, recentFuelLogs, newAlerts, budgets,] = await Promise.all([
            this.transactionRepo.find({ where: { family_id: familyId } }),
            this.walletRepo.find({ where: { family_id: familyId } }),
            this.billRepo.find({ where: { family_id: familyId } }),
            this.staffRepo.find({ where: { family_id: familyId, status: 'active' } }),
            this.salaryRepo.find({ where: { family_id: familyId, paid_status: 'unpaid' } }),
            this.fuelLogRepo.find({ where: { family_id: familyId }, order: { fuel_date: 'DESC' }, take: 5 }),
            this.alertRepo.find({ where: { family_id: familyId, status: 'new' }, order: { created_at: 'DESC' }, take: 5 }),
            this.budgetRepo.find({ where: { family_id: familyId } }),
        ]);
        const spentToday = allTransactions
            .filter(t => t.type === 'expense' && new Date(t.transaction_date) >= todayStart)
            .reduce((sum, t) => sum + Number(t.amount), 0);
        const spentThisMonth = allTransactions
            .filter(t => t.type === 'expense' && new Date(t.transaction_date) >= monthStart)
            .reduce((sum, t) => sum + Number(t.amount), 0);
        const incomeThisMonth = allTransactions
            .filter(t => t.type === 'income' && new Date(t.transaction_date) >= monthStart)
            .reduce((sum, t) => sum + Number(t.amount), 0);
        const totalBalance = wallets.reduce((sum, w) => sum + Number(w.current_balance), 0);
        const dueSoonBills = unpaidBills.filter(b => {
            if (b.status === 'paid')
                return false;
            const due = new Date(b.due_date);
            return due >= now && due <= sevenDaysLater;
        });
        const overdueBills = unpaidBills.filter(b => {
            return b.status === 'overdue' || (b.status === 'unpaid' && new Date(b.due_date) < now);
        });
        const upcomingBillsAmount = dueSoonBills.reduce((sum, b) => sum + Number(b.amount), 0);
        const pendingSalaryCount = pendingSalaries.length;
        const safeToSpend = Math.max(0, totalBalance - upcomingBillsAmount);
        const latestFuelLog = recentFuelLogs[0];
        const fuelStatus = latestFuelLog?.ai_flag || 'normal';
        const budgetSummary = budgets.map(b => ({
            category_id: b.category_id,
            limit: Number(b.limit_amount),
            used: Number(b.used_amount),
            percent: b.limit_amount > 0
                ? Math.round((Number(b.used_amount) / Number(b.limit_amount)) * 100)
                : 0,
            warning: b.limit_amount > 0 && Number(b.used_amount) >= Number(b.limit_amount) * (Number(b.warning_threshold) / 100),
        }));
        return {
            spent_today: spentToday,
            spent_this_month: spentThisMonth,
            income_this_month: incomeThisMonth,
            total_wallet_balance: totalBalance,
            safe_to_spend: safeToSpend,
            bills_due_count: dueSoonBills.length,
            bills_overdue_count: overdueBills.length,
            upcoming_bills_amount: upcomingBillsAmount,
            staff_count: staff.length,
            pending_salary_count: pendingSalaryCount,
            fuel_status: fuelStatus,
            ai_alerts_count: newAlerts.length,
            ai_alerts: newAlerts,
            budget_summary: budgetSummary,
            wallets: wallets.map(w => ({
                id: w.id,
                name: w.name,
                type: w.type,
                balance: Number(w.current_balance),
            })),
        };
    }
};
exports.DashboardService = DashboardService;
exports.DashboardService = DashboardService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(transaction_entity_1.Transaction)),
    __param(1, (0, typeorm_1.InjectRepository)(wallet_entity_1.Wallet)),
    __param(2, (0, typeorm_1.InjectRepository)(bill_entity_1.Bill)),
    __param(3, (0, typeorm_1.InjectRepository)(staff_entity_1.Staff)),
    __param(4, (0, typeorm_1.InjectRepository)(staff_salary_entity_1.StaffSalary)),
    __param(5, (0, typeorm_1.InjectRepository)(fuel_log_entity_1.FuelLog)),
    __param(6, (0, typeorm_1.InjectRepository)(ai_alert_entity_1.AiAlert)),
    __param(7, (0, typeorm_1.InjectRepository)(budget_entity_1.Budget)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        families_service_1.FamiliesService])
], DashboardService);
//# sourceMappingURL=dashboard.service.js.map