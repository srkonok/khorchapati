import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Transaction } from '../entities/transaction.entity';
import { WalletsService } from '../../wallets/services/wallets.service';
import { BudgetsService } from '../../budgets/services/budgets.service';
import { FamiliesService } from '../../families/services/families.service';
import { SubscriptionLimitsService } from '../../subscriptions/services/subscription-limits.service';

@Injectable()
export class TransactionsService {
  constructor(
    @InjectRepository(Transaction)
    private transactionsRepository: Repository<Transaction>,
    private walletsService: WalletsService,
    private budgetsService: BudgetsService,
    private familiesService: FamiliesService,
    private subscriptionLimits: SubscriptionLimitsService,
  ) {}

  async create(createTransactionDto: any, userId: string) {
    const families = await this.familiesService.findByUser(userId);
    if (!families.some(f => f.id === createTransactionDto.family_id)) {
      throw new Error('Unauthorized family access');
    }

    // Enforce free plan entry limit for expenses
    if (createTransactionDto.type === 'expense') {
      await this.subscriptionLimits.enforceTransactionLimit(createTransactionDto.family_id);
    }

    const transaction: any = this.transactionsRepository.create({
      ...createTransactionDto,
      user_id: userId,
      transaction_date: createTransactionDto.transaction_date || new Date(),
    } as any);

    const savedTx: any = await this.transactionsRepository.save(transaction);

    // Update Wallet Balance
    const amountChange = savedTx.type === 'expense' ? -savedTx.amount : savedTx.amount;
    await this.walletsService.updateBalance(savedTx.wallet_id, amountChange);

    // Update Budget Used Amount if Expense
    if (savedTx.type === 'expense') {
      await this.budgetsService.updateUsedAmount(savedTx.family_id, savedTx.category_id, savedTx.amount);
    }

    return savedTx;
  }

  async findByFamily(familyId: string, userId: string) {
    const families = await this.familiesService.findByUser(userId);
    if (!families.some(f => f.id === familyId)) {
      throw new Error('Unauthorized family access');
    }
    return this.transactionsRepository.find({
      where: { family_id: familyId },
      order: { transaction_date: 'DESC' },
    });
  }

  async findById(id: string, userId: string) {
    const tx = await this.transactionsRepository.findOne({ where: { id } });
    if (!tx) throw new NotFoundException('Transaction not found');
    const families = await this.familiesService.findByUser(userId);
    if (!families.some(f => f.id === tx.family_id)) throw new Error('Unauthorized');
    return tx;
  }

  async update(id: string, updateDto: any, userId: string) {
    const tx = await this.findById(id, userId);
    const oldAmount = Number(tx.amount);
    const oldType = tx.type;
    Object.assign(tx, updateDto);
    const saved = await this.transactionsRepository.save(tx);

    // Revert old wallet balance then apply new
    if (tx.wallet_id && oldAmount !== Number(updateDto.amount)) {
      const oldChange = oldType === 'expense' ? oldAmount : -oldAmount;
      await this.walletsService.updateBalance(tx.wallet_id, oldChange); // revert
      const newChange = saved.type === 'expense' ? -Number(saved.amount) : Number(saved.amount);
      await this.walletsService.updateBalance(saved.wallet_id, newChange);
    }
    return saved;
  }

  async remove(id: string, userId: string) {
    const tx = await this.findById(id, userId);
    // Revert wallet balance
    if (tx.wallet_id) {
      const revert = tx.type === 'expense' ? Number(tx.amount) : -Number(tx.amount);
      await this.walletsService.updateBalance(tx.wallet_id, revert);
    }
    // Revert budget used_amount for expense transactions
    if (tx.type === 'expense' && tx.category_id) {
      await this.budgetsService.reverseUsedAmount(
        tx.family_id, tx.category_id, Number(tx.amount), new Date(tx.transaction_date),
      );
    }
    await this.transactionsRepository.remove(tx);
    return { success: true };
  }

  async getDashboardSummary(familyId: string, userId: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const transactions = await this.findByFamily(familyId, userId);

    const spentToday = transactions
      .filter(tx => tx.type === 'expense' && new Date(tx.transaction_date) >= today)
      .reduce((sum, tx) => sum + Number(tx.amount), 0);

    const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const spentThisMonth = transactions
      .filter(tx => tx.type === 'expense' && new Date(tx.transaction_date) >= firstDayOfMonth)
      .reduce((sum, tx) => sum + Number(tx.amount), 0);

    return { spent_today: spentToday, spent_this_month: spentThisMonth };
  }
}
