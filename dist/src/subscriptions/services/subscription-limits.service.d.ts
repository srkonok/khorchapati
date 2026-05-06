import { Repository } from 'typeorm';
import { Subscription } from '../entities/subscription.entity';
import { Transaction } from '../../transactions/entities/transaction.entity';
import { Staff } from '../../staff/entities/staff.entity';
import { Car } from '../../cars/entities/car.entity';
import { PLAN_LIMITS } from '../constants';
export declare class SubscriptionLimitsService {
    private subscriptionRepo;
    private transactionRepo;
    private staffRepo;
    private carRepo;
    constructor(subscriptionRepo: Repository<Subscription>, transactionRepo: Repository<Transaction>, staffRepo: Repository<Staff>, carRepo: Repository<Car>);
    private getActivePlan;
    private getLimits;
    enforceTransactionLimit(familyId: string): Promise<void>;
    enforceStaffLimit(familyId: string): Promise<void>;
    enforceCarLimit(familyId: string): Promise<void>;
    enforceCanISpendLimit(familyId: string): Promise<void>;
    canUseFeature(familyId: string, feature: keyof typeof PLAN_LIMITS['free']): Promise<boolean>;
    getPlanInfo(familyId: string): Promise<{
        plan: string;
        limits: {
            readonly storage_bytes: number;
            readonly transactions_per_month: 30;
            readonly max_cars: 1;
            readonly max_staff: 1;
            readonly can_i_spend_per_month: 3;
            readonly ai_alerts: false;
            readonly staff_salary_calculator: false;
            readonly fuel_control: false;
            readonly monthly_report: false;
        } | {
            readonly storage_bytes: number;
            readonly transactions_per_month: number;
            readonly max_cars: number;
            readonly max_staff: number;
            readonly can_i_spend_per_month: number;
            readonly ai_alerts: true;
            readonly staff_salary_calculator: true;
            readonly fuel_control: true;
            readonly monthly_report: true;
        } | {
            readonly storage_bytes: number;
            readonly transactions_per_month: number;
            readonly max_cars: number;
            readonly max_staff: number;
            readonly can_i_spend_per_month: number;
            readonly ai_alerts: true;
            readonly staff_salary_calculator: true;
            readonly fuel_control: true;
            readonly monthly_report: true;
        } | {
            readonly storage_bytes: number;
            readonly transactions_per_month: number;
            readonly max_cars: number;
            readonly max_staff: number;
            readonly can_i_spend_per_month: number;
            readonly ai_alerts: true;
            readonly staff_salary_calculator: true;
            readonly fuel_control: true;
            readonly monthly_report: true;
        } | {
            readonly storage_bytes: number;
            readonly transactions_per_month: number;
            readonly max_cars: number;
            readonly max_staff: number;
            readonly can_i_spend_per_month: number;
            readonly ai_alerts: true;
            readonly staff_salary_calculator: true;
            readonly fuel_control: true;
            readonly monthly_report: true;
        };
    }>;
}
