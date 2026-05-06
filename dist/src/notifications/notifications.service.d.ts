import { Repository } from 'typeorm';
import { Notification } from './notification.entity';
export declare class NotificationsService {
    private notificationRepository;
    constructor(notificationRepository: Repository<Notification>);
    findByUser(familyId: string, userId: string): Promise<Notification[]>;
    markAsRead(id: string, userId: string): Promise<Notification>;
    markAllAsRead(familyId: string, userId: string): Promise<{
        success: boolean;
    }>;
    create(data: {
        family_id: string;
        user_id: string;
        title: string;
        body: string;
        type?: string;
    }): Promise<Notification>;
    getUnreadCount(familyId: string, userId: string): Promise<{
        count: number;
    }>;
    deleteNotification(id: string, userId: string): Promise<{
        success: boolean;
    }>;
}
