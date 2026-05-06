import { TransactionsService } from '../services/transactions.service';
import { CreateTransactionDto } from '../dto/transaction.dto';
export declare class TransactionsController {
    private transactionsService;
    constructor(transactionsService: TransactionsService);
    create(createTransactionDto: CreateTransactionDto, req: any): Promise<any>;
    findByFamily(familyId: string, req: any): Promise<import("../entities/transaction.entity").Transaction[]>;
    getSummary(familyId: string, req: any): Promise<{
        spent_today: number;
        spent_this_month: number;
    }>;
    findOne(id: string, req: any): Promise<import("../entities/transaction.entity").Transaction>;
    update(id: string, body: any, req: any): Promise<import("../entities/transaction.entity").Transaction>;
    remove(id: string, req: any): Promise<{
        success: boolean;
    }>;
}
