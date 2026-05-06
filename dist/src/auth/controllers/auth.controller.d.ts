import { Response } from 'express';
import { AuthService } from '../services/auth.service';
import { CurrentUserPayload } from '../decorators/current-user.decorator';
import { LoginDto, RegisterDto, SendOtpDto, UpdateProfileDto, VerifyOtpDto } from '../dto';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    register(dto: RegisterDto): Promise<{
        message: string;
    }>;
    login(dto: LoginDto, response: Response): Promise<{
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
        access_token: string;
    }>;
    sendOtp(dto: SendOtpDto): Promise<{
        message: string;
    }>;
    verifyOtp(dto: VerifyOtpDto, response: Response): Promise<{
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
        access_token: string;
    }>;
    refresh(req: any, response: Response): Promise<{
        access_token: string;
    }>;
    logout(req: any, response: Response): Promise<{
        message: string;
    }>;
    getMe(user: CurrentUserPayload): Promise<{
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
    updateProfile(user: CurrentUserPayload, dto: UpdateProfileDto): Promise<import("../../users/entities/user.entity").User | null>;
}
