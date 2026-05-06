import { Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Budget } from '../entities/budget.entity';
import { FamiliesService } from '../../families/services/families.service';

@Injectable()
export class BudgetsService {
  constructor(
    @InjectRepository(Budget)
    private budgetsRepository: Repository<Budget>,
    private familiesService: FamiliesService,
  ) {}

  private async verifyAccess(familyId: string, userId: string) {
    const families = await this.familiesService.findByUser(userId);
    if (!families.some(f => f.id === familyId)) {
      throw new UnauthorizedException('Unauthorized family access');
    }
  }

  async create(createBudgetDto: any, userId: string) {
    await this.verifyAccess(createBudgetDto.family_id, userId);
    const budget = this.budgetsRepository.create({
      ...createBudgetDto,
      used_amount: 0,
    });
    return this.budgetsRepository.save(budget);
  }

  async findByFamily(familyId: string, month: number, year: number, userId: string) {
    await this.verifyAccess(familyId, userId);
    return this.budgetsRepository.find({ where: { family_id: familyId, month, year } });
  }

  async update(id: string, updateDto: any, userId: string) {
    const budget = await this.budgetsRepository.findOne({ where: { id } });
    if (!budget) throw new NotFoundException('Budget not found');
    await this.verifyAccess(budget.family_id, userId);

    // Don't allow overwriting used_amount from the DTO
    const { used_amount, ...safeUpdate } = updateDto;
    Object.assign(budget, safeUpdate);
    return this.budgetsRepository.save(budget);
  }

  async remove(id: string, userId: string) {
    const budget = await this.budgetsRepository.findOne({ where: { id } });
    if (!budget) throw new NotFoundException('Budget not found');
    await this.verifyAccess(budget.family_id, userId);
    await this.budgetsRepository.remove(budget);
    return { success: true };
  }

  async updateUsedAmount(familyId: string, categoryId: string, amountChange: number) {
    const date = new Date();
    const budget = await this.budgetsRepository.findOne({
      where: {
        family_id: familyId,
        category_id: categoryId,
        month: date.getMonth() + 1,
        year: date.getFullYear(),
      },
    });

    if (budget) {
      const newUsed = Math.max(0, Number(budget.used_amount) + Number(amountChange));
      budget.used_amount = newUsed;
      await this.budgetsRepository.save(budget);
    }
  }

  // Called when a transaction is deleted — reverses the used_amount
  async reverseUsedAmount(familyId: string, categoryId: string, amount: number, txDate: Date) {
    const month = txDate.getMonth() + 1;
    const year = txDate.getFullYear();
    const budget = await this.budgetsRepository.findOne({
      where: { family_id: familyId, category_id: categoryId, month, year },
    });

    if (budget) {
      budget.used_amount = Math.max(0, Number(budget.used_amount) - Number(amount));
      await this.budgetsRepository.save(budget);
    }
  }
}
