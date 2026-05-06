"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.StaffService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const staff_entity_1 = require("../entities/staff.entity");
const staff_attendance_entity_1 = require("../entities/staff-attendance.entity");
const staff_salary_entity_1 = require("../entities/staff-salary.entity");
const families_service_1 = require("../../families/services/families.service");
const subscription_limits_service_1 = require("../../subscriptions/services/subscription-limits.service");
let StaffService = class StaffService {
    staffRepository;
    attendanceRepository;
    salaryRepository;
    familiesService;
    subscriptionLimits;
    constructor(staffRepository, attendanceRepository, salaryRepository, familiesService, subscriptionLimits) {
        this.staffRepository = staffRepository;
        this.attendanceRepository = attendanceRepository;
        this.salaryRepository = salaryRepository;
        this.familiesService = familiesService;
        this.subscriptionLimits = subscriptionLimits;
    }
    async createStaff(createStaffDto, userId) {
        const families = await this.familiesService.findByUser(userId);
        if (!families.some(f => f.id === createStaffDto.family_id)) {
            throw new Error('Unauthorized family access');
        }
        await this.subscriptionLimits.enforceStaffLimit(createStaffDto.family_id);
        return this.staffRepository.save(this.staffRepository.create(createStaffDto));
    }
    async findStaffByFamily(familyId, userId) {
        const families = await this.familiesService.findByUser(userId);
        if (!families.some(f => f.id === familyId)) {
            throw new Error('Unauthorized family access');
        }
        return this.staffRepository.find({ where: { family_id: familyId } });
    }
    async markAttendance(attendanceDto, userId) {
        const staff = await this.staffRepository.findOne({ where: { id: attendanceDto.staff_id } });
        if (!staff)
            throw new Error('Staff not found');
        const families = await this.familiesService.findByUser(userId);
        if (!families.some(f => f.id === staff.family_id)) {
            throw new Error('Unauthorized family access');
        }
        return this.attendanceRepository.save(this.attendanceRepository.create({
            ...attendanceDto,
            family_id: staff.family_id,
        }));
    }
    async findById(id, userId) {
        const staff = await this.staffRepository.findOne({ where: { id } });
        if (!staff)
            throw new common_1.NotFoundException('Staff not found');
        const families = await this.familiesService.findByUser(userId);
        if (!families.some(f => f.id === staff.family_id))
            throw new Error('Unauthorized');
        return staff;
    }
    async updateStaff(id, updateDto, userId) {
        const staff = await this.findById(id, userId);
        Object.assign(staff, updateDto);
        return this.staffRepository.save(staff);
    }
    async deleteStaff(id, userId) {
        const staff = await this.findById(id, userId);
        await this.staffRepository.remove(staff);
        return { success: true };
    }
    async findAttendanceByStaff(staffId, userId, month, year) {
        const staff = await this.staffRepository.findOne({ where: { id: staffId } });
        if (!staff)
            throw new common_1.NotFoundException('Staff not found');
        const families = await this.familiesService.findByUser(userId);
        if (!families.some(f => f.id === staff.family_id))
            throw new Error('Unauthorized');
        const records = await this.attendanceRepository.find({ where: { staff_id: staffId }, order: { attendance_date: 'DESC' } });
        if (month && year) {
            return records.filter(a => {
                const d = new Date(a.attendance_date);
                return d.getMonth() + 1 === month && d.getFullYear() === year;
            });
        }
        return records;
    }
    async findSalariesByFamily(familyId, month, year) {
        return this.salaryRepo.find({ where: { family_id: familyId, month, year } });
    }
    async findSalariesByStaff(staffId, userId) {
        const staff = await this.staffRepository.findOne({ where: { id: staffId } });
        if (!staff)
            throw new common_1.NotFoundException('Staff not found');
        const families = await this.familiesService.findByUser(userId);
        if (!families.some(f => f.id === staff.family_id))
            throw new Error('Unauthorized');
        return this.salaryRepo.find({ where: { staff_id: staffId }, order: { year: 'DESC', month: 'DESC' } });
    }
    async paySalary(salaryId, userId, paidDate) {
        const salary = await this.salaryRepo.findOne({ where: { id: salaryId } });
        if (!salary)
            throw new common_1.NotFoundException('Salary record not found');
        const families = await this.familiesService.findByUser(userId);
        if (!families.some(f => f.id === salary.family_id))
            throw new Error('Unauthorized');
        salary.paid_status = 'paid';
        salary.paid_date = paidDate ? new Date(paidDate) : new Date();
        return this.salaryRepo.save(salary);
    }
    async calculateSalary(staffId, month, year, userId) {
        const staff = await this.staffRepository.findOne({ where: { id: staffId } });
        if (!staff)
            throw new common_1.NotFoundException('Staff not found');
        const families = await this.familiesService.findByUser(userId);
        if (!families.some(f => f.id === staff.family_id)) {
            throw new Error('Unauthorized family access');
        }
        const attendances = await this.attendanceRepository.find({ where: { staff_id: staffId } });
        const monthAttendances = attendances.filter(a => {
            const d = new Date(a.attendance_date);
            return d.getMonth() + 1 === month && d.getFullYear() === year;
        });
        const absentDays = monthAttendances.filter(a => a.status === 'absent').length;
        const halfDays = monthAttendances.filter(a => a.status === 'half_day').length;
        const dailyRate = Number(staff.base_salary) / 30;
        const deduction = (absentDays * dailyRate) + (halfDays * dailyRate * 0.5);
        const final_payable = Number(staff.base_salary) - deduction;
        let salaryRecord = await this.salaryRepo.findOne({ where: { staff_id: staffId, month, year } });
        if (salaryRecord) {
            salaryRecord.base_salary = staff.base_salary;
            salaryRecord.deduction = deduction;
            salaryRecord.final_payable = final_payable;
        }
        else {
            salaryRecord = this.salaryRepo.create({
                staff_id: staffId,
                family_id: staff.family_id,
                month,
                year,
                base_salary: staff.base_salary,
                deduction,
                final_payable,
                paid_status: 'unpaid',
            });
        }
        return this.salaryRepo.save(salaryRecord);
    }
    get salaryRepo() { return this.salaryRepository; }
};
exports.StaffService = StaffService;
exports.StaffService = StaffService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(staff_entity_1.Staff)),
    __param(1, (0, typeorm_1.InjectRepository)(staff_attendance_entity_1.StaffAttendance)),
    __param(2, (0, typeorm_1.InjectRepository)(staff_salary_entity_1.StaffSalary)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        families_service_1.FamiliesService,
        subscription_limits_service_1.SubscriptionLimitsService])
], StaffService);
//# sourceMappingURL=staff.service.js.map