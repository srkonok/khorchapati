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
exports.RolesGuard = void 0;
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const roles_decorator_1 = require("../decorators/roles.decorator");
const family_member_entity_1 = require("../../families/entities/family-member.entity");
let RolesGuard = class RolesGuard {
    reflector;
    familyMemberRepository;
    constructor(reflector, familyMemberRepository) {
        this.reflector = reflector;
        this.familyMemberRepository = familyMemberRepository;
    }
    async canActivate(context) {
        const requiredRoles = this.reflector.getAllAndOverride(roles_decorator_1.ROLES_KEY, [
            context.getHandler(),
            context.getClass(),
        ]);
        if (!requiredRoles) {
            return true;
        }
        const request = context.switchToHttp().getRequest();
        const user = request.user;
        if (!user) {
            throw new common_1.ForbiddenException('User not authenticated');
        }
        const familyId = request.params.familyId || request.body.family_id || request.query.familyId;
        if (!familyId) {
            throw new common_1.ForbiddenException('Family ID is required for role-based access');
        }
        const membership = await this.familyMemberRepository.findOne({
            where: {
                family_id: familyId,
                user_id: user.id,
                status: 'active',
            },
        });
        if (!membership) {
            throw new common_1.ForbiddenException('You are not a member of this family');
        }
        const hasRole = requiredRoles.includes(membership.role);
        if (!hasRole) {
            throw new common_1.ForbiddenException(`Required roles: ${requiredRoles.join(', ')}. Your role: ${membership.role}`);
        }
        return true;
    }
};
exports.RolesGuard = RolesGuard;
exports.RolesGuard = RolesGuard = __decorate([
    (0, common_1.Injectable)(),
    __param(1, (0, typeorm_1.InjectRepository)(family_member_entity_1.FamilyMember)),
    __metadata("design:paramtypes", [core_1.Reflector,
        typeorm_2.Repository])
], RolesGuard);
//# sourceMappingURL=roles.guard.js.map