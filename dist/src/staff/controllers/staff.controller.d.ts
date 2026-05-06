import { StaffService } from '../services/staff.service';
export declare class StaffController {
    private staffService;
    constructor(staffService: StaffService);
    create(body: any, req: any): Promise<import("../entities/staff.entity").Staff[]>;
    findByFamily(familyId: string, req: any): Promise<import("../entities/staff.entity").Staff[]>;
    findOne(id: string, req: any): Promise<import("../entities/staff.entity").Staff>;
    update(id: string, body: any, req: any): Promise<import("../entities/staff.entity").Staff>;
    remove(id: string, req: any): Promise<{
        success: boolean;
    }>;
    markAttendance(body: any, req: any): Promise<import("../entities/staff-attendance.entity").StaffAttendance[]>;
    findAttendance(staffId: string, month: number, year: number, req: any): Promise<import("../entities/staff-attendance.entity").StaffAttendance[]>;
    calculateSalary(staffId: string, month: number, year: number, req: any): Promise<import("../entities/staff-salary.entity").StaffSalary>;
    findSalaries(staffId: string, req: any): Promise<import("../entities/staff-salary.entity").StaffSalary[]>;
    paySalary(salaryId: string, paidDate: string, req: any): Promise<import("../entities/staff-salary.entity").StaffSalary>;
}
