"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const notification_entity_1 = require("./notification.entity");
let NotificationsService = class NotificationsService {
    notificationRepository;
    constructor(notificationRepository) {
        this.notificationRepository = notificationRepository;
    }
    async findByUser(familyId, userId) {
        return this.notificationRepository.find({
            where: { family_id: familyId, user_id: userId },
            order: { created_at: 'DESC' },
            take: 50,
        });
    }
    async markAsRead(id, userId) {
        const notification = await this.notificationRepository.findOne({
            where: { id, user_id: userId },
        });
        if (!notification)
            throw new Error('Notification not found');
        notification.status = 'read';
        return this.notificationRepository.save(notification);
    }
    async markAllAsRead(familyId, userId) {
        await this.notificationRepository
            .createQueryBuilder()
            .update(notification_entity_1.Notification)
            .set({ status: 'read' })
            .where('family_id = :familyId AND user_id = :userId AND status = :status', {
            familyId,
            userId,
            status: 'unread',
        })
            .execute();
        return { success: true };
    }
    async create(data) {
        const notification = this.notificationRepository.create(data);
        return this.notificationRepository.save(notification);
    }
    async getUnreadCount(familyId, userId) {
        const count = await this.notificationRepository.count({
            where: { family_id: familyId, user_id: userId, status: 'unread' },
        });
        return { count };
    }
    async deleteNotification(id, userId) {
        const notification = await this.notificationRepository.findOne({
            where: { id, user_id: userId },
        });
        if (!notification)
            throw new Error('Notification not found');
        await this.notificationRepository.remove(notification);
        return { success: true };
    }
};
exports.NotificationsService = NotificationsService;
exports.NotificationsService = NotificationsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(notification_entity_1.Notification)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], NotificationsService);
//# sourceMappingURL=notifications.service.js.map