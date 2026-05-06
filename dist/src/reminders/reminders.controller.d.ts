import { RemindersService } from './reminders.service';
export declare class RemindersController {
    private remindersService;
    constructor(remindersService: RemindersService);
    create(body: any): Promise<import("./reminder.entity").Reminder>;
    findByFamily(familyId: string): Promise<import("./reminder.entity").Reminder[]>;
    findUpcoming(familyId: string, days?: number): Promise<import("./reminder.entity").Reminder[]>;
    update(id: string, body: any, req: any): Promise<import("./reminder.entity").Reminder>;
    dismiss(id: string, familyId: string): Promise<import("./reminder.entity").Reminder>;
    delete(id: string, familyId: string): Promise<{
        success: boolean;
    }>;
}
