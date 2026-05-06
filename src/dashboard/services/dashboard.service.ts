import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Transaction } from '../../transactions/entities/transaction.entity';
import { Wallet } from '../../wallets/entities/wallet.entity';
import { Bill } from '../../bills/entities/bill.entity';
import { Staff } from '../../staff/entities/staff.entity';
import { StaffSalary } from '../../staff/entities/staff-salary.entity';
import { FuelLog } from '../../cars/entities/fuel-log.entity';
import { AiAlert } from '../../ai/entities/ai-alert.entity';
import { Budget } from '../../budgets/entities/budget.entity';
import { FamiliesService } from '../../families/services/families.service';

@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(Transaction)
    private transactionRepo: Repository<Transaction>,
    @InjectRepository(Wallet)
    private walletRepo: Repository<Wallet>,
    @InjectRepository(Bill)
    private billRepo: Repository<Bill>,
    @InjectRepository(Staff)
    private staffRepo: Repository<Staff>,
    @InjectRepository(StaffSalary)
    private salaryRepo: Repository<StaffSalary>,
    @InjectRepository(FuelLog)
    private fuelLogRepo: Repository<FuelLog>,
    @InjectRepository(AiAlert)
    private alertRepo: Repository<AiAlert>,
    @InjectRepository(Budget)
    private budgetRepo: Repository<Budget>,
    private familiesService: FamiliesService,
  ) {}

  async getSummary(familyId: string, userId: string) {
    const families = await this.familiesService.findByUser(userId);
    if (!families.some(f => f.id === familyId)) {
      throw new Error('Unauthorized family access');
    }

    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const sevenDaysLater = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

    const [
      allTransactions,
      wallets,
      unpaidBills,
      staff,
      pendingSalaries,
      recentFuelLogs,
      newAlerts,
      budgets,
    ] = await Promise.all([
      this.transactionRepo.find({ where: { family_id: familyId } }),
      this.walletRepo.find({ where: { family_id: familyId } }),
      this.billRepo.find({ where: { family_id: familyId } }),
      this.staffRepo.find({ where: { family_id: familyId, status: 'active' } }),
      this.salaryRepo.find({ where: { family_id: familyId, paid_status: 'unpaid' } }),
      this.fuelLogRepo.find({ where: { family_id: familyId }, order: { fuel_date: 'DESC' }, take: 5 }),
      this.alertRepo.find({ where: { family_id: familyId, status: 'new' }, order: { created_at: 'DESC' }, take: 5 }),
      this.budgetRepo.find({ where: { family_id: familyId } }),
    ]);

    // Spent today
    const spentToday = allTransactions
      .filter(t => t.type === 'expense' && new Date(t.transaction_date) >= todayStart)
      .reduce((sum, t) => sum + Number(t.amount), 0);

    // Spent this month
    const spentThisMonth = allTransactions
      .filter(t => t.type === 'expense' && new Date(t.transaction_date) >= monthStart)
      .reduce((sum, t) => sum + Number(t.amount), 0);

    // Income this month
    const incomeThisMonth = allTransactions
      .filter(t => t.type === 'income' && new Date(t.transaction_date) >= monthStart)
      .reduce((sum, t) => sum + Number(t.amount), 0);

    // Total wallet balance
    const totalBalance = wallets.reduce((sum, w) => sum + Number(w.current_balance), 0);

    // Bills due within 7 days
    const dueSoonBills = unpaidBills.filter(b => {
      if (b.status === 'paid') return false;
      const due = new Date(b.due_date);
      return due >= now && due <= sevenDaysLater;
    });
    const overdueBills = unpaidBills.filter(b => {
      return b.status === 'overdue' || (b.status === 'unpaid' && new Date(b.due_date) < now);
    });

    // Upcoming bill amount
    const upcomingBillsAmount = dueSoonBills.reduce((sum, b) => sum + Number(b.amount), 0);

    // Salary due
    const pendingSalaryCount = pendingSalaries.length;

    // Safe to spend estimate
    const safeToSpend = Math.max(0, totalBalance - upcomingBillsAmount);

    // Fuel status — flag if latest log is marked warning/suspicious
    const latestFuelLog = recentFuelLogs[0];
    const fuelStatus = latestFuelLog?.ai_flag || 'normal';

    // Budget utilization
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
}
