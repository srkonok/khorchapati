import { Repository } from 'typeorm';
import { Subscription } from '../entities/subscription.entity';
import { FamiliesService } from '../../families/services/families.service';
export declare class SubscriptionsService {
    private subscriptionsRepository;
    private familiesService;
    constructor(subscriptionsRepository: Repository<Subscription>, familiesService: FamiliesService);
    private verifyAccess;
    findByFamily(familyId: string, userId: string): Promise<{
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
        id: string;
        family_id: string;
        plan: string;
        status: string;
        started_at: Date;
        expires_at: Date;
        price_bdt: number;
        created_at: Date;
        updated_at: Date;
    }>;
    getActivePlan(familyId: string): Promise<string>;
    getLimits(familyId: string): Promise<{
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
    }>;
    private createFreePlan;
    private upgrade;
    upgradeToLaunchPack(familyId: string, userId: string): Promise<Subscription>;
    upgradeToMonthly(familyId: string, userId: string): Promise<Subscription>;
    upgradeToYearly(familyId: string, userId: string): Promise<Subscription>;
    cancel(familyId: string, userId: string): Promise<Subscription>;
}
