import { Repository } from 'typeorm';
import { Budget } from '../entities/budget.entity';
import { FamiliesService } from '../../families/services/families.service';
export declare class BudgetsService {
    private budgetsRepository;
    private familiesService;
    constructor(budgetsRepository: Repository<Budget>, familiesService: FamiliesService);
    private verifyAccess;
    create(createBudgetDto: any, userId: string): Promise<Budget[]>;
    findByFamily(familyId: string, month: number, year: number, userId: string): Promise<Budget[]>;
    update(id: string, updateDto: any, userId: string): Promise<Budget>;
    remove(id: string, userId: string): Promise<{
        success: boolean;
    }>;
    updateUsedAmount(familyId: string, categoryId: string, amountChange: number): Promise<void>;
    reverseUsedAmount(familyId: string, categoryId: string, amount: number, txDate: Date): Promise<void>;
}
