import { UsersService } from '../services/users.service';
import { CurrentUserPayload } from '../../auth/decorators/current-user.decorator';
import { UpdateProfileDto } from '../../auth/dto';
export declare class UsersController {
    private readonly usersService;
    constructor(usersService: UsersService);
    getProfile(user: CurrentUserPayload): Promise<import("../entities/user.entity").User | null>;
    updateProfile(user: CurrentUserPayload, dto: UpdateProfileDto): Promise<import("../entities/user.entity").User | null>;
}
