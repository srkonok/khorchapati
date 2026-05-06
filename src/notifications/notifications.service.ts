import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Notification } from './notification.entity';

@Injectable()
export class NotificationsService {
  constructor(
    @InjectRepository(Notification)
    private notificationRepository: Repository<Notification>,
  ) {}

  async findByUser(familyId: string, userId: string) {
    return this.notificationRepository.find({
      where: { family_id: familyId, user_id: userId },
      order: { created_at: 'DESC' },
      take: 50,
    });
  }

  async markAsRead(id: string, userId: string) {
    const notification = await this.notificationRepository.findOne({
      where: { id, user_id: userId },
    });
    if (!notification) throw new Error('Notification not found');
    notification.status = 'read';
    return this.notificationRepository.save(notification);
  }

  async markAllAsRead(familyId: string, userId: string) {
    await this.notificationRepository
      .createQueryBuilder()
      .update(Notification)
      .set({ status: 'read' })
      .where('family_id = :familyId AND user_id = :userId AND status = :status', {
        familyId,
        userId,
        status: 'unread',
      })
      .execute();
    return { success: true };
  }

  async create(data: {
    family_id: string;
    user_id: string;
    title: string;
    body: string;
    type?: string;
  }) {
    const notification = this.notificationRepository.create(data);
    return this.notificationRepository.save(notification);
  }

  async getUnreadCount(familyId: string, userId: string) {
    const count = await this.notificationRepository.count({
      where: { family_id: familyId, user_id: userId, status: 'unread' },
    });
    return { count };
  }

  async deleteNotification(id: string, userId: string) {
    const notification = await this.notificationRepository.findOne({
      where: { id, user_id: userId },
    });
    if (!notification) throw new Error('Notification not found');
    await this.notificationRepository.remove(notification);
    return { success: true };
  }
}
