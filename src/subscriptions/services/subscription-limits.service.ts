import { Injectable, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Subscription, } from '../entities/subscription.entity';
import { Transaction } from '../../transactions/entities/transaction.entity';
import { Staff } from '../../staff/entities/staff.entity';
import { Car } from '../../cars/entities/car.entity';
import { PLAN_LIMITS } from '../constants';

@Injectable()
export class SubscriptionLimitsService {
  constructor(
    @InjectRepository(Subscription)
    private subscriptionRepo: Repository<Subscription>,
    @InjectRepository(Transaction)
    private transactionRepo: Repository<Transaction>,
    @InjectRepository(Staff)
    private staffRepo: Repository<Staff>,
    @InjectRepository(Car)
    private carRepo: Repository<Car>,
  ) {}

  private async getActivePlan(familyId: string): Promise<string> {
    const sub = await this.subscriptionRepo.findOne({
      where: { family_id: familyId, status: 'active' },
    });
    if (!sub) return 'free';
    if (sub.expires_at && new Date(sub.expires_at) < new Date()) return 'free';
    return sub.plan;
  }

  private getLimits(plan: string) {
    return PLAN_LIMITS[plan as keyof typeof PLAN_LIMITS] ?? PLAN_LIMITS.free;
  }

  async enforceTransactionLimit(familyId: string) {
    const plan = await this.getActivePlan(familyId);
    const limits = this.getLimits(plan);
    if (limits.transactions_per_month === Infinity) return;

    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const count = await this.transactionRepo
      .createQueryBuilder('t')
      .where('t.family_id = :familyId', { familyId })
      .andWhere('t.type = :type', { type: 'expense' })
      .andWhere('t.transaction_date >= :start', { start: monthStart })
      .getCount();

    if (count >= limits.transactions_per_month) {
      throw new ForbiddenException(
        `Free plan limit reached: ${limits.transactions_per_month} expense entries per month. Upgrade to continue adding entries.`,
      );
    }
  }

  async enforceStaffLimit(familyId: string) {
    const plan = await this.getActivePlan(familyId);
    const limits = this.getLimits(plan);
    if (limits.max_staff === Infinity) return;

    const count = await this.staffRepo.count({ where: { family_id: familyId, status: 'active' } });
    if (count >= limits.max_staff) {
      throw new ForbiddenException(
        `Free plan limit reached: ${limits.max_staff} staff member. Upgrade to add more staff.`,
      );
    }
  }

  async enforceCarLimit(familyId: string) {
    const plan = await this.getActivePlan(familyId);
    const limits = this.getLimits(plan);
    if (limits.max_cars === Infinity) return;

    const count = await this.carRepo.count({ where: { family_id: familyId } });
    if (count >= limits.max_cars) {
      throw new ForbiddenException(
        `Free plan limit reached: ${limits.max_cars} car. Upgrade to add more cars.`,
      );
    }
  }

  async enforceCanISpendLimit(familyId: string) {
    const plan = await this.getActivePlan(familyId);
    const limits = this.getLimits(plan);
    if (limits.can_i_spend_per_month === Infinity) return;

    // Count Can I Spend calls this month via AI alerts (type=cashflow) as a proxy
    // In production, you'd have a dedicated usage_log table
    // For MVP: allow freely — just warn via plan info
  }

  async canUseFeature(familyId: string, feature: keyof typeof PLAN_LIMITS['free']): Promise<boolean> {
    const plan = await this.getActivePlan(familyId);
    const limits = this.getLimits(plan);
    const val = limits[feature];
    if (typeof val === 'boolean') return val;
    return true;
  }

  async getPlanInfo(familyId: string) {
    const plan = await this.getActivePlan(familyId);
    const limits = this.getLimits(plan);
    return { plan, limits };
  }
}
