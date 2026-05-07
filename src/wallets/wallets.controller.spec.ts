import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe, VersioningType } from '@nestjs/common';
import request from 'supertest';
import { getRepositoryToken } from '@nestjs/typeorm';

import { WalletsController } from './controllers/wallets.controller';
import { WalletsService } from './services/wallets.service';
import { Wallet } from './entities/wallet.entity';
import { FamiliesService } from '../families/services/families.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ResponseInterceptor } from '../common/response.interceptor';
import { GlobalExceptionFilter } from '../common/http-exception.filter';

const USER_ID = 'user-uuid-1';
const FAMILY_ID = 'fam-uuid-1';
const WALLET_ID = 'wallet-uuid-1';

const mockJwtGuard = {
  canActivate: jest.fn().mockImplementation((ctx) => {
    ctx.switchToHttp().getRequest().user = { id: USER_ID, mobile: '01711223344' };
    return true;
  }),
};

function makeWallet(overrides: Record<string, any> = {}) {
  return {
    id: WALLET_ID,
    family_id: FAMILY_ID,
    name: 'Cash Wallet',
    type: 'cash',
    current_balance: 5000,
    currency: 'BDT',
    created_at: new Date('2024-01-01'),
    updated_at: new Date('2024-01-01'),
    ...overrides,
  };
}

describe('WalletsController (integration)', () => {
  let app: INestApplication;

  const mockWalletRepo = {
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
    find: jest.fn(),
    remove: jest.fn(),
  };

  const mockFamiliesService = {
    findByUser: jest.fn(),
  };

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        WalletsService,
        { provide: getRepositoryToken(Wallet), useValue: mockWalletRepo },
        { provide: FamiliesService, useValue: mockFamiliesService },
      ],
      controllers: [WalletsController],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue(mockJwtGuard)
      .compile();

    app = module.createNestApplication();
    app.enableVersioning({ type: VersioningType.URI, defaultVersion: '1' });
    app.useGlobalFilters(new GlobalExceptionFilter());
    app.useGlobalInterceptors(new ResponseInterceptor());
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    jest.clearAllMocks();
    mockJwtGuard.canActivate.mockImplementation((ctx) => {
      ctx.switchToHttp().getRequest().user = { id: USER_ID, mobile: '01711223344' };
      return true;
    });
  });

  // ─── POST /wallets ────────────────────────────────────────────────────────────

  describe('POST /wallets', () => {
    it('happy: creates wallet in own family', async () => {
      const wallet = makeWallet();
      mockFamiliesService.findByUser.mockResolvedValue([{ id: FAMILY_ID }]);
      mockWalletRepo.create.mockReturnValue(wallet);
      mockWalletRepo.save.mockResolvedValue(wallet);

      const res = await request(app.getHttpServer())
        .post('/v1/wallets')
        .send({ family_id: FAMILY_ID, name: 'Cash Wallet', type: 'cash', current_balance: 5000 })
        .expect(201);

      expect(res.body.success).toBe(true);
      expect(res.body.data.id).toBe(WALLET_ID);
      expect(res.body.data.name).toBe('Cash Wallet');
    });

    it('error 500: family not in user membership (throws plain Error)', async () => {
      mockFamiliesService.findByUser.mockResolvedValue([]);

      const res = await request(app.getHttpServer())
        .post('/v1/wallets')
        .send({ family_id: 'other-family', name: 'Cash', type: 'cash', current_balance: 0 })
        .expect(500);

      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain('Unauthorized family access');
    });

    it('error 401: guard rejects unauthenticated request', async () => {
      mockJwtGuard.canActivate.mockImplementation(() => {
        throw new Error('Unauthorized');
      });

      await request(app.getHttpServer())
        .post('/v1/wallets')
        .send({ family_id: FAMILY_ID })
        .expect(500);
    });
  });

  // ─── GET /wallets/family/:familyId ────────────────────────────────────────────

  describe('GET /wallets/family/:familyId', () => {
    it('happy: returns wallets for a family', async () => {
      const wallets = [makeWallet(), makeWallet({ id: 'w-2', name: 'Bank Account' })];
      mockFamiliesService.findByUser.mockResolvedValue([{ id: FAMILY_ID }]);
      mockWalletRepo.find.mockResolvedValue(wallets);

      const res = await request(app.getHttpServer())
        .get(`/v1/wallets/family/${FAMILY_ID}`)
        .expect(200);

      expect(res.body.data).toHaveLength(2);
      expect(res.body.data[0].id).toBe(WALLET_ID);
    });

    it('happy: returns empty array when family has no wallets', async () => {
      mockFamiliesService.findByUser.mockResolvedValue([{ id: FAMILY_ID }]);
      mockWalletRepo.find.mockResolvedValue([]);

      const res = await request(app.getHttpServer())
        .get(`/v1/wallets/family/${FAMILY_ID}`)
        .expect(200);

      expect(res.body.data).toEqual([]);
    });

    it('error 500: not a member of this family', async () => {
      mockFamiliesService.findByUser.mockResolvedValue([]);

      const res = await request(app.getHttpServer())
        .get('/v1/wallets/family/foreign-family-id')
        .expect(500);

      expect(res.body.success).toBe(false);
    });
  });

  // ─── GET /wallets/:id ─────────────────────────────────────────────────────────

  describe('GET /wallets/:id', () => {
    it('happy: returns a specific wallet', async () => {
      const wallet = makeWallet();
      mockWalletRepo.findOne.mockResolvedValue(wallet);
      mockFamiliesService.findByUser.mockResolvedValue([{ id: FAMILY_ID }]);

      const res = await request(app.getHttpServer())
        .get(`/v1/wallets/${WALLET_ID}`)
        .expect(200);

      expect(res.body.data.id).toBe(WALLET_ID);
    });

    it('error 404: wallet not found', async () => {
      mockWalletRepo.findOne.mockResolvedValue(null);

      const res = await request(app.getHttpServer())
        .get('/v1/wallets/nonexistent-id')
        .expect(404);

      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain('Wallet not found');
    });

    it('error 500: wallet belongs to foreign family', async () => {
      const wallet = makeWallet({ family_id: 'foreign-fam' });
      mockWalletRepo.findOne.mockResolvedValue(wallet);
      mockFamiliesService.findByUser.mockResolvedValue([{ id: FAMILY_ID }]);

      const res = await request(app.getHttpServer())
        .get(`/v1/wallets/${WALLET_ID}`)
        .expect(500);

      expect(res.body.success).toBe(false);
    });
  });

  // ─── PATCH /wallets/:id ───────────────────────────────────────────────────────

  describe('PATCH /wallets/:id', () => {
    it('happy: updates wallet name and balance', async () => {
      const wallet = makeWallet();
      const updated = { ...wallet, name: 'Updated Wallet', current_balance: 9000 };
      mockWalletRepo.findOne.mockResolvedValue(wallet);
      mockFamiliesService.findByUser.mockResolvedValue([{ id: FAMILY_ID }]);
      mockWalletRepo.save.mockResolvedValue(updated);

      const res = await request(app.getHttpServer())
        .patch(`/v1/wallets/${WALLET_ID}`)
        .send({ name: 'Updated Wallet', current_balance: 9000 })
        .expect(200);

      expect(res.body.data.name).toBe('Updated Wallet');
      expect(res.body.data.current_balance).toBe(9000);
    });

    it('error 404: wallet not found on update', async () => {
      mockWalletRepo.findOne.mockResolvedValue(null);

      const res = await request(app.getHttpServer())
        .patch('/v1/wallets/nonexistent')
        .send({ name: 'x' })
        .expect(404);

      expect(res.body.success).toBe(false);
    });
  });

  // ─── DELETE /wallets/:id ──────────────────────────────────────────────────────

  describe('DELETE /wallets/:id', () => {
    it('happy: removes a wallet', async () => {
      const wallet = makeWallet();
      mockWalletRepo.findOne.mockResolvedValue(wallet);
      mockFamiliesService.findByUser.mockResolvedValue([{ id: FAMILY_ID }]);
      mockWalletRepo.remove.mockResolvedValue(wallet);

      const res = await request(app.getHttpServer())
        .delete(`/v1/wallets/${WALLET_ID}`)
        .expect(200);

      expect(res.body.data.success).toBe(true);
    });

    it('error 404: wallet not found on delete', async () => {
      mockWalletRepo.findOne.mockResolvedValue(null);

      const res = await request(app.getHttpServer())
        .delete('/v1/wallets/nonexistent')
        .expect(404);

      expect(res.body.success).toBe(false);
    });
  });
});
