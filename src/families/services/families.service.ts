import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Family } from '../entities/family.entity';
import { FamilyMember } from '../entities/family-member.entity';

@Injectable()
export class FamiliesService {
  constructor(
    @InjectRepository(Family)
    private familiesRepository: Repository<Family>,
    @InjectRepository(FamilyMember)
    private membersRepository: Repository<FamilyMember>,
  ) {}

  async create(createFamilyDto: any, userId: string) {
    const family = this.familiesRepository.create({
      ...createFamilyDto,
      owner_user_id: userId,
    } as any);
    const savedFamily: any = await this.familiesRepository.save(family);

    const member = this.membersRepository.create({
      family_id: savedFamily.id,
      user_id: userId,
      role: 'owner',
      status: 'active',
    });
    await this.membersRepository.save(member);

    return savedFamily;
  }

  async findByUser(userId: string) {
    const members = await this.membersRepository.find({ where: { user_id: userId } });
    const familyIds = members.map(m => m.family_id);
    if (familyIds.length === 0) return [];

    return this.familiesRepository.createQueryBuilder('family')
      .where('family.id IN (:...familyIds)', { familyIds })
      .andWhere('family.deleted_at IS NULL')
      .getMany();
  }

  async findById(id: string, userId: string) {
    const families = await this.findByUser(userId);
    const family = families.find(f => f.id === id);
    if (!family) throw new NotFoundException('Family not found or unauthorized');
    return family;
  }

  async update(id: string, updateDto: any, userId: string) {
    const family = await this.familiesRepository.findOne({ where: { id } });
    if (!family) throw new NotFoundException('Family not found');
    if ((family as any).owner_user_id !== userId) throw new ForbiddenException('Only owner can update family');
    Object.assign(family, updateDto);
    return this.familiesRepository.save(family);
  }

  async getMembers(familyId: string, userId: string) {
    await this.findById(familyId, userId);
    return this.membersRepository.find({ where: { family_id: familyId } });
  }

  async addMember(familyId: string, memberUserId: string, role: string, userId: string) {
    const family = await this.familiesRepository.findOne({ where: { id: familyId } });
    if (!family) throw new NotFoundException('Family not found');
    if ((family as any).owner_user_id !== userId) throw new ForbiddenException('Only owner can add members');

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

  async removeMember(familyId: string, memberUserId: string, userId: string) {
    const family = await this.familiesRepository.findOne({ where: { id: familyId } });
    if (!family) throw new NotFoundException('Family not found');
    if ((family as any).owner_user_id !== userId) throw new ForbiddenException('Only owner can remove members');
    if (memberUserId === userId) throw new ForbiddenException('Owner cannot remove themselves');

    const member = await this.membersRepository.findOne({
      where: { family_id: familyId, user_id: memberUserId },
    });
    if (!member) throw new NotFoundException('Member not found');
    await this.membersRepository.remove(member);
    return { success: true };
  }
}
