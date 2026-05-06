import { AiService } from '../services/ai.service';
import { AiRuleEngineService } from '../services/ai-rule-engine.service';
import { AiAlert } from '../entities/ai-alert.entity';
import { Repository } from 'typeorm';
export declare class AiController {
    private aiService;
    private aiRuleEngineService;
    private alertRepo;
    constructor(aiService: AiService, aiRuleEngineService: AiRuleEngineService, alertRepo: Repository<AiAlert>);
    canISpend(familyId: string, requestedAmount: number, req: any): Promise<{
        requested_amount: number;
        safe_amount: number;
        can_spend: boolean;
        answer_en: string;
        answer_bn: string;
        reasons: string[];
        severity: string;
        breakdown: {
            total_balance: number;
            upcoming_bills_amount: number;
            pending_salary_amount: number;
            emergency_buffer: number;
            remaining_budget: number;
            avg_daily_spending: number;
            expected_remaining_spend: number;
        };
    }>;
    getAlerts(familyId: string): Promise<AiAlert[]>;
    getNewAlerts(familyId: string): Promise<AiAlert[]>;
    markRead(id: string): Promise<import("typeorm").UpdateResult>;
    markResolved(id: string): Promise<import("typeorm").UpdateResult>;
    runRules(familyId: string): Promise<AiAlert[]>;
}
