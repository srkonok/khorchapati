import { Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Subscription } from '../entities/subscription.entity';
import { FamiliesService } from '../../families/services/families.service';
import { PLAN_LIMITS } from '../constants';

@Injectable()
export class SubscriptionsService {
  constructor(
    @InjectRepository(Subscription)
    private subscriptionsRepository: Repository<Subscription>,
    private familiesService: FamiliesService,
  ) {}

  private async verifyAccess(familyId: string, userId: string) {
    const families = await this.familiesService.findByUser(userId);
    if (!families.some(f => f.id === familyId)) {
      throw new UnauthorizedException('Unauthorized family access');
    }
  }

  async findByFamily(familyId: string, userId: string) {
    await this.verifyAccess(familyId, userId);
    let sub = await this.subscriptionsRepository.findOne({ where: { family_id: familyId } });
    if (!sub) {
      // Auto-create free plan on first fetch
      sub = await this.createFreePlan(familyId);
    }
    const limits = PLAN_LIMITS[sub.plan as keyof typeof PLAN_LIMITS] || PLAN_LIMITS.free;
    return { ...sub, limits };
  }

  async getActivePlan(familyId: string): Promise<string> {
    const sub = await this.subscriptionsRepository.findOne({ where: { family_id: familyId, status: 'active' } });
    if (!sub) return 'free';
    // Check expiry
    if (sub.expires_at && new Date(sub.expires_at) < new Date()) {
      await this.subscriptionsRepository.update(sub.id, { status: 'expired' });
      return 'free';
    }
    return sub.plan;
  }

  async getLimits(familyId: string) {
    const plan = await this.getActivePlan(familyId);
    return PLAN_LIMITS[plan as keyof typeof PLAN_LIMITS] || PLAN_LIMITS.free;
  }

  private async createFreePlan(familyId: string) {
    const sub = this.subscriptionsRepository.create({
      family_id: familyId,
      plan: 'free',
      status: 'active',
      price_bdt: 0,
      started_at: new Date(),
    });
    return this.subscriptionsRepository.save(sub);
  }

  private async upgrade(familyId: string, plan: string, priceBdt: number, monthsDuration: number) {
    let sub = await this.subscriptionsRepository.findOne({ where: { family_id: familyId } });
    if (!sub) sub = this.subscriptionsRepository.create({ family_id: familyId });

    const expiresAt = new Date();
    expiresAt.setMonth(expiresAt.getMonth() + monthsDuration);

    sub.plan = plan;
    sub.status = 'active';
    sub.price_bdt = priceBdt;
    sub.started_at = new Date();
    sub.expires_at = expiresAt;

    return this.subscriptionsRepository.save(sub);
  }

  async upgradeToLaunchPack(familyId: string, userId: string) {
    await this.verifyAccess(familyId, userId);
    return this.upgrade(familyId, 'launch_pack', 99, 3);
  }

  async upgradeToMonthly(familyId: string, userId: string) {
    await this.verifyAccess(familyId, userId);
    return this.upgrade(familyId, 'family_basic', 99, 1);
  }

  async upgradeToYearly(familyId: string, userId: string) {
    await this.verifyAccess(familyId, userId);
    return this.upgrade(familyId, 'family_yearly', 999, 12);
  }

  async cancel(familyId: string, userId: string) {
    await this.verifyAccess(familyId, userId);
    const sub = await this.subscriptionsRepository.findOne({ where: { family_id: familyId } });
    if (!sub) throw new NotFoundException('Subscription not found');
    sub.status = 'cancelled';
    return this.subscriptionsRepository.save(sub);
  }
}
