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
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReportsService = void 0;
const common_1 = require("@nestjs/common");
const transactions_service_1 = require("../../transactions/services/transactions.service");
const staff_service_1 = require("../../staff/services/staff.service");
const cars_service_1 = require("../../cars/services/cars.service");
const bills_service_1 = require("../../bills/services/bills.service");
let ReportsService = class ReportsService {
    transactionsService;
    staffService;
    carsService;
    billsService;
    constructor(transactionsService, staffService, carsService, billsService) {
        this.transactionsService = transactionsService;
        this.staffService = staffService;
        this.carsService = carsService;
        this.billsService = billsService;
    }
    async getMonthlyReport(familyId, month, year, userId) {
        const transactions = await this.transactionsService.findByFamily(familyId, userId);
        const staff = await this.staffService.findStaffByFamily(familyId, userId);
        const cars = await this.carsService.findCarsByFamily(familyId, userId);
        const bills = await this.billsService.findBillsByFamily(familyId, userId);
        const targetDate = new Date(year, month - 1, 1);
        const nextMonth = new Date(year, month, 1);
        const monthlyTransactions = transactions.filter(t => {
            const d = new Date(t.transaction_date);
            return d >= targetDate && d < nextMonth;
        });
        const expenseTransactions = monthlyTransactions.filter(t => t.type === 'expense');
        const incomeTransactions = monthlyTransactions.filter(t => t.type === 'income');
        const totalExpense = expenseTransactions.reduce((sum, t) => sum + Number(t.amount), 0);
        const totalIncome = incomeTransactions.reduce((sum, t) => sum + Number(t.amount), 0);
        const categoryBreakdown = expenseTransactions.reduce((acc, t) => {
            const key = t.category_id || 'uncategorized';
            if (!acc[key])
                acc[key] = 0;
            acc[key] += Number(t.amount);
            return acc;
        }, {});
        const dailyBreakdown = expenseTransactions.reduce((acc, t) => {
            const day = new Date(t.transaction_date).getDate();
            if (!acc[day])
                acc[day] = 0;
            acc[day] += Number(t.amount);
            return acc;
        }, {});
        const monthlyBills = bills.filter(b => {
            if (!b.due_date)
                return false;
            const d = new Date(b.due_date);
            return d >= targetDate && d < nextMonth;
        });
        return {
            month,
            year,
            summary: {
                total_expense: totalExpense,
                total_income: totalIncome,
                net: totalIncome - totalExpense,
                transactions_count: monthlyTransactions.length,
                expense_count: expenseTransactions.length,
                income_count: incomeTransactions.length,
            },
            staff_count: staff.length,
            cars_count: cars.length,
            bills: {
                total: monthlyBills.length,
                paid: monthlyBills.filter(b => b.status === 'paid').length,
                unpaid: monthlyBills.filter(b => b.status !== 'paid').length,
                total_amount: monthlyBills.reduce((s, b) => s + Number(b.amount), 0),
            },
            category_breakdown: categoryBreakdown,
            daily_breakdown: dailyBreakdown,
            ai_saving_tip: this.generateSavingTip(totalExpense, totalIncome),
        };
    }
    async getDailySummary(familyId, date, userId) {
        const transactions = await this.transactionsService.findByFamily(familyId, userId);
        const targetDate = new Date(date);
        const nextDay = new Date(targetDate.getTime() + 24 * 60 * 60 * 1000);
        const dayTransactions = transactions.filter(t => {
            const d = new Date(t.transaction_date);
            return d >= targetDate && d < nextDay;
        });
        const totalExpense = dayTransactions
            .filter(t => t.type === 'expense')
            .reduce((s, t) => s + Number(t.amount), 0);
        const totalIncome = dayTransactions
            .filter(t => t.type === 'income')
            .reduce((s, t) => s + Number(t.amount), 0);
        return {
            date,
            total_expense: totalExpense,
            total_income: totalIncome,
            net: totalIncome - totalExpense,
            transactions: dayTransactions,
        };
    }
    async getFuelReport(familyId, month, year, userId) {
        const cars = await this.carsService.findCarsByFamily(familyId, userId);
        const allFuelLogs = await this.carsService.findFuelLogsByFamily(familyId, userId);
        const targetDate = new Date(year, month - 1, 1);
        const nextMonth = new Date(year, month, 1);
        const monthlyLogs = allFuelLogs.filter(l => {
            const d = new Date(l.fuel_date);
            return d >= targetDate && d < nextMonth;
        });
        const totalAmount = monthlyLogs.reduce((s, l) => s + Number(l.amount_bdt), 0);
        const totalLitres = monthlyLogs.reduce((s, l) => s + Number(l.litres || 0), 0);
        const byCar = cars.map(car => {
            const carLogs = monthlyLogs.filter(l => l.car_id === car.id);
            return {
                car_id: car.id,
                car_name: car.name,
                fuel_logs_count: carLogs.length,
                total_amount: carLogs.reduce((s, l) => s + Number(l.amount_bdt), 0),
                total_litres: carLogs.reduce((s, l) => s + Number(l.litres || 0), 0),
                warnings: carLogs.filter(l => l.ai_flag !== 'normal').length,
            };
        });
        return {
            month,
            year,
            total_amount_bdt: totalAmount,
            total_litres: totalLitres,
            fill_ups: monthlyLogs.length,
            warnings: monthlyLogs.filter(l => l.ai_flag !== 'normal').length,
            by_car: byCar,
            logs: monthlyLogs,
        };
    }
    async getBillsDueReport(familyId, userId) {
        const bills = await this.billsService.findBillsByFamily(familyId, userId);
        const now = new Date();
        const thirtyDaysLater = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
        const overdue = bills.filter(b => b.status === 'overdue' || (b.status === 'unpaid' && new Date(b.due_date) < now));
        const dueSoon = bills.filter(b => {
            if (b.status === 'paid')
                return false;
            const due = new Date(b.due_date);
            return due >= now && due <= thirtyDaysLater;
        });
        return {
            overdue: {
                count: overdue.length,
                total_amount: overdue.reduce((s, b) => s + Number(b.amount), 0),
                bills: overdue,
            },
            due_within_30_days: {
                count: dueSoon.length,
                total_amount: dueSoon.reduce((s, b) => s + Number(b.amount), 0),
                bills: dueSoon,
            },
        };
    }
    async getStaffSalaryReport(familyId, month, year, userId) {
        const staff = await this.staffService.findStaffByFamily(familyId, userId);
        const salaries = await this.staffService.findSalariesByFamily(familyId, month, year);
        const totalPayable = salaries.reduce((s, sal) => s + Number(sal.final_payable || 0), 0);
        const totalPaid = salaries.filter(s => s.paid_status).reduce((s, sal) => s + Number(sal.final_payable || 0), 0);
        return {
            month,
            year,
            staff_count: staff.length,
            total_payable: totalPayable,
            total_paid: totalPaid,
            total_pending: totalPayable - totalPaid,
            salaries,
        };
    }
    generateSavingTip(expense, income) {
        if (income === 0)
            return 'Track your income to get saving tips.';
        const ratio = expense / income;
        if (ratio > 0.9)
            return 'You are spending close to your full income. Review non-essential expenses.';
        if (ratio > 0.7)
            return 'Good control but try to reduce dining out and fuel to save more.';
        return 'Great job! Keep saving this month.';
    }
};
exports.ReportsService = ReportsService;
exports.ReportsService = ReportsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [transactions_service_1.TransactionsService,
        staff_service_1.StaffService,
        cars_service_1.CarsService,
        bills_service_1.BillsService])
], ReportsService);
//# sourceMappingURL=reports.service.js.map