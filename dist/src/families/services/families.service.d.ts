import { Repository } from 'typeorm';
import { Family } from '../entities/family.entity';
import { FamilyMember } from '../entities/family-member.entity';
export declare class FamiliesService {
    private familiesRepository;
    private membersRepository;
    constructor(familiesRepository: Repository<Family>, membersRepository: Repository<FamilyMember>);
    create(createFamilyDto: any, userId: string): Promise<any>;
    findByUser(userId: string): Promise<Family[]>;
    findById(id: string, userId: string): Promise<Family>;
    update(id: string, updateDto: any, userId: string): Promise<Family>;
    getMembers(familyId: string, userId: string): Promise<FamilyMember[]>;
    addMember(familyId: string, memberUserId: string, role: string, userId: string): Promise<FamilyMember>;
    removeMember(familyId: string, memberUserId: string, userId: string): Promise<{
        success: boolean;
    }>;
}
