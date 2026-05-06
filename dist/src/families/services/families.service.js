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
exports.FamiliesService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const family_entity_1 = require("../entities/family.entity");
const family_member_entity_1 = require("../entities/family-member.entity");
let FamiliesService = class FamiliesService {
    familiesRepository;
    membersRepository;
    constructor(familiesRepository, membersRepository) {
        this.familiesRepository = familiesRepository;
        this.membersRepository = membersRepository;
    }
    async create(createFamilyDto, userId) {
        const family = this.familiesRepository.create({
            ...createFamilyDto,
            owner_user_id: userId,
        });
        const savedFamily = await this.familiesRepository.save(family);
        const member = this.membersRepository.create({
            family_id: savedFamily.id,
            user_id: userId,
            role: 'owner',
            status: 'active',
        });
        await this.membersRepository.save(member);
        return savedFamily;
    }
    async findByUser(userId) {
        const members = await this.membersRepository.find({ where: { user_id: userId } });
        const familyIds = members.map(m => m.family_id);
        if (familyIds.length === 0)
            return [];
        return this.familiesRepository.createQueryBuilder('family')
            .where('family.id IN (:...familyIds)', { familyIds })
            .andWhere('family.deleted_at IS NULL')
            .getMany();
    }
    async findById(id, userId) {
        const families = await this.findByUser(userId);
        const family = families.find(f => f.id === id);
        if (!family)
            throw new common_1.NotFoundException('Family not found or unauthorized');
        return family;
    }
    async update(id, updateDto, userId) {
        const family = await this.familiesRepository.findOne({ where: { id } });
        if (!family)
            throw new common_1.NotFoundException('Family not found');
        if (family.owner_user_id !== userId)
            throw new common_1.ForbiddenException('Only owner can update family');
        Object.assign(family, updateDto);
        return this.familiesRepository.save(family);
    }
    async getMembers(familyId, userId) {
        await this.findById(familyId, userId);
        return this.membersRepository.find({ where: { family_id: familyId } });
    }
    async addMember(familyId, memberUserId, role, userId) {
        const family = await this.familiesRepository.findOne({ where: { id: familyId } });
        if (!family)
            throw new common_1.NotFoundException('Family not found');
        if (family.owner_user_id !== userId)
            throw new common_1.ForbiddenException('Only owner can add members');
        const existing = await this.membersRepository.findOne({
            where: { family_id: familyId, user_id: memberUserId },
        });
        if (existing) {
            existing.role = role;
            existing.status = 'active';
            return this.membersRepository.save(existing);
        }
        const member = this.membersRepository.create({
            family_id: familyId,
            user_id: memberUserId,
            role: role || 'member',
            status: 'active',
        });
        return this.membersRepository.save(member);
    }
    async removeMember(familyId, memberUserId, userId) {
        const family = await this.familiesRepository.findOne({ where: { id: familyId } });
        if (!family)
            throw new common_1.NotFoundException('Family not found');
        if (family.owner_user_id !== userId)
            throw new common_1.ForbiddenException('Only owner can remove members');
        if (memberUserId === userId)
            throw new common_1.ForbiddenException('Owner cannot remove themselves');
        const member = await this.membersRepository.findOne({
            where: { family_id: familyId, user_id: memberUserId },
        });
        if (!member)
            throw new common_1.NotFoundException('Member not found');
        await this.membersRepository.remove(member);
        return { success: true };
    }
};
exports.FamiliesService = FamiliesService;
exports.FamiliesService = FamiliesService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(family_entity_1.Family)),
    __param(1, (0, typeorm_1.InjectRepository)(family_member_entity_1.FamilyMember)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository])
], FamiliesService);
//# sourceMappingURL=families.service.js.map