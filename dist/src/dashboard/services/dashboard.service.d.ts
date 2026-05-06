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
export declare class DashboardService {
    private transactionRepo;
    private walletRepo;
    private billRepo;
    private staffRepo;
    private salaryRepo;
    private fuelLogRepo;
    private alertRepo;
    private budgetRepo;
    private familiesService;
    constructor(transactionRepo: Repository<Transaction>, walletRepo: Repository<Wallet>, billRepo: Repository<Bill>, staffRepo: Repository<Staff>, salaryRepo: Repository<StaffSalary>, fuelLogRepo: Repository<FuelLog>, alertRepo: Repository<AiAlert>, budgetRepo: Repository<Budget>, familiesService: FamiliesService);
    getSummary(familyId: string, userId: string): Promise<{
        spent_today: number;
        spent_this_month: number;
        income_this_month: number;
        total_wallet_balance: number;
        safe_to_spend: number;
        bills_due_count: number;
        bills_overdue_count: number;
        upcoming_bills_amount: number;
        staff_count: number;
        pending_salary_count: number;
        fuel_status: string;
        ai_alerts_count: number;
        ai_alerts: AiAlert[];
        budget_summary: {
            category_id: string;
            limit: number;
            used: number;
            percent: number;
            warning: boolean;
        }[];
        wallets: {
            id: string;
            name: string;
            type: string;
            balance: number;
        }[];
    }>;
}
