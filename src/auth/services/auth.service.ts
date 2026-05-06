import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  HttpException,
  HttpStatus,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as argon2 from 'argon2';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UsersService, CreateUserInput } from '../../users/services/users.service';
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

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly familiesService: FamiliesService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly otpStore: OtpStoreService,
    @InjectRepository(RefreshToken)
    private readonly refreshTokenRepository: Repository<RefreshToken>,
  ) {}

  // ─── Register ────────────────────────────────────────────────────────────────

  async register(
    mobile: string | undefined,
    email: string | undefined,
    name: string | undefined,
    password: string,
  ): Promise<{ message: string }> {
    const identifier = this.resolveIdentifier(mobile, email);
    this.assertRateLimit(identifier);

    if (mobile) {
      const existing = await this.usersService.findByMobile(mobile);
      if (existing) {
        throw new ConflictException(
          'This mobile number is already registered. Please login instead.',
        );
      }
    }
    if (email) {
      const existing = await this.usersService.findByEmail(email);
      if (existing) {
        throw new ConflictException(
          'This email address is already registered. Please login instead.',
        );
      }
    }

    const password_hash = await argon2.hash(password);
    const input: CreateUserInput = {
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

  // ─── Login ───────────────────────────────────────────────────────────────────

  async login(
    mobile: string | undefined,
    email: string | undefined,
    password: string,
  ): Promise<AuthResponse> {
    const identifier = this.resolveIdentifier(mobile, email);

    const user = await this.usersService.findByIdentifier(identifier);
    if (!user) {
      throw new NotFoundException(
        'No account found with this mobile number or email. Please register first.',
      );
    }

    if (!user.password_hash) {
      throw new UnauthorizedException(
        'This account uses OTP login. Please use the send-otp endpoint.',
      );
    }

    const valid = await argon2.verify(user.password_hash, password);
    if (!valid) {
      throw new UnauthorizedException('Incorrect password. Please try again.');
    }

    if (mobile && !user.mobile_verified) {
      throw new ForbiddenException(
        'Your mobile number is not verified. Please verify with the OTP sent to your mobile.',
      );
    }
    if (email && !user.email_verified) {
      throw new ForbiddenException(
        'Your email address is not verified. Please verify with the OTP sent to your email.',
      );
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

  // ─── Send OTP ─────────────────────────────────────────────────────────────────

  async sendOtp(
    mobile: string | undefined,
    email: string | undefined,
  ): Promise<{ message: string }> {
    const identifier = this.resolveIdentifier(mobile, email);
    this.assertRateLimit(identifier);

    const otp = this.generateOtp();
    this.otpStore.set(identifier, otp, { mobile, email });
    this.otpStore.recordRequest(identifier);
    this.logOtp(identifier, otp);

    const via = mobile ? 'mobile number' : 'email address';
    return { message: `OTP sent to your ${via}.` };
  }

  // ─── Verify OTP ──────────────────────────────────────────────────────────────

  async verifyOtp(identifier: string, otp: string): Promise<AuthResponse> {
    const meta = this.otpStore.getMeta(identifier);
    const result = this.otpStore.verify(identifier, otp);

    if (result === 'expired') {
      throw new UnauthorizedException(
        'OTP has expired. Please request a new one.',
      );
    }
    if (result === 'too_many_attempts') {
      throw new UnauthorizedException(
        'Too many incorrect attempts. Please request a new OTP.',
      );
    }
    if (result === 'invalid') {
      throw new UnauthorizedException(
        'Invalid OTP. Please check and try again.',
      );
    }

    const isMobile = /^01[3-9]\d{8}$/.test(identifier);

    let user = await this.usersService.findByIdentifier(identifier);
    if (!user) {
      // OTP-only registration (no password flow)
      const createInput: CreateUserInput = {
        mobile: meta.mobile ?? null,
        email: meta.email ?? null,
        name: meta.name ?? null,
        mobile_verified: isMobile,
        email_verified: !isMobile,
      };
      user = await this.usersService.create(createInput);
    } else {
      // Mark the verified field for existing user
      const updateData: Partial<User> = isMobile
        ? { mobile_verified: true }
        : { email_verified: true };
      await this.usersService.update(user.id, updateData);
      user = (await this.usersService.findById(user.id))!;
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

  // ─── Refresh token ────────────────────────────────────────────────────────────

  async refreshToken(token: string): Promise<TokenPair> {
    let payload: any;
    try {
      payload = this.jwtService.verify(token, {
        secret: this.configService.get<string>(
          'JWT_REFRESH_SECRET',
          'khorchapati_refresh_secret_mvp',
        ),
      });
    } catch {
      throw new UnauthorizedException(
        'Refresh token has expired. Please log in again.',
      );
    }

    if (payload?.type !== 'refresh') {
      throw new UnauthorizedException('Invalid token type.');
    }

    const storedToken = await this.refreshTokenRepository.findOne({
      where: { token },
    });

    // Reuse detection: if token exists but is already revoked, someone might have stolen it
    if (!storedToken || storedToken.is_revoked) {
      if (storedToken) {
        // Revoke all tokens for this user as a precaution
        await this.refreshTokenRepository.update(
          { user_id: storedToken.user_id },
          { is_revoked: true },
        );
      }
      throw new UnauthorizedException(
        'Security alert: Token reuse detected or invalid token.',
      );
    }

    const user = await this.usersService.findById(payload.sub);
    if (!user) {
      throw new UnauthorizedException('User account not found.');
    }

    // Revoke the old token
    storedToken.is_revoked = true;
    await this.refreshTokenRepository.save(storedToken);

    // Issue new token pair (Rotation)
    return await this.generateTokens(user);
  }

  async logout(refreshToken: string): Promise<void> {
    await this.refreshTokenRepository.delete({ token: refreshToken });
  }

  // ─── Profile ──────────────────────────────────────────────────────────────────

  async getMe(userId: string) {
    const user = await this.usersService.findById(userId);
    if (!user) {
      throw new UnauthorizedException('User account not found.');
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

  async updateProfile(
    userId: string,
    data: Partial<
      Pick<User, 'name' | 'email' | 'mobile' | 'language' | 'pin_enabled'>
    >,
  ): Promise<User | null> {
    return this.usersService.update(userId, data);
  }

  // ─── Helpers ──────────────────────────────────────────────────────────────────

  private resolveIdentifier(
    mobile: string | undefined,
    email: string | undefined,
  ): string {
    if (!mobile && !email) {
      throw new BadRequestException(
        'Provide a mobile number or email address.',
      );
    }
    return (mobile ?? email) as string;
  }

  private assertRateLimit(identifier: string): void {
    if (!this.otpStore.canRequest(identifier)) {
      throw new HttpException(
        'Too many OTP requests. Please wait 10 minutes before trying again.',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
  }

  private generateOtp(): string {
    if (this.configService.get<string>('NODE_ENV') !== 'production') {
      return '123456';
    }
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  private logOtp(identifier: string, otp: string): void {
    if (this.configService.get<string>('NODE_ENV') !== 'production') {
      console.log(`[DEV] OTP for ${identifier}: ${otp}`);
    }
  }

  private serializeUser(user: User) {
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

  private async generateTokens(user: User): Promise<TokenPair> {
    const payload = { sub: user.id, mobile: user.mobile };

    const access_token = this.jwtService.sign(payload, {
      expiresIn: this.configService.get<string>('JWT_EXPIRES_IN', '15m') as any, // Short-lived access token
    });

    const refresh_token = this.jwtService.sign(
      { ...payload, type: 'refresh' },
      {
        secret: this.configService.get<string>(
          'JWT_REFRESH_SECRET',
          'khorchapati_refresh_secret_mvp',
        ),
        expiresIn: '30d' as any,
      },
    );

    // Save refresh token to database
    const refreshTokenEntry = this.refreshTokenRepository.create({
      token: refresh_token,
      user_id: user.id,
      expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
    });
    await this.refreshTokenRepository.save(refreshTokenEntry);

    return { access_token, refresh_token };
  }
}
