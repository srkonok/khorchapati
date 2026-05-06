import { Repository } from 'typeorm';
import { Bill } from '../entities/bill.entity';
import { FamiliesService } from '../../families/services/families.service';
export declare class BillsService {
    private billsRepository;
    private familiesService;
    constructor(billsRepository: Repository<Bill>, familiesService: FamiliesService);
    private verifyFamilyAccess;
    createBill(createBillDto: any, userId: string): Promise<Bill[]>;
    findBillsByFamily(familyId: string, userId: string): Promise<Bill[]>;
    findById(id: string, userId: string): Promise<Bill>;
    updateBill(id: string, updateDto: any, userId: string): Promise<Bill>;
    deleteBill(id: string, userId: string): Promise<{
        success: boolean;
    }>;
    markAsPaid(billId: string, userId: string, paymentMethod?: string): Promise<Bill>;
}
