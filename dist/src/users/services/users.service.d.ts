import { Repository } from 'typeorm';
import { User } from '../entities/user.entity';
export interface CreateUserInput {
    mobile?: string | null;
    email?: string | null;
    name?: string | null;
    password_hash?: string | null;
    mobile_verified?: boolean;
    email_verified?: boolean;
}
export declare class UsersService {
    private readonly usersRepository;
    constructor(usersRepository: Repository<User>);
    findById(id: string): Promise<User | null>;
    findByMobile(mobile: string): Promise<User | null>;
    findByEmail(email: string): Promise<User | null>;
    findByIdentifier(identifier: string): Promise<User | null>;
    create(input: CreateUserInput): Promise<User>;
    update(id: string, data: Partial<User>): Promise<User | null>;
}
