import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Bill } from '../entities/bill.entity';
import { FamiliesService } from '../../families/services/families.service';

@Injectable()
export class BillsService {
  constructor(
    @InjectRepository(Bill)
    private billsRepository: Repository<Bill>,
    private familiesService: FamiliesService,
  ) {}

  private async verifyFamilyAccess(familyId: string, userId: string) {
    const families = await this.familiesService.findByUser(userId);
    if (!families.some(f => f.id === familyId)) {
      throw new Error('Unauthorized family access');
    }
  }

  async createBill(createBillDto: any, userId: string) {
    await this.verifyFamilyAccess(createBillDto.family_id, userId);
    return this.billsRepository.save(this.billsRepository.create(createBillDto));
  }

  async findBillsByFamily(familyId: string, userId: string) {
    await this.verifyFamilyAccess(familyId, userId);
    return this.billsRepository.find({
      where: { family_id: familyId },
      order: { due_date: 'ASC' },
    });
  }

  async findById(id: string, userId: string) {
    const bill = await this.billsRepository.findOne({ where: { id } });
    if (!bill) throw new NotFoundException('Bill not found');
    await this.verifyFamilyAccess(bill.family_id, userId);
    return bill;
  }

  async updateBill(id: string, updateDto: any, userId: string) {
    const bill = await this.findById(id, userId);
    Object.assign(bill, updateDto);
    return this.billsRepository.save(bill);
  }

  async deleteBill(id: string, userId: string) {
    const bill = await this.findById(id, userId);
    await this.billsRepository.remove(bill);
    return { success: true };
  }

  async markAsPaid(billId: string, userId: string, paymentMethod?: string) {
    const bill = await this.findById(billId, userId);
    bill.status = 'paid';
    bill.paid_date = new Date();
    if (paymentMethod) bill.payment_method = paymentMethod;
    return this.billsRepository.save(bill);
  }
}
