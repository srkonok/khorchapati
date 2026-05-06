export declare class CreateStaffDto {
    family_id: string;
    name: string;
    type: string;
    mobile?: string;
    salary_type: string;
    base_salary: number;
    joining_date?: string;
    status?: string;
}
export declare class CreateAttendanceDto {
    staff_id: string;
    attendance_date: string;
    status: string;
    check_in_time?: string;
    check_out_time?: string;
    note?: string;
}
export declare class CalculateSalaryDto {
    month: number;
    year: number;
    advance_paid?: number;
    bonus?: number;
    overtime?: number;
}
