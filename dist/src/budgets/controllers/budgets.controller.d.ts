import { BudgetsService } from '../services/budgets.service';
export declare class BudgetsController {
    private budgetsService;
    constructor(budgetsService: BudgetsService);
    create(createBudgetDto: any, req: any): Promise<import("../entities/budget.entity").Budget[]>;
    findByFamily(familyId: string, month: number, year: number, req: any): Promise<import("../entities/budget.entity").Budget[]>;
    update(id: string, body: any, req: any): Promise<import("../entities/budget.entity").Budget>;
    remove(id: string, req: any): Promise<{
        success: boolean;
    }>;
}
