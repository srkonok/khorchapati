import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Family } from '../../families/entities/family.entity';
import { Subscription } from '../../subscriptions/entities/subscription.entity';
import { StorageUsage } from '../../storage/storage-usage.entity';
import { Transaction } from '../../transactions/entities/transaction.entity';
import { AiAlert } from '../../ai/entities/ai-alert.entity';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Family)
    private familyRepository: Repository<Family>,
    @InjectRepository(Subscription)
    private subscriptionRepository: Repository<Subscription>,
    @InjectRepository(StorageUsage)
    private storageRepository: Repository<StorageUsage>,
    @InjectRepository(Transaction)
    private transactionRepository: Repository<Transaction>,
    @InjectRepository(AiAlert)
    private aiAlertRepository: Repository<AiAlert>,
  ) {}

  async getDashboard() {
    const [totalUsers, totalFamilies, totalTransactions, activeSubscriptions] = await Promise.all([
      this.userRepository.count(),
      this.familyRepository.count(),
      this.transactionRepository.count(),
      this.subscriptionRepository.count({ where: { status: 'active' } }),
    ]);

    const storageStats = await this.storageRepository
      .createQueryBuilder('s')
      .select('SUM(s.used_bytes)', 'total_used')
      .getRawOne();

    const recentAlerts = await this.aiAlertRepository.find({
      order: { created_at: 'DESC' },
      take: 10,
    });

    return {
      stats: {
        total_users: totalUsers,
        total_families: totalFamilies,
        total_transactions: totalTransactions,
        active_subscriptions: activeSubscriptions,
        total_storage_used_bytes: Number(storageStats?.total_used || 0),
        total_storage_used_mb: +(Number(storageStats?.total_used || 0) / (1024 * 1024)).toFixed(2),
      },
      recent_alerts: recentAlerts,
    };
  }

  async listUsers(limit = 50, offset = 0) {
    const [users, total] = await this.userRepository.findAndCount({
      order: { created_at: 'DESC' },
      take: limit,
      skip: offset,
    });
    return { users, total, limit, offset };
  }

  async listFamilies(limit = 50, offset = 0) {
    const families = await this.familyRepository
      .createQueryBuilder('family')
      .leftJoinAndSelect('family', 'owner', 'owner.id = family.owner_user_id')
      .orderBy('family.created_at', 'DESC')
      .take(limit)
      .skip(offset)
      .getMany();

    const total = await this.familyRepository.count();
    return { families, total, limit, offset };
  }

  async listSubscriptions(limit = 50, offset = 0) {
    const [subscriptions, total] = await this.subscriptionRepository.findAndCount({
      order: { created_at: 'DESC' },
      take: limit,
      skip: offset,
    });
    return { subscriptions, total, limit, offset };
  }

  async listStorageUsage(limit = 50, offset = 0) {
    const [usage, total] = await this.storageRepository.findAndCount({
      order: { updated_at: 'DESC' },
      take: limit,
      skip: offset,
    });
    return {
      usage: usage.map(u => ({
        ...u,
        used_mb: +(Number(u.used_bytes) / (1024 * 1024)).toFixed(2),
        limit_mb: +(Number(u.paid_limit_bytes || u.free_limit_bytes) / (1024 * 1024)).toFixed(2),
        percent_used: Math.round(
          (Number(u.used_bytes) / Number(u.paid_limit_bytes || u.free_limit_bytes)) * 100,
        ),
      })),
      total,
      limit,
      offset,
    };
  }

  async listAiAlerts(limit = 100, offset = 0) {
    const [alerts, total] = await this.aiAlertRepository.findAndCount({
      order: { created_at: 'DESC' },
      take: limit,
      skip: offset,
    });
    return { alerts, total, limit, offset };
  }

  async getFamilyDetail(familyId: string) {
    const family = await this.familyRepository.findOne({ where: { id: familyId } });
    if (!family) throw new Error('Family not found');

    const [subscription, storageUsage, transactionCount] = await Promise.all([
      this.subscriptionRepository.findOne({ where: { family_id: familyId, status: 'active' } }),
      this.storageRepository.findOne({ where: { family_id: familyId } }),
      this.transactionRepository.count({ where: { family_id: familyId } }),
    ]);

    return { family, subscription, storageUsage, transaction_count: transactionCount };
  }

  async getUserDetail(userId: string) {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) throw new Error('User not found');

    const families = await this.familyRepository
      .createQueryBuilder('family')
      .where('family.owner_user_id = :userId', { userId })
      .getMany();

    return { user, families };
  }
}
