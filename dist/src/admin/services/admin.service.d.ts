import { Repository } from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Family } from '../../families/entities/family.entity';
import { Subscription } from '../../subscriptions/entities/subscription.entity';
import { StorageUsage } from '../../storage/storage-usage.entity';
import { Transaction } from '../../transactions/entities/transaction.entity';
import { AiAlert } from '../../ai/entities/ai-alert.entity';
export declare class AdminService {
    private userRepository;
    private familyRepository;
    private subscriptionRepository;
    private storageRepository;
    private transactionRepository;
    private aiAlertRepository;
    constructor(userRepository: Repository<User>, familyRepository: Repository<Family>, subscriptionRepository: Repository<Subscription>, storageRepository: Repository<StorageUsage>, transactionRepository: Repository<Transaction>, aiAlertRepository: Repository<AiAlert>);
    getDashboard(): Promise<{
        stats: {
            total_users: number;
            total_families: number;
            total_transactions: number;
            active_subscriptions: number;
            total_storage_used_bytes: number;
            total_storage_used_mb: number;
        };
        recent_alerts: AiAlert[];
    }>;
    listUsers(limit?: number, offset?: number): Promise<{
        users: User[];
        total: number;
        limit: number;
        offset: number;
    }>;
    listFamilies(limit?: number, offset?: number): Promise<{
        families: Family[];
        total: number;
        limit: number;
        offset: number;
    }>;
    listSubscriptions(limit?: number, offset?: number): Promise<{
        subscriptions: Subscription[];
        total: number;
        limit: number;
        offset: number;
    }>;
    listStorageUsage(limit?: number, offset?: number): Promise<{
        usage: {
            used_mb: number;
            limit_mb: number;
            percent_used: number;
            id: string;
            family_id: string;
            used_bytes: number;
            free_limit_bytes: number;
            paid_limit_bytes: number;
            updated_at: Date;
        }[];
        total: number;
        limit: number;
        offset: number;
    }>;
    listAiAlerts(limit?: number, offset?: number): Promise<{
        alerts: AiAlert[];
        total: number;
        limit: number;
        offset: number;
    }>;
    getFamilyDetail(familyId: string): Promise<{
        family: Family;
        subscription: Subscription | null;
        storageUsage: StorageUsage | null;
        transaction_count: number;
    }>;
    getUserDetail(userId: string): Promise<{
        user: User;
        families: Family[];
    }>;
}
