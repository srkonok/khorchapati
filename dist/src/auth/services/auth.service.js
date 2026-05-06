"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const config_1 = require("@nestjs/config");
const argon2 = __importStar(require("argon2"));
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const users_service_1 = require("../../users/services/users.service");
const families_service_1 = require("../../families/services/families.service");
const otp_store_service_1 = require("./otp.store.service");
const refresh_token_entity_1 = require("../entities/refresh-token.entity");
let AuthService = class AuthService {
    usersService;
    familiesService;
    jwtService;
    configService;
    otpStore;
    refreshTokenRepository;
    constructor(usersService, familiesService, jwtService, configService, otpStore, refreshTokenRepository) {
        this.usersService = usersService;
        this.familiesService = familiesService;
        this.jwtService = jwtService;
        this.configService = configService;
        this.otpStore = otpStore;
        this.refreshTokenRepository = refreshTokenRepository;
    }
    async register(mobile, email, name, password) {
        const identifier = this.resolveIdentifier(mobile, email);
        this.assertRateLimit(identifier);
        if (mobile) {
            const existing = await this.usersService.findByMobile(mobile);
            if (existing) {
                throw new common_1.ConflictException('This mobile number is already registered. Please login instead.');
            }
        }
        if (email) {
            const existing = await this.usersService.findByEmail(email);
            if (existing) {
                throw new common_1.ConflictException('This email address is already registered. Please login instead.');
            }
        }
        const password_hash = await argon2.hash(password);
        const input = {
            mobile: mobile ?? null,
            email: email ?? null,
            name: name ?? null,
            password_hash,
        };
        await this.usersService.create(input);
        const otp = this.generateOtp();
        this.otpStore.set(identifier, otp, { mobile, email, name });
        this.otpStore.recordRequest(identifier);
        this.logOtp(identifier, otp);
        const via = mobile ? 'mobile number' : 'email address';
        return {
            message: `Account created. An OTP has been sent to your ${via}. Please verify to activate your account.`,
        };
    }
    async login(mobile, email, password) {
        const identifier = this.resolveIdentifier(mobile, email);
        const user = await this.usersService.findByIdentifier(identifier);
        if (!user) {
            throw new common_1.NotFoundException('No account found with this mobile number or email. Please register first.');
        }
        if (!user.password_hash) {
            throw new common_1.UnauthorizedException('This account uses OTP login. Please use the send-otp endpoint.');
        }
        const valid = await argon2.verify(user.password_hash, password);
        if (!valid) {
            throw new common_1.UnauthorizedException('Incorrect password. Please try again.');
        }
        if (mobile && !user.mobile_verified) {
            throw new common_1.ForbiddenException('Your mobile number is not verified. Please verify with the OTP sent to your mobile.');
        }
        if (email && !user.email_verified) {
            throw new common_1.ForbiddenException('Your email address is not verified. Please verify with the OTP sent to your email.');
        }
        const tokens = await this.generateTokens(user);
        const families = await this.familiesService.findByUser(user.id);
        return {
            ...tokens,
            user: this.serializeUser(user),
            has_family: families.length > 0,
            family_id: families.length > 0 ? families[0].id : null,
        };
    }
    async sendOtp(mobile, email) {
        const identifier = this.resolveIdentifier(mobile, email);
        this.assertRateLimit(identifier);
        const otp = this.generateOtp();
        this.otpStore.set(identifier, otp, { mobile, email });
        this.otpStore.recordRequest(identifier);
        this.logOtp(identifier, otp);
        const via = mobile ? 'mobile number' : 'email address';
        return { message: `OTP sent to your ${via}.` };
    }
    async verifyOtp(identifier, otp) {
        const meta = this.otpStore.getMeta(identifier);
        const result = this.otpStore.verify(identifier, otp);
        if (result === 'expired') {
            throw new common_1.UnauthorizedException('OTP has expired. Please request a new one.');
        }
        if (result === 'too_many_attempts') {
            throw new common_1.UnauthorizedException('Too many incorrect attempts. Please request a new OTP.');
        }
        if (result === 'invalid') {
            throw new common_1.UnauthorizedException('Invalid OTP. Please check and try again.');
        }
        const isMobile = /^01[3-9]\d{8}$/.test(identifier);
        let user = await this.usersService.findByIdentifier(identifier);
        if (!user) {
            const createInput = {
                mobile: meta.mobile ?? null,
                email: meta.email ?? null,
                name: meta.name ?? null,
                mobile_verified: isMobile,
                email_verified: !isMobile,
            };
            user = await this.usersService.create(createInput);
        }
        else {
            const updateData = isMobile
                ? { mobile_verified: true }
                : { email_verified: true };
            await this.usersService.update(user.id, updateData);
            user = (await this.usersService.findById(user.id));
        }
        const tokens = await this.generateTokens(user);
        const families = await this.familiesService.findByUser(user.id);
        return {
            ...tokens,
            user: this.serializeUser(user),
            has_family: families.length > 0,
            family_id: families.length > 0 ? families[0].id : null,
        };
    }
    async refreshToken(token) {
        let payload;
        try {
            payload = this.jwtService.verify(token, {
                secret: this.configService.get('JWT_REFRESH_SECRET', 'khorchapati_refresh_secret_mvp'),
            });
        }
        catch {
            throw new common_1.UnauthorizedException('Refresh token has expired. Please log in again.');
        }
        if (payload?.type !== 'refresh') {
            throw new common_1.UnauthorizedException('Invalid token type.');
        }
        const storedToken = await this.refreshTokenRepository.findOne({
            where: { token },
        });
        if (!storedToken || storedToken.is_revoked) {
            if (storedToken) {
                await this.refreshTokenRepository.update({ user_id: storedToken.user_id }, { is_revoked: true });
            }
            throw new common_1.UnauthorizedException('Security alert: Token reuse detected or invalid token.');
        }
        const user = await this.usersService.findById(payload.sub);
        if (!user) {
            throw new common_1.UnauthorizedException('User account not found.');
        }
        storedToken.is_revoked = true;
        await this.refreshTokenRepository.save(storedToken);
        return await this.generateTokens(user);
    }
    async logout(refreshToken) {
        await this.refreshTokenRepository.delete({ token: refreshToken });
    }
    async getMe(userId) {
        const user = await this.usersService.findById(userId);
        if (!user) {
            throw new common_1.UnauthorizedException('User account not found.');
        }
        const families = await this.familiesService.findByUser(userId);
        return {
            id: user.id,
            name: user.name,
            mobile: user.mobile,
            mobile_verified: user.mobile_verified,
            email: user.email,
            email_verified: user.email_verified,
            language: user.language,
            pin_enabled: user.pin_enabled,
            created_at: user.created_at,
            updated_at: user.updated_at,
            has_family: families.length > 0,
            families: families.map((f) => ({
                id: f.id,
                name: f.name,
                currency: f.currency,
                city: f.city,
            })),
        };
    }
    async updateProfile(userId, data) {
        return this.usersService.update(userId, data);
    }
    resolveIdentifier(mobile, email) {
        if (!mobile && !email) {
            throw new common_1.BadRequestException('Provide a mobile number or email address.');
        }
        return (mobile ?? email);
    }
    assertRateLimit(identifier) {
        if (!this.otpStore.canRequest(identifier)) {
            throw new common_1.HttpException('Too many OTP requests. Please wait 10 minutes before trying again.', common_1.HttpStatus.TOO_MANY_REQUESTS);
        }
    }
    generateOtp() {
        if (this.configService.get('NODE_ENV') !== 'production') {
            return '123456';
        }
        return Math.floor(100000 + Math.random() * 900000).toString();
    }
    logOtp(identifier, otp) {
        if (this.configService.get('NODE_ENV') !== 'production') {
            console.log(`[DEV] OTP for ${identifier}: ${otp}`);
        }
    }
    serializeUser(user) {
        return {
            id: user.id,
            name: user.name,
            mobile: user.mobile,
            mobile_verified: user.mobile_verified,
            email: user.email,
            email_verified: user.email_verified,
            language: user.language,
            pin_enabled: user.pin_enabled,
            created_at: user.created_at,
        };
    }
    async generateTokens(user) {
        const payload = { sub: user.id, mobile: user.mobile };
        const access_token = this.jwtService.sign(payload, {
            expiresIn: this.configService.get('JWT_EXPIRES_IN', '15m'),
        });
        const refresh_token = this.jwtService.sign({ ...payload, type: 'refresh' }, {
            secret: this.configService.get('JWT_REFRESH_SECRET', 'khorchapati_refresh_secret_mvp'),
            expiresIn: '30d',
        });
        const refreshTokenEntry = this.refreshTokenRepository.create({
            token: refresh_token,
            user_id: user.id,
            expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        });
        await this.refreshTokenRepository.save(refreshTokenEntry);
        return { access_token, refresh_token };
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __param(5, (0, typeorm_1.InjectRepository)(refresh_token_entity_1.RefreshToken)),
    __metadata("design:paramtypes", [users_service_1.UsersService,
        families_service_1.FamiliesService,
        jwt_1.JwtService,
        config_1.ConfigService,
        otp_store_service_1.OtpStoreService,
        typeorm_2.Repository])
], AuthService);
//# sourceMappingURL=auth.service.js.map