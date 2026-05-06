import { Repository } from 'typeorm';
import { Transaction } from '../entities/transaction.entity';
import { WalletsService } from '../../wallets/services/wallets.service';
import { BudgetsService } from '../../budgets/services/budgets.service';
import { FamiliesService } from '../../families/services/families.service';
import { SubscriptionLimitsService } from '../../subscriptions/services/subscription-limits.service';
export declare class TransactionsService {
    private transactionsRepository;
    private walletsService;
    private budgetsService;
    private familiesService;
    private subscriptionLimits;
    constructor(transactionsRepository: Repository<Transaction>, walletsService: WalletsService, budgetsService: BudgetsService, familiesService: FamiliesService, subscriptionLimits: SubscriptionLimitsService);
    create(createTransactionDto: any, userId: string): Promise<any>;
    findByFamily(familyId: string, userId: string): Promise<Transaction[]>;
    findById(id: string, userId: string): Promise<Transaction>;
    update(id: string, updateDto: any, userId: string): Promise<Transaction>;
    remove(id: string, userId: string): Promise<{
        success: boolean;
    }>;
    getDashboardSummary(familyId: string, userId: string): Promise<{
        spent_today: number;
        spent_this_month: number;
    }>;
}
