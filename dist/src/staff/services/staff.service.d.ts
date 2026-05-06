import { Repository } from 'typeorm';
import { Staff } from '../entities/staff.entity';
import { StaffAttendance } from '../entities/staff-attendance.entity';
import { StaffSalary } from '../entities/staff-salary.entity';
import { FamiliesService } from '../../families/services/families.service';
import { SubscriptionLimitsService } from '../../subscriptions/services/subscription-limits.service';
export declare class StaffService {
    private staffRepository;
    private attendanceRepository;
    private salaryRepository;
    private familiesService;
    private subscriptionLimits;
    constructor(staffRepository: Repository<Staff>, attendanceRepository: Repository<StaffAttendance>, salaryRepository: Repository<StaffSalary>, familiesService: FamiliesService, subscriptionLimits: SubscriptionLimitsService);
    createStaff(createStaffDto: any, userId: string): Promise<Staff[]>;
    findStaffByFamily(familyId: string, userId: string): Promise<Staff[]>;
    markAttendance(attendanceDto: any, userId: string): Promise<StaffAttendance[]>;
    findById(id: string, userId: string): Promise<Staff>;
    updateStaff(id: string, updateDto: any, userId: string): Promise<Staff>;
    deleteStaff(id: string, userId: string): Promise<{
        success: boolean;
    }>;
    findAttendanceByStaff(staffId: string, userId: string, month?: number, year?: number): Promise<StaffAttendance[]>;
    findSalariesByFamily(familyId: string, month: number, year: number): Promise<StaffSalary[]>;
    findSalariesByStaff(staffId: string, userId: string): Promise<StaffSalary[]>;
    paySalary(salaryId: string, userId: string, paidDate?: string): Promise<StaffSalary>;
    calculateSalary(staffId: string, month: number, year: number, userId: string): Promise<StaffSalary>;
    private get salaryRepo();
}
