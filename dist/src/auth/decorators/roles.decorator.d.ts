import { FamilyRole } from '../enums/role.enum';
export declare const ROLES_KEY = "roles";
export declare const Roles: (...roles: FamilyRole[]) => import("@nestjs/common").CustomDecorator<string>;
