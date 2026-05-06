import { Injectable } from '@nestjs/common';
import { TransactionsService } from '../../transactions/services/transactions.service';
import { StaffService } from '../../staff/services/staff.service';
import { CarsService } from '../../cars/services/cars.service';
import { BillsService } from '../../bills/services/bills.service';

@Injectable()
export class ReportsService {
  constructor(
    private transactionsService: TransactionsService,
    private staffService: StaffService,
    private carsService: CarsService,
    private billsService: BillsService,
  ) {}

  async getMonthlyReport(familyId: string, month: number, year: number, userId: string) {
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

    // Category breakdown
    const categoryBreakdown = expenseTransactions.reduce((acc, t) => {
      const key = t.category_id || 'uncategorized';
      if (!acc[key]) acc[key] = 0;
      acc[key] += Number(t.amount);
      return acc;
    }, {} as Record<string, number>);

    // Daily breakdown
    const dailyBreakdown = expenseTransactions.reduce((acc, t) => {
      const day = new Date(t.transaction_date).getDate();
      if (!acc[day]) acc[day] = 0;
      acc[day] += Number(t.amount);
      return acc;
    }, {} as Record<number, number>);

    const monthlyBills = bills.filter(b => {
      if (!b.due_date) return false;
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

  async getDailySummary(familyId: string, date: string, userId: string) {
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

  async getFuelReport(familyId: string, month: number, year: number, userId: string) {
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

  async getBillsDueReport(familyId: string, userId: string) {
    const bills = await this.billsService.findBillsByFamily(familyId, userId);
    const now = new Date();
    const thirtyDaysLater = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

    const overdue = bills.filter(b => b.status === 'overdue' || (b.status === 'unpaid' && new Date(b.due_date) < now));
    const dueSoon = bills.filter(b => {
      if (b.status === 'paid') return false;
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

  async getStaffSalaryReport(familyId: string, month: number, year: number, userId: string) {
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

  async getSavingOpportunities(familyId: string, userId: string) {
    const transactions = await this.transactionsService.findByFamily(familyId, userId);
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const recentExpenses = transactions.filter(
      t => t.type === 'expense' && new Date(t.transaction_date) >= thirtyDaysAgo
    );

    const opportunities: Array<{
      title_en: string;
      title_bn: string;
      description_en: string;
      description_bn: string;
      potential_saving: number;
    }> = [];

    // 1. Check for high dining/eating out
    const diningExpenses = recentExpenses.filter(t => t.note?.toLowerCase().includes('restaurant') || t.note?.toLowerCase().includes('dining') || t.note?.toLowerCase().includes('food'));
    const totalDining = diningExpenses.reduce((s, t) => s + Number(t.amount), 0);
    if (totalDining > 5000) {
      opportunities.push({
        title_en: 'High Dining Cost',
        title_bn: 'বাইরে খাওয়ার খরচ বেশি',
        description_en: `You spent BDT ${totalDining} on dining in the last 30 days. Cooking at home 2 more days a week could save you around BDT ${Math.round(totalDining * 0.3)}.`,
        description_bn: `গত ৩০ দিনে আপনি বাইরে খাওয়ায় ${totalDining} টাকা খরচ করেছেন। সপ্তাহে ২ দিন বেশি বাসায় রান্না করলে প্রায় ${Math.round(totalDining * 0.3)} টাকা বাঁচতে পারে।`,
        potential_saving: Math.round(totalDining * 0.3)
      });
    }

    // 2. High transport/ride-sharing
    const rideExpenses = recentExpenses.filter(t => t.note?.toLowerCase().includes('uber') || t.note?.toLowerCase().includes('pathao') || t.note?.toLowerCase().includes('taxi'));
    const totalRides = rideExpenses.reduce((s, t) => s + Number(t.amount), 0);
    if (totalRides > 3000) {
      opportunities.push({
        title_en: 'High Ride-Sharing Cost',
        title_bn: 'রাইড-শেয়ারিং খরচ বেশি',
        description_en: `You spent BDT ${totalRides} on rides. Using public transport or carpooling could save you BDT ${Math.round(totalRides * 0.5)}.`,
        description_bn: `আপনি রাইডে ${totalRides} টাকা খরচ করেছেন। পাবলিক ট্রান্সপোর্ট বা কারপুলিং করলে ${Math.round(totalRides * 0.5)} টাকা বাঁচতে পারে।`,
        potential_saving: Math.round(totalRides * 0.5)
      });
    }

    // 3. Generic big ticket items
    const largeExpenses = recentExpenses.filter(t => Number(t.amount) > 10000);
    if (largeExpenses.length > 2) {
      opportunities.push({
        title_en: 'Frequent Large Purchases',
        title_bn: 'ঘন ঘন বড় কেনাকাটা',
        description_en: `You had ${largeExpenses.length} purchases over BDT 10,000 recently. Delaying non-essential large purchases can improve cashflow.`,
        description_bn: `সম্প্রতি আপনার ১০,০০০ টাকার বেশি ${largeExpenses.length}টি কেনাকাটা হয়েছে। অপ্রয়োজনীয় বড় কেনাকাটা পিছিয়ে দিলে ক্যাশফ্লো ভালো থাকবে।`,
        potential_saving: 5000
      });
    }

    if (opportunities.length === 0) {
      opportunities.push({
        title_en: 'Great Financial Control',
        title_bn: 'চমৎকার আর্থিক নিয়ন্ত্রণ',
        description_en: 'Your recent spending patterns look optimized. Keep it up!',
        description_bn: 'আপনার সাম্প্রতিক খরচের ধরন খুব ভালো। এভাবেই চালিয়ে যান!',
        potential_saving: 0
      });
    }

    return {
      period: 'Last 30 Days',
      opportunities,
      total_potential_saving: opportunities.reduce((s, o) => s + o.potential_saving, 0)
    };
  }

  private generateSavingTip(expense: number, income: number): string {
    if (income === 0) return 'Track your income to get saving tips.';
    const ratio = expense / income;
    if (ratio > 0.9) return 'You are spending close to your full income. Review non-essential expenses.';
    if (ratio > 0.7) return 'Good control but try to reduce dining out and fuel to save more.';
    return 'Great job! Keep saving this month.';
  }
}
