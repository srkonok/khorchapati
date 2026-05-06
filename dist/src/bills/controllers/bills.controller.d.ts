import { BillsService } from '../services/bills.service';
export declare class BillsController {
    private billsService;
    constructor(billsService: BillsService);
    create(body: any, req: any): Promise<import("../entities/bill.entity").Bill[]>;
    findByFamily(familyId: string, req: any): Promise<import("../entities/bill.entity").Bill[]>;
    findOne(id: string, req: any): Promise<import("../entities/bill.entity").Bill>;
    update(id: string, body: any, req: any): Promise<import("../entities/bill.entity").Bill>;
    markAsPaid(id: string, paymentMethod: string, req: any): Promise<import("../entities/bill.entity").Bill>;
    remove(id: string, req: any): Promise<{
        success: boolean;
    }>;
}
