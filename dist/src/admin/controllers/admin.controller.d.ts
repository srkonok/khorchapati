import { AdminService } from '../services/admin.service';
export declare class AdminController {
    private adminService;
    constructor(adminService: AdminService);
    getDashboard(): Promise<{
        stats: {
            total_users: number;
            total_families: number;
            total_transactions: number;
            active_subscriptions: number;
            total_storage_used_bytes: number;
            total_storage_used_mb: number;
        };
        recent_alerts: import("../../ai/entities/ai-alert.entity").AiAlert[];
    }>;
    listUsers(limit?: number, offset?: number): Promise<{
        users: import("../../users/entities/user.entity").User[];
        total: number;
        limit: number;
        offset: number;
    }>;
    getUserDetail(id: string): Promise<{
        user: import("../../users/entities/user.entity").User;
        families: import("../../families/entities/family.entity").Family[];
    }>;
    listFamilies(limit?: number, offset?: number): Promise<{
        families: import("../../families/entities/family.entity").Family[];
        total: number;
        limit: number;
        offset: number;
    }>;
    getFamilyDetail(id: string): Promise<{
        family: import("../../families/entities/family.entity").Family;
        subscription: import("../../subscriptions/entities/subscription.entity").Subscription | null;
        storageUsage: import("../../storage/storage-usage.entity").StorageUsage | null;
        transaction_count: number;
    }>;
    listSubscriptions(limit?: number, offset?: number): Promise<{
        subscriptions: import("../../subscriptions/entities/subscription.entity").Subscription[];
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
        alerts: import("../../ai/entities/ai-alert.entity").AiAlert[];
        total: number;
        limit: number;
        offset: number;
    }>;
}
