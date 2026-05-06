import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, MoreThanOrEqual } from 'typeorm';
import { Reminder } from './reminder.entity';

@Injectable()
export class RemindersService {
  constructor(
    @InjectRepository(Reminder)
    private reminderRepository: Repository<Reminder>,
  ) {}

  async create(data: Partial<Reminder>) {
    const reminder = this.reminderRepository.create(data);
    return this.reminderRepository.save(reminder);
  }

  async findByFamily(familyId: string) {
    return this.reminderRepository.find({
      where: { family_id: familyId },
      order: { reminder_date: 'ASC' },
    });
  }

  async findUpcoming(familyId: string, days = 7) {
    const now = new Date();
    const future = new Date();
    future.setDate(future.getDate() + days);

    return this.reminderRepository
      .createQueryBuilder('reminder')
      .where('reminder.family_id = :familyId', { familyId })
      .andWhere('reminder.reminder_date >= :now', { now })
      .andWhere('reminder.reminder_date <= :future', { future })
      .andWhere('reminder.status = :status', { status: 'pending' })
      .orderBy('reminder.reminder_date', 'ASC')
      .getMany();
  }

  async update(id: string, familyId: string, data: Partial<Reminder>) {
    const reminder = await this.reminderRepository.findOne({
      where: { id, family_id: familyId },
    });
    if (!reminder) throw new Error('Reminder not found');
    Object.assign(reminder, data);
    return this.reminderRepository.save(reminder);
  }

  async dismiss(id: string, familyId: string) {
    return this.update(id, familyId, { status: 'dismissed' });
  }

  async delete(id: string, familyId: string) {
    const reminder = await this.reminderRepository.findOne({
      where: { id, family_id: familyId },
    });
    if (!reminder) throw new Error('Reminder not found');
    await this.reminderRepository.remove(reminder);
    return { success: true };
  }
}
