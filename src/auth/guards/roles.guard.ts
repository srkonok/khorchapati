import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { FamilyRole } from '../enums/role.enum';
import { ROLES_KEY } from '../decorators/roles.decorator';
import { FamilyMember } from '../../families/entities/family-member.entity';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    @InjectRepository(FamilyMember)
    private familyMemberRepository: Repository<FamilyMember>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredRoles = this.reflector.getAllAndOverride<FamilyRole[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredRoles) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;
    
    if (!user) {
      throw new ForbiddenException('User not authenticated');
    }

    // Try to find family_id in params, body, or query
    const familyId = request.params.familyId || request.body.family_id || request.query.familyId;

    if (!familyId) {
      // If we need roles but no family_id is provided, we can't verify.
      // For global roles (if any), handle differently. For Khorchapati, roles are family-specific.
      throw new ForbiddenException('Family ID is required for role-based access');
    }

    const membership = await this.familyMemberRepository.findOne({
      where: {
        family_id: familyId,
        user_id: user.id,
        status: 'active',
      },
    });

    if (!membership) {
      throw new ForbiddenException('You are not a member of this family');
    }

    const hasRole = requiredRoles.includes(membership.role as FamilyRole);
    
    if (!hasRole) {
      throw new ForbiddenException(`Required roles: ${requiredRoles.join(', ')}. Your role: ${membership.role}`);
    }

    return true;
  }
}
