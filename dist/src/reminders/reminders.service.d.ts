import { Repository } from 'typeorm';
import { Reminder } from './reminder.entity';
export declare class RemindersService {
    private reminderRepository;
    constructor(reminderRepository: Repository<Reminder>);
    create(data: Partial<Reminder>): Promise<Reminder>;
    findByFamily(familyId: string): Promise<Reminder[]>;
    findUpcoming(familyId: string, days?: number): Promise<Reminder[]>;
    update(id: string, familyId: string, data: Partial<Reminder>): Promise<Reminder>;
    dismiss(id: string, familyId: string): Promise<Reminder>;
    delete(id: string, familyId: string): Promise<{
        success: boolean;
    }>;
}
