import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, MoreThan } from 'typeorm';
import { AiAlert } from '../entities/ai-alert.entity';
import { Budget } from '../../budgets/entities/budget.entity';
import { Transaction } from '../../transactions/entities/transaction.entity';
import { FuelLog } from '../../cars/entities/fuel-log.entity';
import { Staff } from '../../staff/entities/staff.entity';
import { StaffSalary } from '../../staff/entities/staff-salary.entity';
import { Bill } from '../../bills/entities/bill.entity';
import { StorageUsage } from '../../storage/storage-usage.entity';

@Injectable()
export class AiRuleEngineService {
  constructor(
    @InjectRepository(AiAlert)
    private alertRepo: Repository<AiAlert>,
    @InjectRepository(Budget)
    private budgetRepo: Repository<Budget>,
    @InjectRepository(Transaction)
    private transactionRepo: Repository<Transaction>,
    @InjectRepository(FuelLog)
    private fuelLogRepo: Repository<FuelLog>,
    @InjectRepository(Staff)
    private staffRepo: Repository<Staff>,
    @InjectRepository(StaffSalary)
    private salaryRepo: Repository<StaffSalary>,
    @InjectRepository(Bill)
    private billRepo: Repository<Bill>,
    @InjectRepository(StorageUsage)
    private storageRepo: Repository<StorageUsage>,
  ) {}

  private async createAlert(data: Omit<AiAlert, 'id' | 'created_at' | 'status'>) {
    // Avoid duplicate active alerts of same type for same linked entity
    if (data.linked_id) {
      const existing = await this.alertRepo.findOne({
        where: {
          family_id: data.family_id,
          type: data.type,
          linked_id: data.linked_id,
          status: 'new',
        },
      });
      if (existing) return existing;
    }

    const alert = this.alertRepo.create({ ...data, status: 'new' });
    return this.alertRepo.save(alert);
  }

  // Rule 1: category spending >= 80% of budget
  async checkBudgetWarnings(familyId: string) {
    const now = new Date();
    const month = now.getMonth() + 1;
    const year = now.getFullYear();

    const budgets = await this.budgetRepo.find({ where: { family_id: familyId } });
    const alerts: AiAlert[] = [];

    for (const budget of budgets) {
      if (Number(budget.limit_amount) <= 0) continue;
      const percent = (Number(budget.used_amount) / Number(budget.limit_amount)) * 100;
      const threshold = Number(budget.warning_threshold) || 80;

      if (percent >= 100) {
        alerts.push(await this.createAlert({
          family_id: familyId,
          type: 'budget',
          severity: 'high',
          title_en: 'Budget Exceeded',
          title_bn: 'বাজেট পার হয়ে গেছে',
          message_en: `You have exceeded your budget for this category (${Math.round(percent)}% used).`,
          message_bn: `এই ক্যাটাগরির বাজেট পার হয়ে গেছে (${Math.round(percent)}% ব্যবহার হয়েছে)।`,
          linked_type: 'budget',
          linked_id: budget.id,
        }));
      } else if (percent >= threshold) {
        alerts.push(await this.createAlert({
          family_id: familyId,
          type: 'budget',
          severity: 'medium',
          title_en: 'Budget Warning',
          title_bn: 'বাজেট সতর্কতা',
          message_en: `You have used ${Math.round(percent)}% of your budget for this category.`,
          message_bn: `এই ক্যাটাগরির ${Math.round(percent)}% বাজেট ব্যবহার হয়ে গেছে।`,
          linked_type: 'budget',
          linked_id: budget.id,
        }));
      }
    }
    return alerts;
  }

  // Rule 2: spending pace predicts month-end budget exceed
  async checkCashflowWarning(familyId: string) {
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    const daysPassed = now.getDate();
    const daysRemaining = daysInMonth - daysPassed;

    const monthTransactions = await this.transactionRepo
      .createQueryBuilder('t')
      .where('t.family_id = :familyId', { familyId })
      .andWhere('t.type = :type', { type: 'expense' })
      .andWhere('t.transaction_date >= :start', { start: monthStart })
      .getMany();

    const spentSoFar = monthTransactions.reduce((sum, t) => sum + Number(t.amount), 0);

    const budgets = await this.budgetRepo.find({ where: { family_id: familyId } });
    const totalBudget = budgets.reduce((sum, b) => sum + Number(b.limit_amount), 0);

    if (totalBudget <= 0 || daysPassed <= 0) return [];

    const dailyRate = spentSoFar / daysPassed;
    const projectedTotal = spentSoFar + dailyRate * daysRemaining;

    if (projectedTotal > totalBudget * 1.1) {
      const alert = await this.createAlert({
        family_id: familyId,
        type: 'cashflow',
        severity: 'high',
        title_en: 'Month-End Cash Pressure',
        title_bn: 'মাস শেষে টাকার চাপ',
        message_en: `At your current spending rate, you will exceed your monthly budget by ${Math.round(((projectedTotal - totalBudget) / totalBudget) * 100)}%.`,
        message_bn: `আপনার বর্তমান খরচের গতিতে মাস শেষে বাজেটের চেয়ে ${Math.round(((projectedTotal - totalBudget) / totalBudget) * 100)}% বেশি খরচ হবে।`,
        linked_type: null,
        linked_id: null,
      });
      return [alert];
    }
    return [];
  }

  // Rule 3: fuel cost 25% higher than previous average
  // Rule 4: driver requests fuel too soon
  async checkFuelWarnings(familyId: string) {
    const alerts: AiAlert[] = [];
    const recentLogs = await this.fuelLogRepo.find({
      where: { family_id: familyId },
      order: { fuel_date: 'DESC' },
      take: 20,
    });

    if (recentLogs.length < 3) return alerts;

    // Group by car
    const byCar = new Map<string, FuelLog[]>();
    for (const log of recentLogs) {
      if (!byCar.has(log.car_id)) byCar.set(log.car_id, []);
      byCar.get(log.car_id)!.push(log);
    }

    for (const [carId, logs] of byCar.entries()) {
      if (logs.length < 3) continue;

      const latest = logs[0];
      const previousLogs = logs.slice(1);
      const avgAmount = previousLogs.reduce((s, l) => s + Number(l.amount_bdt), 0) / previousLogs.length;

      // Rule 3: cost 25% higher than average
      if (Number(latest.amount_bdt) > avgAmount * 1.25) {
        await this.fuelLogRepo.update(latest.id, { ai_flag: 'warning' });
        alerts.push(await this.createAlert({
          family_id: familyId,
          type: 'fuel',
          severity: 'medium',
          title_en: 'High Fuel Cost',
          title_bn: 'জ্বালানি খরচ বেশি',
          message_en: `Latest fuel cost (BDT ${latest.amount_bdt}) is 25%+ above average (BDT ${Math.round(avgAmount)}).`,
          message_bn: `সর্বশেষ জ্বালানি খরচ (${latest.amount_bdt} টাকা) গড়ের চেয়ে ২৫%+ বেশি (গড়: ${Math.round(avgAmount)} টাকা)।`,
          linked_type: 'fuel_log',
          linked_id: latest.id,
        }));
      }

      // Rule 4: refill within 2 days of previous
      if (logs.length >= 2) {
        const prev = logs[1];
        const daysDiff = (new Date(latest.fuel_date).getTime() - new Date(prev.fuel_date).getTime()) / (1000 * 60 * 60 * 24);
        if (daysDiff < 2) {
          await this.fuelLogRepo.update(latest.id, { ai_flag: 'suspicious' });
          alerts.push(await this.createAlert({
            family_id: familyId,
            type: 'fuel',
            severity: 'high',
            title_en: 'Suspicious Fuel Request',
            title_bn: 'সন্দেহজনক জ্বালানি অনুরোধ',
            message_en: `Fuel requested only ${Math.round(daysDiff)} day(s) after previous fill-up. Please verify.`,
            message_bn: `আগের ফিলআপের মাত্র ${Math.round(daysDiff)} দিন পরে জ্বালানি চাওয়া হয়েছে। যাচাই করুন।`,
            linked_type: 'fuel_log',
            linked_id: latest.id,
          }));
        }
      }
    }
    return alerts;
  }

  // Rule 5: staff has advance paid but salary not finalized
  async checkStaffSalaryReminders(familyId: string) {
    const now = new Date();
    const month = now.getMonth() + 1;
    const year = now.getFullYear();
    const alerts: AiAlert[] = [];

    const staff = await this.staffRepo.find({ where: { family_id: familyId, status: 'active' } });

    for (const s of staff) {
      const salary = await this.salaryRepo.findOne({
        where: { staff_id: s.id, month, year },
      });

      if (salary && Number(salary.advance_paid) > 0 && salary.paid_status !== 'paid') {
        alerts.push(await this.createAlert({
          family_id: familyId,
          type: 'staff',
          severity: 'medium',
          title_en: 'Staff Salary Pending',
          title_bn: 'কর্মীর বেতন বকেয়া',
          message_en: `${s.name} has an advance of BDT ${salary.advance_paid} but salary is not finalized.`,
          message_bn: `${s.name}-এর ${salary.advance_paid} টাকা অগ্রিম দেওয়া হয়েছে কিন্তু বেতন এখনো নিষ্পত্তি হয়নি।`,
          linked_type: 'staff',
          linked_id: s.id,
        }));
      }
    }
    return alerts;
  }

  // Rule 6: bill due within 3 days
  // Rule 7: bill overdue
  async checkBillAlerts(familyId: string) {
    const now = new Date();
    const threeDaysLater = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);
    const alerts: AiAlert[] = [];

    const bills = await this.billRepo.find({ where: { family_id: familyId } });

    for (const bill of bills) {
      if (bill.status === 'paid') continue;
      const due = new Date(bill.due_date);

      if (due < now) {
        // Update bill status to overdue
        await this.billRepo.update(bill.id, { status: 'overdue' });
        alerts.push(await this.createAlert({
          family_id: familyId,
          type: 'bill',
          severity: 'high',
          title_en: 'Bill Overdue',
          title_bn: 'বিল মেয়াদ উত্তীর্ণ',
          message_en: `${bill.title} bill of BDT ${bill.amount} is overdue since ${due.toLocaleDateString('en-BD')}.`,
          message_bn: `${bill.title} বিল (${bill.amount} টাকা) ${due.toLocaleDateString('en-BD')} থেকে বকেয়া আছে।`,
          linked_type: 'bill',
          linked_id: bill.id,
        }));
      } else if (due <= threeDaysLater) {
        alerts.push(await this.createAlert({
          family_id: familyId,
          type: 'bill',
          severity: 'medium',
          title_en: 'Bill Due Soon',
          title_bn: 'বিলের সময় আসছে',
          message_en: `${bill.title} bill of BDT ${bill.amount} is due on ${due.toLocaleDateString('en-BD')}.`,
          message_bn: `${bill.title} বিল (${bill.amount} টাকা) ${due.toLocaleDateString('en-BD')} তারিখে পরিশোধ করতে হবে।`,
          linked_type: 'bill',
          linked_id: bill.id,
        }));
      }
    }
    return alerts;
  }

  // Rule 8 & 9: storage warnings
  async checkStorageWarnings(familyId: string) {
    const usage = await this.storageRepo.findOne({ where: { family_id: familyId } });
    if (!usage) return [];

    const limit = Number(usage.paid_limit_bytes) || Number(usage.free_limit_bytes);
    const usedPercent = (Number(usage.used_bytes) / limit) * 100;
    const alerts: AiAlert[] = [];

    if (usedPercent >= 100) {
      alerts.push(await this.createAlert({
        family_id: familyId,
        type: 'storage',
        severity: 'high',
        title_en: 'Storage Full',
        title_bn: 'স্টোরেজ পূর্ণ',
        message_en: 'Your storage is full. Upgrade your plan to upload more documents.',
        message_bn: 'আপনার স্টোরেজ পূর্ণ হয়ে গেছে। আরও ডকুমেন্ট আপলোড করতে প্ল্যান আপগ্রেড করুন।',
        linked_type: 'storage',
        linked_id: familyId,
      }));
    } else if (usedPercent >= 80) {
      alerts.push(await this.createAlert({
        family_id: familyId,
        type: 'storage',
        severity: 'medium',
        title_en: 'Storage Running Low',
        title_bn: 'স্টোরেজ কমে আসছে',
        message_en: `You have used ${Math.round(usedPercent)}% of your storage. Consider upgrading soon.`,
        message_bn: `আপনার ${Math.round(usedPercent)}% স্টোরেজ ব্যবহার হয়ে গেছে। শীঘ্রই আপগ্রেড করার কথা ভাবুন।`,
        linked_type: 'storage',
        linked_id: familyId,
      }));
    }
    return alerts;
  }

  // Rule 10: daily spending higher than average
  async checkDailySpendingAlert(familyId: string) {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const recentTransactions = await this.transactionRepo
      .createQueryBuilder('t')
      .where('t.family_id = :familyId', { familyId })
      .andWhere('t.type = :type', { type: 'expense' })
      .andWhere('t.transaction_date >= :start', { start: thirtyDaysAgo })
      .getMany();

    if (recentTransactions.length < 7) return []; // not enough data

    const todayTransactions = recentTransactions.filter(
      t => new Date(t.transaction_date) >= todayStart,
    );
    const spentToday = todayTransactions.reduce((s, t) => s + Number(t.amount), 0);

    const olderTransactions = recentTransactions.filter(
      t => new Date(t.transaction_date) < todayStart,
    );
    const uniqueDays = new Set(
      olderTransactions.map(t => new Date(t.transaction_date).toDateString()),
    ).size;
    if (uniqueDays === 0) return [];

    const avgDaily = olderTransactions.reduce((s, t) => s + Number(t.amount), 0) / uniqueDays;

    if (spentToday > avgDaily * 1.5 && spentToday > 500) {
      const alert = await this.createAlert({
        family_id: familyId,
        type: 'general',
        severity: 'low',
        title_en: 'High Daily Spending',
        title_bn: 'আজকের খরচ বেশি',
        message_en: `Today's spending (BDT ${Math.round(spentToday)}) is ${Math.round((spentToday / avgDaily) * 100)}% of your daily average.`,
        message_bn: `আজকের খরচ (${Math.round(spentToday)} টাকা) আপনার দৈনিক গড়ের ${Math.round((spentToday / avgDaily) * 100)}%।`,
        linked_type: null,
        linked_id: null,
      });
      return [alert];
    }
    return [];
  }

  // Run all rules for a family
  async runAllRules(familyId: string) {
    const results = await Promise.allSettled([
      this.checkBudgetWarnings(familyId),
      this.checkCashflowWarning(familyId),
      this.checkFuelWarnings(familyId),
      this.checkStaffSalaryReminders(familyId),
      this.checkBillAlerts(familyId),
      this.checkStorageWarnings(familyId),
      this.checkDailySpendingAlert(familyId),
    ]);

    const alerts: AiAlert[] = [];
    for (const result of results) {
      if (result.status === 'fulfilled') alerts.push(...result.value);
    }
    return alerts;
  }
}
