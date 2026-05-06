import { DashboardService } from '../services/dashboard.service';
export declare class DashboardController {
    private dashboardService;
    constructor(dashboardService: DashboardService);
    getSummary(familyId: string, req: any): Promise<{
        spent_today: number;
        spent_this_month: number;
        income_this_month: number;
        total_wallet_balance: number;
        safe_to_spend: number;
        bills_due_count: number;
        bills_overdue_count: number;
        upcoming_bills_amount: number;
        staff_count: number;
        pending_salary_count: number;
        fuel_status: string;
        ai_alerts_count: number;
        ai_alerts: import("../../ai/entities/ai-alert.entity").AiAlert[];
        budget_summary: {
            category_id: string;
            limit: number;
            used: number;
            percent: number;
            warning: boolean;
        }[];
        wallets: {
            id: string;
            name: string;
            type: string;
            balance: number;
        }[];
    }>;
}
