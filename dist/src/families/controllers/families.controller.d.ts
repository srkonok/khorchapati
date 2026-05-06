import { FamiliesService } from '../services/families.service';
import { CreateFamilyDto } from '../dto/family.dto';
export declare class FamiliesController {
    private familiesService;
    constructor(familiesService: FamiliesService);
    create(body: CreateFamilyDto, req: any): Promise<any>;
    findAll(req: any): Promise<import("../entities/family.entity").Family[]>;
    findOne(id: string, req: any): Promise<import("../entities/family.entity").Family>;
    update(id: string, body: any, req: any): Promise<import("../entities/family.entity").Family>;
    getMembers(id: string, req: any): Promise<import("../entities/family-member.entity").FamilyMember[]>;
    addMember(id: string, memberUserId: string, role: string, req: any): Promise<import("../entities/family-member.entity").FamilyMember>;
    removeMember(id: string, memberId: string, req: any): Promise<{
        success: boolean;
    }>;
}
