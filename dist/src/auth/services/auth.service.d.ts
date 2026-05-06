import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { Repository } from 'typeorm';
import { UsersService } from '../../users/services/users.service';
import { FamiliesService } from '../../families/services/families.service';
import { OtpStoreService } from './otp.store.service';
import { User } from '../../users/entities/user.entity';
import { RefreshToken } from '../entities/refresh-token.entity';
export interface TokenPair {
    access_token: string;
    refresh_token: string;
}
export interface AuthResponse extends TokenPair {
    user: {
        id: string;
        name: string | null;
        mobile: string | null;
        mobile_verified: boolean;
        email: string | null;
        email_verified: boolean;
        language: string;
        pin_enabled: boolean;
        created_at: Date;
    };
    has_family: boolean;
    family_id: string | null;
}
export declare class AuthService {
    private readonly usersService;
    private readonly familiesService;
    private readonly jwtService;
    private readonly configService;
    private readonly otpStore;
    private readonly refreshTokenRepository;
    constructor(usersService: UsersService, familiesService: FamiliesService, jwtService: JwtService, configService: ConfigService, otpStore: OtpStoreService, refreshTokenRepository: Repository<RefreshToken>);
    register(mobile: string | undefined, email: string | undefined, name: string | undefined, password: string): Promise<{
        message: string;
    }>;
    login(mobile: string | undefined, email: string | undefined, password: string): Promise<AuthResponse>;
    sendOtp(mobile: string | undefined, email: string | undefined): Promise<{
        message: string;
    }>;
    verifyOtp(identifier: string, otp: string): Promise<AuthResponse>;
    refreshToken(token: string): Promise<TokenPair>;
    logout(refreshToken: string): Promise<void>;
    getMe(userId: string): Promise<{
        id: string;
        name: string | null;
        mobile: string | null;
        mobile_verified: boolean;
        email: string | null;
        email_verified: boolean;
        language: string;
        pin_enabled: boolean;
        created_at: Date;
        updated_at: Date;
        has_family: boolean;
        families: {
            id: string;
            name: string;
            currency: string;
            city: string;
        }[];
    }>;
    updateProfile(userId: string, data: Partial<Pick<User, 'name' | 'email' | 'mobile' | 'language' | 'pin_enabled'>>): Promise<User | null>;
    private resolveIdentifier;
    private assertRateLimit;
    private generateOtp;
    private logOtp;
    private serializeUser;
    private generateTokens;
}
