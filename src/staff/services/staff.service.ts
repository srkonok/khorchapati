import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Staff } from '../entities/staff.entity';
import { StaffAttendance } from '../entities/staff-attendance.entity';
import { StaffSalary } from '../entities/staff-salary.entity';
import { FamiliesService } from '../../families/services/families.service';
import { SubscriptionLimitsService } from '../../subscriptions/services/subscription-limits.service';

@Injectable()
export class StaffService {
  constructor(
    @InjectRepository(Staff)
    private staffRepository: Repository<Staff>,
    @InjectRepository(StaffAttendance)
    private attendanceRepository: Repository<StaffAttendance>,
    @InjectRepository(StaffSalary)
    private salaryRepository: Repository<StaffSalary>,
    private familiesService: FamiliesService,
    private subscriptionLimits: SubscriptionLimitsService,
  ) {}

  async createStaff(createStaffDto: any, userId: string) {
    const families = await this.familiesService.findByUser(userId);
    if (!families.some(f => f.id === createStaffDto.family_id)) {
      throw new Error('Unauthorized family access');
    }
    await this.subscriptionLimits.enforceStaffLimit(createStaffDto.family_id);
    return this.staffRepository.save(this.staffRepository.create(createStaffDto));
  }

  async findStaffByFamily(familyId: string, userId: string) {
    const families = await this.familiesService.findByUser(userId);
    if (!families.some(f => f.id === familyId)) {
      throw new Error('Unauthorized family access');
    }
    return this.staffRepository.find({ where: { family_id: familyId } });
  }

  async markAttendance(attendanceDto: any, userId: string) {
    const staff = await this.staffRepository.findOne({ where: { id: attendanceDto.staff_id } });
    if (!staff) throw new Error('Staff not found');
    
    const families = await this.familiesService.findByUser(userId);
    if (!families.some(f => f.id === staff.family_id)) {
      throw new Error('Unauthorized family access');
    }

    return this.attendanceRepository.save(this.attendanceRepository.create({
      ...attendanceDto,
      family_id: staff.family_id,
    }));
  }

  async findById(id: string, userId: string) {
    const staff = await this.staffRepository.findOne({ where: { id } });
    if (!staff) throw new NotFoundException('Staff not found');
    const families = await this.familiesService.findByUser(userId);
    if (!families.some(f => f.id === staff.family_id)) throw new Error('Unauthorized');
    return staff;
  }

  async updateStaff(id: string, updateDto: any, userId: string) {
    const staff = await this.findById(id, userId);
    Object.assign(staff, updateDto);
    return this.staffRepository.save(staff);
  }

  async deleteStaff(id: string, userId: string) {
    const staff = await this.findById(id, userId);
    await this.staffRepository.remove(staff);
    return { success: true };
  }

  async findAttendanceByStaff(staffId: string, userId: string, month?: number, year?: number) {
    const staff = await this.staffRepository.findOne({ where: { id: staffId } });
    if (!staff) throw new NotFoundException('Staff not found');
    const families = await this.familiesService.findByUser(userId);
    if (!families.some(f => f.id === staff.family_id)) throw new Error('Unauthorized');

    const records = await this.attendanceRepository.find({ where: { staff_id: staffId }, order: { attendance_date: 'DESC' } });
    if (month && year) {
      return records.filter(a => {
        const d = new Date(a.attendance_date);
        return d.getMonth() + 1 === month && d.getFullYear() === year;
      });
    }
    return records;
  }

  async findSalariesByFamily(familyId: string, month: number, year: number) {
    return this.salaryRepo.find({ where: { family_id: familyId, month, year } });
  }

  async findSalariesByStaff(staffId: string, userId: string) {
    const staff = await this.staffRepository.findOne({ where: { id: staffId } });
    if (!staff) throw new NotFoundException('Staff not found');
    const families = await this.familiesService.findByUser(userId);
    if (!families.some(f => f.id === staff.family_id)) throw new Error('Unauthorized');
    return this.salaryRepo.find({ where: { staff_id: staffId }, order: { year: 'DESC', month: 'DESC' } });
  }

  async paySalary(salaryId: string, userId: string, paidDate?: string) {
    const salary = await this.salaryRepo.findOne({ where: { id: salaryId } });
    if (!salary) throw new NotFoundException('Salary record not found');
    const families = await this.familiesService.findByUser(userId);
    if (!families.some(f => f.id === salary.family_id)) throw new Error('Unauthorized');
    salary.paid_status = 'paid';
    salary.paid_date = paidDate ? new Date(paidDate) : new Date();
    return this.salaryRepo.save(salary);
  }

  async calculateSalary(staffId: string, month: number, year: number, userId: string) {
    const staff = await this.staffRepository.findOne({ where: { id: staffId } });
    if (!staff) throw new NotFoundException('Staff not found');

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

    // Upsert: update existing if present
    let salaryRecord = await this.salaryRepo.findOne({ where: { staff_id: staffId, month, year } });
    if (salaryRecord) {
      salaryRecord.base_salary = staff.base_salary;
      salaryRecord.deduction = deduction;
      salaryRecord.final_payable = final_payable;
    } else {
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

  // Alias for injection into constructor
  private get salaryRepo() { return this.salaryRepository; }
}
