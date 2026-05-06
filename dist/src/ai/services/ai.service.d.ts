import { Repository } from 'typeorm';
import { WalletsService } from '../../wallets/services/wallets.service';
import { BillsService } from '../../bills/services/bills.service';
import { FamiliesService } from '../../families/services/families.service';
import { Transaction } from '../../transactions/entities/transaction.entity';
import { Budget } from '../../budgets/entities/budget.entity';
import { StaffSalary } from '../../staff/entities/staff-salary.entity';
export declare class AiService {
    private walletsService;
    private billsService;
    private familiesService;
    private transactionRepo;
    private budgetRepo;
    private salaryRepo;
    constructor(walletsService: WalletsService, billsService: BillsService, familiesService: FamiliesService, transactionRepo: Repository<Transaction>, budgetRepo: Repository<Budget>, salaryRepo: Repository<StaffSalary>);
    canISpend(familyId: string, requestedAmount: number, userId: string): Promise<{
        requested_amount: number;
        safe_amount: number;
        can_spend: boolean;
        answer_en: string;
        answer_bn: string;
        reasons: string[];
        severity: string;
        breakdown: {
            total_balance: number;
            upcoming_bills_amount: number;
            pending_salary_amount: number;
            emergency_buffer: number;
            remaining_budget: number;
            avg_daily_spending: number;
            expected_remaining_spend: number;
        };
    }>;
}
