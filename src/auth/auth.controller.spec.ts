import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe, VersioningType } from '@nestjs/common';
import request from 'supertest';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule } from '@nestjs/config';
import { getRepositoryToken } from '@nestjs/typeorm';
import cookieParser from 'cookie-parser';

import { AuthController } from './controllers/auth.controller';
import { AuthService } from './services/auth.service';
import { JwtStrategy } from './strategies/jwt.strategy';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { OtpStoreService } from './services/otp.store.service';
import { RefreshToken } from './entities/refresh-token.entity';
import { UsersService } from '../users/services/users.service';
import { FamiliesService } from '../families/services/families.service';
import { ResponseInterceptor } from '../common/response.interceptor';
import { GlobalExceptionFilter } from '../common/http-exception.filter';

jest.mock('argon2', () => ({
  hash: jest.fn().mockResolvedValue('$argon2id$mock-hash'),
  verify: jest.fn(),
}));
import * as argon2 from 'argon2';

const JWT_SECRET = 'test-jwt-secret';
const JWT_REFRESH_SECRET = 'test-refresh-secret';

function makeUser(overrides: Record<string, any> = {}) {
  return {
    id: 'user-uuid-1',
    name: 'Test User',
    mobile: '01711223344',
    email: null,
    mobile_verified: true,
    email_verified: false,
    language: 'bn',
    pin_enabled: false,
    password_hash: '$argon2id$mock-hash',
    created_at: new Date('2024-01-01'),
    updated_at: new Date('2024-01-01'),
    deleted_at: null,
    ...overrides,
  };
}

describe('AuthController (integration)', () => {
  let app: INestApplication;
  let jwtService: JwtService;

  const mockUsersService = {
    findByMobile: jest.fn(),
    findByEmail: jest.fn(),
    findByIdentifier: jest.fn(),
    findById: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
  };

  const mockFamiliesService = {
    findByUser: jest.fn(),
  };

  const mockRefreshTokenRepo = {
    findOne: jest.fn(),
    create: jest.fn().mockImplementation((d) => ({ ...d })),
    save: jest.fn().mockImplementation((e) => Promise.resolve({ id: 'rt-1', ...e })),
    delete: jest.fn().mockResolvedValue({ affected: 1 }),
    update: jest.fn().mockResolvedValue({ affected: 1 }),
  };

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({
          isGlobal: true,
          ignoreEnvFile: true,
          load: [() => ({
            JWT_SECRET,
            JWT_REFRESH_SECRET,
            JWT_EXPIRES_IN: '15m',
            NODE_ENV: 'test',
          })],
        }),
        PassportModule.register({ defaultStrategy: 'jwt' }),
        JwtModule.register({ secret: JWT_SECRET, signOptions: { expiresIn: '1h' } }),
      ],
      providers: [
        AuthService,
        OtpStoreService,
        JwtStrategy,
        JwtAuthGuard,
        { provide: UsersService, useValue: mockUsersService },
        { provide: FamiliesService, useValue: mockFamiliesService },
        { provide: getRepositoryToken(RefreshToken), useValue: mockRefreshTokenRepo },
      ],
      controllers: [AuthController],
    }).compile();

    app = module.createNestApplication();
    app.use(cookieParser());
    app.enableVersioning({ type: VersioningType.URI, defaultVersion: '1' });
    app.useGlobalFilters(new GlobalExceptionFilter());
    app.useGlobalInterceptors(new ResponseInterceptor());
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();

    jwtService = module.get(JwtService);
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    jest.clearAllMocks();
    mockFamiliesService.findByUser.mockResolvedValue([]);
    mockRefreshTokenRepo.create.mockImplementation((d) => ({ ...d }));
    mockRefreshTokenRepo.save.mockImplementation((e) => Promise.resolve({ id: 'rt-1', ...e }));
    mockRefreshTokenRepo.delete.mockResolvedValue({ affected: 1 });
  });

  // ─── Register ─────────────────────────────────────────────────────────────────

  describe('POST /auth/register', () => {
    it('happy: creates account with mobile + password, returns OTP message', async () => {
      mockUsersService.findByMobile.mockResolvedValue(null);
      mockUsersService.create.mockResolvedValue(makeUser());

      const res = await request(app.getHttpServer())
        .post('/v1/auth/register')
        .send({ mobile: '01711223344', password: 'password123' })
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.message).toContain('Account created');
      expect(mockUsersService.create).toHaveBeenCalledTimes(1);
    });

    it('happy: creates account with email + name', async () => {
      mockUsersService.findByEmail.mockResolvedValue(null);
      mockUsersService.create.mockResolvedValue(makeUser({ mobile: null, email: 'user@example.com' }));

      const res = await request(app.getHttpServer())
        .post('/v1/auth/register')
        .send({ email: 'user@example.com', name: 'Konok', password: 'password123' })
        .expect(200);

      expect(res.body.data.message).toContain('Account created');
    });

    it('error 409: duplicate mobile', async () => {
      mockUsersService.findByMobile.mockResolvedValue(makeUser());

      const res = await request(app.getHttpServer())
        .post('/v1/auth/register')
        .send({ mobile: '01711223344', password: 'password123' })
        .expect(409);

      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain('already registered');
    });

    it('error 409: duplicate email', async () => {
      mockUsersService.findByEmail.mockResolvedValue(
        makeUser({ mobile: null, email: 'dup@example.com' }),
      );

      const res = await request(app.getHttpServer())
        .post('/v1/auth/register')
        .send({ email: 'dup@example.com', password: 'password123' })
        .expect(409);

      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain('already registered');
    });

    it('error 400: password shorter than 8 characters', async () => {
      const res = await request(app.getHttpServer())
        .post('/v1/auth/register')
        .send({ mobile: '01711223344', password: 'short' })
        .expect(400);

      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain('8 characters');
    });

    it('error 400: missing mobile and email', async () => {
      const res = await request(app.getHttpServer())
        .post('/v1/auth/register')
        .send({ password: 'password123' })
        .expect(400);

      expect(res.body.success).toBe(false);
    });
  });

  // ─── Login ────────────────────────────────────────────────────────────────────

  describe('POST /auth/login', () => {
    it('happy: returns access_token + sets refresh cookie for verified user', async () => {
      (argon2.verify as jest.Mock).mockResolvedValue(true);
      mockUsersService.findByIdentifier.mockResolvedValue(makeUser());

      const res = await request(app.getHttpServer())
        .post('/v1/auth/login')
        .send({ mobile: '01711223344', password: 'password123' })
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.access_token).toBeDefined();
      expect(res.body.data.user.mobile).toBe('01711223344');
      expect(res.body.data.user.mobile_verified).toBe(true);
      expect(res.headers['set-cookie']).toBeDefined();
      expect(res.headers['set-cookie'][0]).toContain('refresh_token');
    });

    it('happy: family data attached when user belongs to a family', async () => {
      (argon2.verify as jest.Mock).mockResolvedValue(true);
      mockUsersService.findByIdentifier.mockResolvedValue(makeUser());
      mockFamiliesService.findByUser.mockResolvedValue([{ id: 'fam-1', name: 'My Family' }]);

      const res = await request(app.getHttpServer())
        .post('/v1/auth/login')
        .send({ mobile: '01711223344', password: 'password123' })
        .expect(200);

      expect(res.body.data.has_family).toBe(true);
      expect(res.body.data.family_id).toBe('fam-1');
    });

    it('error 404: account not found', async () => {
      mockUsersService.findByIdentifier.mockResolvedValue(null);

      const res = await request(app.getHttpServer())
        .post('/v1/auth/login')
        .send({ mobile: '01799999999', password: 'password123' })
        .expect(404);

      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain('No account found');
    });

    it('error 401: wrong password', async () => {
      (argon2.verify as jest.Mock).mockResolvedValue(false);
      mockUsersService.findByIdentifier.mockResolvedValue(makeUser());

      const res = await request(app.getHttpServer())
        .post('/v1/auth/login')
        .send({ mobile: '01711223344', password: 'wrongpassword' })
        .expect(401);

      expect(res.body.message).toContain('Incorrect password');
    });

    it('error 403: mobile not verified', async () => {
      (argon2.verify as jest.Mock).mockResolvedValue(true);
      mockUsersService.findByIdentifier.mockResolvedValue(
        makeUser({ mobile_verified: false }),
      );

      const res = await request(app.getHttpServer())
        .post('/v1/auth/login')
        .send({ mobile: '01711223344', password: 'password123' })
        .expect(403);

      expect(res.body.message).toContain('not verified');
    });

    it('error 401: account uses OTP login (no password_hash)', async () => {
      mockUsersService.findByIdentifier.mockResolvedValue(
        makeUser({ password_hash: null }),
      );

      const res = await request(app.getHttpServer())
        .post('/v1/auth/login')
        .send({ mobile: '01711223344', password: 'password123' })
        .expect(401);

      expect(res.body.message).toContain('OTP login');
    });
  });

  // ─── Send OTP ─────────────────────────────────────────────────────────────────

  describe('POST /auth/send-otp', () => {
    it('happy: sends OTP to mobile', async () => {
      const res = await request(app.getHttpServer())
        .post('/v1/auth/send-otp')
        .send({ mobile: '01722334455' })
        .expect(200);

      expect(res.body.data.message).toContain('OTP sent');
      expect(res.body.data.message).toContain('mobile number');
    });

    it('happy: sends OTP to email', async () => {
      const res = await request(app.getHttpServer())
        .post('/v1/auth/send-otp')
        .send({ email: 'otp@example.com' })
        .expect(200);

      expect(res.body.data.message).toContain('OTP sent');
      expect(res.body.data.message).toContain('email address');
    });

    it('error 400: neither mobile nor email', async () => {
      const res = await request(app.getHttpServer())
        .post('/v1/auth/send-otp')
        .send({})
        .expect(400);

      expect(res.body.success).toBe(false);
    });
  });

  // ─── Verify OTP ───────────────────────────────────────────────────────────────

  describe('POST /auth/verify-otp', () => {
    it('happy: dev OTP 123456 authenticates new user (OTP-only registration)', async () => {
      const newUser = makeUser({ mobile_verified: true });
      mockUsersService.findByIdentifier.mockResolvedValue(null);
      mockUsersService.create.mockResolvedValue(newUser);

      await request(app.getHttpServer())
        .post('/v1/auth/send-otp')
        .send({ mobile: '01733001001' });

      const res = await request(app.getHttpServer())
        .post('/v1/auth/verify-otp')
        .send({ identifier: '01733001001', otp: '123456' })
        .expect(200);

      expect(res.body.data.access_token).toBeDefined();
      expect(res.body.data.user.mobile_verified).toBe(true);
      expect(res.headers['set-cookie'][0]).toContain('refresh_token');
    });

    it('happy: verifies OTP for existing unverified user', async () => {
      const user = makeUser({ mobile: '01733002002', mobile_verified: false });
      const verified = { ...user, mobile_verified: true };
      mockUsersService.findByIdentifier.mockResolvedValue(user);
      mockUsersService.update.mockResolvedValue(verified);
      mockUsersService.findById.mockResolvedValue(verified);

      await request(app.getHttpServer())
        .post('/v1/auth/send-otp')
        .send({ mobile: '01733002002' });

      const res = await request(app.getHttpServer())
        .post('/v1/auth/verify-otp')
        .send({ identifier: '01733002002', otp: '123456' })
        .expect(200);

      expect(res.body.data.access_token).toBeDefined();
    });

    it('error 401: invalid OTP', async () => {
      await request(app.getHttpServer())
        .post('/v1/auth/send-otp')
        .send({ mobile: '01733003003' });

      const res = await request(app.getHttpServer())
        .post('/v1/auth/verify-otp')
        .send({ identifier: '01733003003', otp: '000000' })
        .expect(401);

      expect(res.body.message).toContain('Invalid OTP');
    });

    it('error 401: no OTP was requested for this identifier', async () => {
      const res = await request(app.getHttpServer())
        .post('/v1/auth/verify-otp')
        .send({ identifier: '01733004004', otp: '123456' })
        .expect(401);

      expect(res.body.success).toBe(false);
    });

    it('error 400: OTP not 6 digits', async () => {
      const res = await request(app.getHttpServer())
        .post('/v1/auth/verify-otp')
        .send({ identifier: '01711223344', otp: '12' })
        .expect(400);

      expect(res.body.success).toBe(false);
    });
  });

  // ─── Refresh token ────────────────────────────────────────────────────────────

  describe('POST /auth/refresh', () => {
    it('happy: rotates refresh token and returns new access_token', async () => {
      const user = makeUser();
      const refreshToken = jwtService.sign(
        { sub: user.id, mobile: user.mobile, type: 'refresh' },
        { secret: JWT_REFRESH_SECRET, expiresIn: '30d' },
      );

      mockRefreshTokenRepo.findOne.mockResolvedValue({
        token: refreshToken,
        user_id: user.id,
        is_revoked: false,
      });
      mockRefreshTokenRepo.save.mockResolvedValue({
        token: refreshToken,
        user_id: user.id,
        is_revoked: true,
      });
      mockUsersService.findById.mockResolvedValue(user);

      const res = await request(app.getHttpServer())
        .post('/v1/auth/refresh')
        .set('Cookie', [`refresh_token=${refreshToken}`])
        .expect(200);

      expect(res.body.data.access_token).toBeDefined();
      expect(res.headers['set-cookie'][0]).toContain('refresh_token');
    });

    it('error 401: refresh cookie missing', async () => {
      const res = await request(app.getHttpServer())
        .post('/v1/auth/refresh')
        .expect(401);

      expect(res.body.message).toContain('missing');
    });

    it('error 401: revoked token triggers security alert and revokes all tokens', async () => {
      const user = makeUser();
      const refreshToken = jwtService.sign(
        { sub: user.id, mobile: user.mobile, type: 'refresh' },
        { secret: JWT_REFRESH_SECRET, expiresIn: '30d' },
      );

      mockRefreshTokenRepo.findOne.mockResolvedValue({
        token: refreshToken,
        user_id: user.id,
        is_revoked: true,
      });

      const res = await request(app.getHttpServer())
        .post('/v1/auth/refresh')
        .set('Cookie', [`refresh_token=${refreshToken}`])
        .expect(401);

      expect(res.body.message).toContain('reuse detected');
      expect(mockRefreshTokenRepo.update).toHaveBeenCalledWith(
        { user_id: user.id },
        { is_revoked: true },
      );
    });

    it('error 401: completely invalid refresh token', async () => {
      const res = await request(app.getHttpServer())
        .post('/v1/auth/refresh')
        .set('Cookie', ['refresh_token=not.a.valid.jwt'])
        .expect(401);

      expect(res.body.success).toBe(false);
    });
  });

  // ─── GET /auth/me ──────────────────────────────────────────────────────────────

  describe('GET /auth/me', () => {
    it('happy: returns profile + families list', async () => {
      const user = makeUser();
      mockUsersService.findById.mockResolvedValue(user);
      mockFamiliesService.findByUser.mockResolvedValue([
        { id: 'fam-1', name: 'Dhaka Family', currency: 'BDT', city: 'Dhaka' },
      ]);

      const token = jwtService.sign({ sub: user.id, mobile: user.mobile });

      const res = await request(app.getHttpServer())
        .get('/v1/auth/me')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(res.body.data.id).toBe(user.id);
      expect(res.body.data.mobile).toBe(user.mobile);
      expect(res.body.data.has_family).toBe(true);
      expect(res.body.data.families).toHaveLength(1);
    });

    it('error 401: no Authorization header', async () => {
      await request(app.getHttpServer())
        .get('/v1/auth/me')
        .expect(401);
    });

    it('error 401: malformed token', async () => {
      await request(app.getHttpServer())
        .get('/v1/auth/me')
        .set('Authorization', 'Bearer bad.token')
        .expect(401);
    });
  });

  // ─── Logout ───────────────────────────────────────────────────────────────────

  describe('POST /auth/logout', () => {
    it('happy: deletes refresh token from DB and clears cookie', async () => {
      const rt = 'some-rt-value';

      const res = await request(app.getHttpServer())
        .post('/v1/auth/logout')
        .set('Cookie', [`refresh_token=${rt}`])
        .expect(200);

      expect(res.body.data.message).toContain('Logged out');
      expect(mockRefreshTokenRepo.delete).toHaveBeenCalledWith({ token: rt });
    });

    it('happy: logout without cookie still returns 200', async () => {
      const res = await request(app.getHttpServer())
        .post('/v1/auth/logout')
        .expect(200);

      expect(res.body.data.message).toContain('Logged out');
      expect(mockRefreshTokenRepo.delete).not.toHaveBeenCalled();
    });
  });

  // ─── PATCH /auth/profile ──────────────────────────────────────────────────────

  describe('PATCH /auth/profile', () => {
    it('happy: updates user name', async () => {
      const user = makeUser();
      const updated = { ...user, name: 'New Name' };
      mockUsersService.update.mockResolvedValue(updated);

      const token = jwtService.sign({ sub: user.id, mobile: user.mobile });

      const res = await request(app.getHttpServer())
        .patch('/v1/auth/profile')
        .set('Authorization', `Bearer ${token}`)
        .send({ name: 'New Name' })
        .expect(200);

      expect(res.body.data.name).toBe('New Name');
    });

    it('error 401: unauthenticated request', async () => {
      await request(app.getHttpServer())
        .patch('/v1/auth/profile')
        .send({ name: 'New Name' })
        .expect(401);
    });
  });
});
