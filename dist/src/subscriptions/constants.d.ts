export declare const PLAN_LIMITS: {
    readonly free: {
        readonly storage_bytes: number;
        readonly transactions_per_month: 30;
        readonly max_cars: 1;
        readonly max_staff: 1;
        readonly can_i_spend_per_month: 3;
        readonly ai_alerts: false;
        readonly staff_salary_calculator: false;
        readonly fuel_control: false;
        readonly monthly_report: false;
    };
    readonly launch_pack: {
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
    readonly family_basic: {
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
    readonly family_yearly: {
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
    readonly family_plus: {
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
};
