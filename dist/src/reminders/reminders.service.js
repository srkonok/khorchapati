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
exports.RemindersService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const reminder_entity_1 = require("./reminder.entity");
let RemindersService = class RemindersService {
    reminderRepository;
    constructor(reminderRepository) {
        this.reminderRepository = reminderRepository;
    }
    async create(data) {
        const reminder = this.reminderRepository.create(data);
        return this.reminderRepository.save(reminder);
    }
    async findByFamily(familyId) {
        return this.reminderRepository.find({
            where: { family_id: familyId },
            order: { reminder_date: 'ASC' },
        });
    }
    async findUpcoming(familyId, days = 7) {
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
    async update(id, familyId, data) {
        const reminder = await this.reminderRepository.findOne({
            where: { id, family_id: familyId },
        });
        if (!reminder)
            throw new Error('Reminder not found');
        Object.assign(reminder, data);
        return this.reminderRepository.save(reminder);
    }
    async dismiss(id, familyId) {
        return this.update(id, familyId, { status: 'dismissed' });
    }
    async delete(id, familyId) {
        const reminder = await this.reminderRepository.findOne({
            where: { id, family_id: familyId },
        });
        if (!reminder)
            throw new Error('Reminder not found');
        await this.reminderRepository.remove(reminder);
        return { success: true };
    }
};
exports.RemindersService = RemindersService;
exports.RemindersService = RemindersService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(reminder_entity_1.Reminder)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], RemindersService);
//# sourceMappingURL=reminders.service.js.map