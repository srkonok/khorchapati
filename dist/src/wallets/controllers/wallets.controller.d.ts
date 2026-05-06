import { WalletsService } from '../services/wallets.service';
export declare class WalletsController {
    private walletsService;
    constructor(walletsService: WalletsService);
    create(body: any, req: any): Promise<import("../entities/wallet.entity").Wallet[]>;
    findByFamily(familyId: string, req: any): Promise<import("../entities/wallet.entity").Wallet[]>;
    findOne(id: string, req: any): Promise<import("../entities/wallet.entity").Wallet>;
    update(id: string, body: any, req: any): Promise<import("../entities/wallet.entity").Wallet>;
    remove(id: string, req: any): Promise<{
        success: boolean;
    }>;
}
