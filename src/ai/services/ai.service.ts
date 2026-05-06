import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { WalletsService } from '../../wallets/services/wallets.service';
import { BillsService } from '../../bills/services/bills.service';
import { FamiliesService } from '../../families/services/families.service';
import { Transaction } from '../../transactions/entities/transaction.entity';
import { Budget } from '../../budgets/entities/budget.entity';
import { StaffSalary } from '../../staff/entities/staff-salary.entity';

const EMERGENCY_BUFFER_PERCENT = 0.10; // keep 10% of balance as buffer

@Injectable()
export class AiService {
  constructor(
    private walletsService: WalletsService,
    private billsService: BillsService,
    private familiesService: FamiliesService,
    @InjectRepository(Transaction)
    private transactionRepo: Repository<Transaction>,
    @InjectRepository(Budget)
    private budgetRepo: Repository<Budget>,
    @InjectRepository(StaffSalary)
    private salaryRepo: Repository<StaffSalary>,
  ) {}

  async canISpend(familyId: string, requestedAmount: number, userId: string) {
    // Verify family access
    const families = await this.familiesService.findByUser(userId);
    if (!families.some(f => f.id === familyId)) {
      throw new Error('Unauthorized family access');
    }

    const now = new Date();
    const sevenDaysLater = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    // 1. Total wallet balance
    const wallets = await this.walletsService.findByFamily(familyId, userId);
    const totalBalance = wallets.reduce((sum, w) => sum + Number(w.current_balance), 0);

    // 2. Bills due within 7 days
    const bills = await this.billsService.findBillsByFamily(familyId, userId);
    const upcomingBills = bills.filter(b => {
      if (b.status === 'paid') return false;
      const due = new Date(b.due_date);
      return due >= now && due <= sevenDaysLater;
    });
    const upcomingBillsAmount = upcomingBills.reduce((sum, b) => sum + Number(b.amount), 0);

    // 3. Staff salary due within 7 days
    const currentMonth = now.getMonth() + 1;
    const currentYear = now.getFullYear();
    const pendingSalaries = await this.salaryRepo.find({
      where: { family_id: familyId, month: currentMonth, year: currentYear, paid_status: 'unpaid' },
    });
    const pendingSalaryAmount = pendingSalaries.reduce((sum, s) => sum + Number(s.final_payable || s.base_salary), 0);

    // 4. Remaining monthly budget
    const budgets = await this.budgetRepo.find({ where: { family_id: familyId } });
    const totalBudgetLimit = budgets.reduce((sum, b) => sum + Number(b.limit_amount), 0);
    const totalBudgetUsed = budgets.reduce((sum, b) => sum + Number(b.used_amount), 0);
    const remainingBudget = Math.max(0, totalBudgetLimit - totalBudgetUsed);

    // 5. Average daily spending (last 30 days)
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

    // 6. Expected spending for rest of month
    const daysRemainingInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate() - now.getDate();
    const expectedRemainingSpend = avgDailySpending * daysRemainingInMonth;

    // 7. Emergency buffer (10% of balance)
    const emergencyBuffer = totalBalance * EMERGENCY_BUFFER_PERCENT;

    // Calculate safe amount
    const obligated = upcomingBillsAmount + pendingSalaryAmount + emergencyBuffer;
    const safeFromBalance = Math.max(0, totalBalance - obligated);
    const safeFromBudget = remainingBudget > 0 ? Math.max(0, remainingBudget - expectedRemainingSpend) : safeFromBalance;
    const safeAmount = Math.min(safeFromBalance, safeFromBudget > 0 ? safeFromBudget : safeFromBalance);

    // Build reasons list
    const reasons: string[] = [];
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

    // Decision
    const canSpend = requestedAmount <= safeAmount;
    const severity = requestedAmount > totalBalance ? 'high'
      : requestedAmount > safeAmount ? 'medium' : 'low';

    let answer_en: string;
    let answer_bn: string;

    if (canSpend) {
      answer_en = `Yes, you can safely spend BDT ${requestedAmount.toLocaleString()}. Your safe spending limit is BDT ${Math.round(safeAmount).toLocaleString()}.`;
      answer_bn = `হ্যাঁ, আপনি নিরাপদে ${requestedAmount.toLocaleString()} টাকা খরচ করতে পারবেন। আপনার নিরাপদ সীমা ${Math.round(safeAmount).toLocaleString()} টাকা।`;
    } else if (safeAmount > 0) {
      answer_en = `Safe to spend: BDT ${Math.round(safeAmount).toLocaleString()} only. You requested BDT ${requestedAmount.toLocaleString()} but have upcoming obligations.`;
      answer_bn = `নিরাপদে খরচ করা যাবে: মাত্র ${Math.round(safeAmount).toLocaleString()} টাকা। আপনি ${requestedAmount.toLocaleString()} টাকা চেয়েছেন কিন্তু আসন্ন বাধ্যবাধকতা আছে।`;
    } else {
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
}
