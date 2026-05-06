import { NotificationsService } from './notifications.service';
export declare class NotificationsController {
    private notificationsService;
    constructor(notificationsService: NotificationsService);
    findByFamily(familyId: string, req: any): Promise<import("./notification.entity").Notification[]>;
    getUnreadCount(familyId: string, req: any): Promise<{
        count: number;
    }>;
    markAsRead(id: string, req: any): Promise<import("./notification.entity").Notification>;
    markAllAsRead(familyId: string, req: any): Promise<{
        success: boolean;
    }>;
    deleteNotification(id: string, req: any): Promise<{
        success: boolean;
    }>;
}
