import { CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Repository } from 'typeorm';
import { FamilyMember } from '../../families/entities/family-member.entity';
export declare class RolesGuard implements CanActivate {
    private reflector;
    private familyMemberRepository;
    constructor(reflector: Reflector, familyMemberRepository: Repository<FamilyMember>);
    canActivate(context: ExecutionContext): Promise<boolean>;
}
