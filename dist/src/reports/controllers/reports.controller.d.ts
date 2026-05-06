import { ReportsService } from '../services/reports.service';
export declare class ReportsController {
    private reportsService;
    constructor(reportsService: ReportsService);
    getMonthlyReport(familyId: string, month: number, year: number, req: any): Promise<{
        month: number;
        year: number;
        summary: {
            total_expense: number;
            total_income: number;
            net: number;
            transactions_count: number;
            expense_count: number;
            income_count: number;
        };
        staff_count: number;
        cars_count: number;
        bills: {
            total: number;
            paid: number;
            unpaid: number;
            total_amount: number;
        };
        category_breakdown: Record<string, number>;
        daily_breakdown: Record<number, number>;
        ai_saving_tip: string;
    }>;
    getDailySummary(familyId: string, date: string, req: any): Promise<{
        date: string;
        total_expense: number;
        total_income: number;
        net: number;
        transactions: import("../../transactions/entities/transaction.entity").Transaction[];
    }>;
    getFuelReport(familyId: string, month: number, year: number, req: any): Promise<{
        month: number;
        year: number;
        total_amount_bdt: number;
        total_litres: number;
        fill_ups: number;
        warnings: number;
        by_car: {
            car_id: string;
            car_name: string;
            fuel_logs_count: number;
            total_amount: number;
            total_litres: number;
            warnings: number;
        }[];
        logs: import("../../cars/entities/fuel-log.entity").FuelLog[];
    }>;
    getBillsDueReport(familyId: string, req: any): Promise<{
        overdue: {
            count: number;
            total_amount: number;
            bills: import("../../bills/entities/bill.entity").Bill[];
        };
        due_within_30_days: {
            count: number;
            total_amount: number;
            bills: import("../../bills/entities/bill.entity").Bill[];
        };
    }>;
    getStaffSalaryReport(familyId: string, month: number, year: number, req: any): Promise<{
        month: number;
        year: number;
        staff_count: number;
        total_payable: number;
        total_paid: number;
        total_pending: number;
        salaries: import("../../staff/entities/staff-salary.entity").StaffSalary[];
    }>;
    getSavingOpportunities(familyId: string, req: any): Promise<{
        period: string;
        opportunities: {
            title_en: string;
            title_bn: string;
            description_en: string;
            description_bn: string;
            potential_saving: number;
        }[];
        total_potential_saving: number;
    }>;
}
