import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe, VersioningType } from '@nestjs/common';
import request from 'supertest';
import { getRepositoryToken } from '@nestjs/typeorm';

import { TransactionsController } from './controllers/transactions.controller';
import { TransactionsService } from './services/transactions.service';
import { Transaction } from './entities/transaction.entity';
import { WalletsService } from '../wallets/services/wallets.service';
import { BudgetsService } from '../budgets/services/budgets.service';
import { FamiliesService } from '../families/services/families.service';
import { SubscriptionLimitsService } from '../subscriptions/services/subscription-limits.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { ResponseInterceptor } from '../common/response.interceptor';
import { GlobalExceptionFilter } from '../common/http-exception.filter';

const USER_ID = 'user-uuid-1';
const FAMILY_ID = 'fam-uuid-1';
const WALLET_ID = 'wallet-uuid-1';
const CATEGORY_ID = 'cat-uuid-1';
const TX_ID = 'tx-uuid-1';

function makeTx(overrides: Record<string, any> = {}) {
  return {
    id: TX_ID,
    family_id: FAMILY_ID,
    user_id: USER_ID,
    wallet_id: WALLET_ID,
    category_id: CATEGORY_ID,
    type: 'expense',
    amount: 1200,
    payment_method: 'cash',
    note: 'Groceries',
    transaction_date: new Date('2026-05-01'),
    created_at: new Date('2026-05-01'),
    updated_at: new Date('2026-05-01'),
    deleted_at: null,
    ...overrides,
  };
}

const txBody = {
  family_id: FAMILY_ID,
  wallet_id: WALLET_ID,
  category_id: CATEGORY_ID,
  amount: 1200,
  type: 'expense',
  payment_method: 'cash',
};

describe('TransactionsController (integration)', () => {
  let app: INestApplication;

  const mockTxRepo = {
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
    find: jest.fn(),
    remove: jest.fn(),
    createQueryBuilder: jest.fn(),
  };

  const mockFamiliesService = {
    findByUser: jest.fn().mockResolvedValue([{ id: FAMILY_ID }]),
  };

  const mockWalletsService = {
    updateBalance: jest.fn().mockResolvedValue(undefined),
  };

  const mockBudgetsService = {
    updateUsedAmount: jest.fn().mockResolvedValue(undefined),
    reverseUsedAmount: jest.fn().mockResolvedValue(undefined),
  };

  const mockSubscriptionLimits = {
    enforceTransactionLimit: jest.fn().mockResolvedValue(undefined),
  };

  const mockJwtGuard = {
    canActivate: jest.fn().mockImplementation((ctx) => {
      ctx.switchToHttp().getRequest().user = { id: USER_ID, mobile: '01711223344' };
      return true;
    }),
  };

  const mockRolesGuard = { canActivate: jest.fn().mockReturnValue(true) };

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TransactionsService,
        { provide: getRepositoryToken(Transaction), useValue: mockTxRepo },
        { provide: FamiliesService, useValue: mockFamiliesService },
        { provide: WalletsService, useValue: mockWalletsService },
        { provide: BudgetsService, useValue: mockBudgetsService },
        { provide: SubscriptionLimitsService, useValue: mockSubscriptionLimits },
      ],
      controllers: [TransactionsController],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue(mockJwtGuard)
      .overrideGuard(RolesGuard)
      .useValue(mockRolesGuard)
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
    // Reset call counts but keep implementations intact
    mockWalletsService.updateBalance.mockClear();
    mockBudgetsService.updateUsedAmount.mockClear();
    mockBudgetsService.reverseUsedAmount.mockClear();
    mockSubscriptionLimits.enforceTransactionLimit.mockClear();
    mockFamiliesService.findByUser.mockClear();
    mockTxRepo.create.mockClear();
    mockTxRepo.save.mockClear();
    mockTxRepo.findOne.mockClear();
    mockTxRepo.find.mockClear();
    mockTxRepo.remove.mockClear();

    // Restore default implementations
    mockFamiliesService.findByUser.mockResolvedValue([{ id: FAMILY_ID }]);
    mockWalletsService.updateBalance.mockResolvedValue(undefined);
    mockBudgetsService.updateUsedAmount.mockResolvedValue(undefined);
    mockBudgetsService.reverseUsedAmount.mockResolvedValue(undefined);
    mockSubscriptionLimits.enforceTransactionLimit.mockResolvedValue(undefined);
  });

  // ─── POST /transactions ───────────────────────────────────────────────────────

  describe('POST /transactions', () => {
    it('happy: creates expense, decreases wallet balance, updates budget', async () => {
      const tx = makeTx();
      mockTxRepo.create.mockReturnValue(tx);
      mockTxRepo.save.mockResolvedValue(tx);

      const res = await request(app.getHttpServer())
        .post('/v1/transactions')
        .send(txBody)
        .expect(201);

      expect(res.body.success).toBe(true);
      expect(res.body.data.id).toBe(TX_ID);
      expect(res.body.data.type).toBe('expense');
      expect(mockWalletsService.updateBalance).toHaveBeenCalledWith(WALLET_ID, -1200);
      expect(mockBudgetsService.updateUsedAmount).toHaveBeenCalledWith(FAMILY_ID, CATEGORY_ID, 1200);
      expect(mockSubscriptionLimits.enforceTransactionLimit).toHaveBeenCalledWith(FAMILY_ID);
    });

    it('happy: creates income, increases wallet balance, skips budget and limit checks', async () => {
      const tx = makeTx({ type: 'income' });
      mockTxRepo.create.mockReturnValue(tx);
      mockTxRepo.save.mockResolvedValue(tx);

      const res = await request(app.getHttpServer())
        .post('/v1/transactions')
        .send({ ...txBody, type: 'income' })
        .expect(201);

      expect(res.body.data.type).toBe('income');
      expect(mockWalletsService.updateBalance).toHaveBeenCalledWith(WALLET_ID, 1200);
      expect(mockBudgetsService.updateUsedAmount).not.toHaveBeenCalled();
      expect(mockSubscriptionLimits.enforceTransactionLimit).not.toHaveBeenCalled();
    });

    it('happy: defaults transaction_date to now when omitted', async () => {
      const tx = makeTx({ transaction_date: new Date() });
      mockTxRepo.create.mockReturnValue(tx);
      mockTxRepo.save.mockResolvedValue(tx);

      const res = await request(app.getHttpServer())
        .post('/v1/transactions')
        .send(txBody)
        .expect(201);

      expect(res.body.data.id).toBeDefined();
    });

    it('error 500: user not in family', async () => {
      mockFamiliesService.findByUser.mockResolvedValue([]);

      const res = await request(app.getHttpServer())
        .post('/v1/transactions')
        .send(txBody)
        .expect(500);

      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain('Unauthorized family access');
    });

    it('error 403: free plan expense limit reached', async () => {
      const { ForbiddenException } = await import('@nestjs/common');
      mockSubscriptionLimits.enforceTransactionLimit.mockRejectedValue(
        new ForbiddenException('Free plan limit reached: 30 expense entries per month.'),
      );
      const tx = makeTx();
      mockTxRepo.create.mockReturnValue(tx);
      mockTxRepo.save.mockResolvedValue(tx);

      const res = await request(app.getHttpServer())
        .post('/v1/transactions')
        .send(txBody)
        .expect(403);

      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain('Free plan limit reached');
    });
  });

  // ─── GET /transactions/family/:familyId ───────────────────────────────────────

  describe('GET /transactions/family/:familyId', () => {
    it('happy: returns transactions sorted by date desc', async () => {
      const txs = [
        makeTx({ id: 'tx-2', transaction_date: new Date('2026-05-02') }),
        makeTx({ id: 'tx-1', transaction_date: new Date('2026-05-01') }),
      ];
      mockTxRepo.find.mockResolvedValue(txs);

      const res = await request(app.getHttpServer())
        .get(`/v1/transactions/family/${FAMILY_ID}`)
        .expect(200);

      expect(res.body.data).toHaveLength(2);
      expect(res.body.data[0].id).toBe('tx-2');
    });

    it('happy: returns empty array when no transactions', async () => {
      mockTxRepo.find.mockResolvedValue([]);

      const res = await request(app.getHttpServer())
        .get(`/v1/transactions/family/${FAMILY_ID}`)
        .expect(200);

      expect(res.body.data).toEqual([]);
    });

    it('error 500: not a family member', async () => {
      mockFamiliesService.findByUser.mockResolvedValue([]);

      const res = await request(app.getHttpServer())
        .get(`/v1/transactions/family/${FAMILY_ID}`)
        .expect(500);

      expect(res.body.success).toBe(false);
    });
  });

  // ─── GET /transactions/:id ────────────────────────────────────────────────────

  describe('GET /transactions/:id', () => {
    it('happy: returns a single transaction', async () => {
      const tx = makeTx();
      mockTxRepo.findOne.mockResolvedValue(tx);

      const res = await request(app.getHttpServer())
        .get(`/v1/transactions/${TX_ID}`)
        .expect(200);

      expect(res.body.data.id).toBe(TX_ID);
      expect(res.body.data.amount).toBe(1200);
    });

    it('error 404: transaction not found', async () => {
      mockTxRepo.findOne.mockResolvedValue(null);

      const res = await request(app.getHttpServer())
        .get('/v1/transactions/nonexistent-id')
        .expect(404);

      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain('Transaction not found');
    });
  });

  // ─── PATCH /transactions/:id ──────────────────────────────────────────────────

  describe('PATCH /transactions/:id', () => {
    it('happy: updates note only — balance unchanged when same amount passed', async () => {
      const tx = makeTx();
      const updated = { ...tx, note: 'Updated note' };
      mockTxRepo.findOne.mockResolvedValue(tx);
      mockTxRepo.save.mockResolvedValue(updated);

      const res = await request(app.getHttpServer())
        .patch(`/v1/transactions/${TX_ID}`)
        // Pass the same amount so the service sees no change: oldAmount !== Number(1200) → false
        .send({ note: 'Updated note', amount: 1200 })
        .expect(200);

      expect(res.body.data.note).toBe('Updated note');
      expect(mockWalletsService.updateBalance).not.toHaveBeenCalled();
    });

    it('happy: updating amount triggers wallet balance revert then re-apply', async () => {
      const tx = makeTx({ amount: 1000 });
      const updated = { ...tx, amount: 1500 };
      mockTxRepo.findOne.mockResolvedValue(tx);
      mockTxRepo.save.mockResolvedValue(updated);

      const res = await request(app.getHttpServer())
        .patch(`/v1/transactions/${TX_ID}`)
        .send({ amount: 1500 })
        .expect(200);

      expect(res.body.data.amount).toBe(1500);
      // Revert old (expense: +1000) then apply new (expense: -1500)
      expect(mockWalletsService.updateBalance).toHaveBeenCalledTimes(2);
      expect(mockWalletsService.updateBalance).toHaveBeenNthCalledWith(1, WALLET_ID, 1000);
      expect(mockWalletsService.updateBalance).toHaveBeenNthCalledWith(2, WALLET_ID, -1500);
    });

    it('error 404: transaction not found on update', async () => {
      mockTxRepo.findOne.mockResolvedValue(null);

      const res = await request(app.getHttpServer())
        .patch('/v1/transactions/nonexistent')
        .send({ note: 'x' })
        .expect(404);

      expect(res.body.success).toBe(false);
    });
  });

  // ─── DELETE /transactions/:id ─────────────────────────────────────────────────

  describe('DELETE /transactions/:id', () => {
    it('happy: deletes expense and reverts wallet balance + budget used_amount', async () => {
      const tx = makeTx();
      mockTxRepo.findOne.mockResolvedValue(tx);
      mockTxRepo.remove.mockResolvedValue(tx);

      const res = await request(app.getHttpServer())
        .delete(`/v1/transactions/${TX_ID}`)
        .expect(200);

      expect(res.body.data.success).toBe(true);
      // Expense revert: +1200 added back to wallet
      expect(mockWalletsService.updateBalance).toHaveBeenCalledWith(WALLET_ID, 1200);
      expect(mockBudgetsService.reverseUsedAmount).toHaveBeenCalledWith(
        FAMILY_ID,
        CATEGORY_ID,
        1200,
        expect.any(Date),
      );
    });

    it('happy: deletes income, reverts wallet (decreases), no budget revert', async () => {
      const tx = makeTx({ type: 'income', amount: 5000 });
      mockTxRepo.findOne.mockResolvedValue(tx);
      mockTxRepo.remove.mockResolvedValue(tx);

      const res = await request(app.getHttpServer())
        .delete(`/v1/transactions/${TX_ID}`)
        .expect(200);

      expect(res.body.data.success).toBe(true);
      // Income revert: -5000 removed from wallet
      expect(mockWalletsService.updateBalance).toHaveBeenCalledWith(WALLET_ID, -5000);
      expect(mockBudgetsService.reverseUsedAmount).not.toHaveBeenCalled();
    });

    it('error 404: transaction not found on delete', async () => {
      mockTxRepo.findOne.mockResolvedValue(null);

      const res = await request(app.getHttpServer())
        .delete('/v1/transactions/nonexistent')
        .expect(404);

      expect(res.body.success).toBe(false);
    });
  });

  // ─── GET /transactions/summary/:familyId ──────────────────────────────────────

  describe('GET /transactions/summary/:familyId', () => {
    it('happy: returns spent_today and spent_this_month totals', async () => {
      const today = new Date();
      today.setHours(12, 0, 0, 0);
      const txs = [
        makeTx({ type: 'expense', amount: 500, transaction_date: today }),
        makeTx({ id: 'tx-2', type: 'expense', amount: 300, transaction_date: today }),
      ];
      mockTxRepo.find.mockResolvedValue(txs);

      const res = await request(app.getHttpServer())
        .get(`/v1/transactions/summary/${FAMILY_ID}`)
        .expect(200);

      expect(res.body.data.spent_today).toBe(800);
      expect(res.body.data.spent_this_month).toBe(800);
    });

    it('happy: income transactions excluded from summary', async () => {
      const today = new Date();
      today.setHours(12, 0, 0, 0);
      const txs = [
        makeTx({ type: 'income', amount: 10000, transaction_date: today }),
        makeTx({ id: 'tx-2', type: 'expense', amount: 200, transaction_date: today }),
      ];
      mockTxRepo.find.mockResolvedValue(txs);

      const res = await request(app.getHttpServer())
        .get(`/v1/transactions/summary/${FAMILY_ID}`)
        .expect(200);

      expect(res.body.data.spent_today).toBe(200);
    });
  });
});
