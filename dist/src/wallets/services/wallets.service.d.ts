import { Repository } from 'typeorm';
import { Wallet } from '../entities/wallet.entity';
import { FamiliesService } from '../../families/services/families.service';
export declare class WalletsService {
    private walletsRepository;
    private familiesService;
    constructor(walletsRepository: Repository<Wallet>, familiesService: FamiliesService);
    create(createWalletDto: any, userId: string): Promise<Wallet[]>;
    findByFamily(familyId: string, userId: string): Promise<Wallet[]>;
    findById(id: string, userId: string): Promise<Wallet>;
    update(id: string, updateDto: any, userId: string): Promise<Wallet>;
    remove(id: string, userId: string): Promise<{
        success: boolean;
    }>;
    updateBalance(id: string, amountChange: number): Promise<void>;
}
