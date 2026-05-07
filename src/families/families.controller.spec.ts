import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe, VersioningType } from '@nestjs/common';
import request from 'supertest';
import { getRepositoryToken } from '@nestjs/typeorm';

import { FamiliesController } from './controllers/families.controller';
import { FamiliesService } from './services/families.service';
import { Family } from './entities/family.entity';
import { FamilyMember } from './entities/family-member.entity';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ResponseInterceptor } from '../common/response.interceptor';
import { GlobalExceptionFilter } from '../common/http-exception.filter';

const USER_ID = 'user-uuid-1';
const FAMILY_ID = 'fam-uuid-1';
const MEMBER_ID = 'member-uuid-2';

function mockJwtGuard(userId = USER_ID) {
  return {
    canActivate: jest.fn().mockImplementation((ctx) => {
      ctx.switchToHttp().getRequest().user = { id: userId, mobile: '01711223344' };
      return true;
    }),
  };
}

function makeFamily(overrides: Record<string, any> = {}) {
  return {
    id: FAMILY_ID,
    name: 'Test Family',
    owner_user_id: USER_ID,
    currency: 'BDT',
    city: 'Dhaka',
    deleted_at: null,
    created_at: new Date('2024-01-01'),
    updated_at: new Date('2024-01-01'),
    ...overrides,
  };
}

function makeMember(overrides: Record<string, any> = {}) {
  return {
    id: 'fm-uuid-1',
    family_id: FAMILY_ID,
    user_id: USER_ID,
    role: 'owner',
    status: 'active',
    ...overrides,
  };
}

describe('FamiliesController (integration)', () => {
  let app: INestApplication;

  const mockFamilyRepo = {
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
    createQueryBuilder: jest.fn(),
  };

  const mockMemberRepo = {
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
    remove: jest.fn(),
  };

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FamiliesService,
        { provide: getRepositoryToken(Family), useValue: mockFamilyRepo },
        { provide: getRepositoryToken(FamilyMember), useValue: mockMemberRepo },
      ],
      controllers: [FamiliesController],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue(mockJwtGuard())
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
  });

  // ─── POST /families ───────────────────────────────────────────────────────────

  describe('POST /families', () => {
    it('happy: creates family and adds owner as member', async () => {
      const family = makeFamily();
      mockFamilyRepo.create.mockReturnValue(family);
      mockFamilyRepo.save.mockResolvedValue(family);
      const member = makeMember();
      mockMemberRepo.create.mockReturnValue(member);
      mockMemberRepo.save.mockResolvedValue(member);

      const res = await request(app.getHttpServer())
        .post('/v1/families')
        .send({ name: 'Test Family' })
        .expect(201);

      expect(res.body.success).toBe(true);
      expect(res.body.data.id).toBe(FAMILY_ID);
      expect(mockMemberRepo.save).toHaveBeenCalledTimes(1);
    });

    it('error 401: guard rejects unauthenticated request', async () => {
      const { UnauthorizedException } = await import('@nestjs/common');
      mockJwtGuard(USER_ID).canActivate = jest.fn().mockImplementation(() => {
        throw new UnauthorizedException();
      });

      // Override module guard for this test
      const module: TestingModule = await Test.createTestingModule({
        providers: [
          FamiliesService,
          { provide: getRepositoryToken(Family), useValue: mockFamilyRepo },
          { provide: getRepositoryToken(FamilyMember), useValue: mockMemberRepo },
        ],
        controllers: [FamiliesController],
      })
        .overrideGuard(JwtAuthGuard)
        .useValue({ canActivate: () => { throw new (require('@nestjs/common').UnauthorizedException)(); } })
        .compile();

      const localApp = module.createNestApplication();
      localApp.enableVersioning({ type: VersioningType.URI, defaultVersion: '1' });
      localApp.useGlobalFilters(new GlobalExceptionFilter());
      localApp.useGlobalInterceptors(new ResponseInterceptor());
      await localApp.init();

      const res = await request(localApp.getHttpServer())
        .post('/v1/families')
        .send({ name: 'Test Family' })
        .expect(401);

      expect(res.body.success).toBe(false);
      await localApp.close();
    });
  });

  // ─── GET /families ────────────────────────────────────────────────────────────

  describe('GET /families', () => {
    it('happy: returns list of families for the user', async () => {
      const families = [makeFamily(), makeFamily({ id: 'fam-uuid-2', name: 'Second Family' })];
      mockMemberRepo.find.mockResolvedValue([
        { family_id: FAMILY_ID },
        { family_id: 'fam-uuid-2' },
      ]);
      const qb = {
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue(families),
      };
      mockFamilyRepo.createQueryBuilder.mockReturnValue(qb);

      const res = await request(app.getHttpServer())
        .get('/v1/families')
        .expect(200);

      expect(res.body.data).toHaveLength(2);
      expect(res.body.data[0].id).toBe(FAMILY_ID);
    });

    it('happy: returns empty array when user has no families', async () => {
      mockMemberRepo.find.mockResolvedValue([]);

      const res = await request(app.getHttpServer())
        .get('/v1/families')
        .expect(200);

      expect(res.body.data).toEqual([]);
    });
  });

  // ─── GET /families/:id ────────────────────────────────────────────────────────

  describe('GET /families/:id', () => {
    it('happy: returns a specific family', async () => {
      const family = makeFamily();
      mockMemberRepo.find.mockResolvedValue([{ family_id: FAMILY_ID }]);
      const qb = {
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue([family]),
      };
      mockFamilyRepo.createQueryBuilder.mockReturnValue(qb);

      const res = await request(app.getHttpServer())
        .get(`/v1/families/${FAMILY_ID}`)
        .expect(200);

      expect(res.body.data.id).toBe(FAMILY_ID);
    });

    it('error 404: family not found or not member', async () => {
      mockMemberRepo.find.mockResolvedValue([]);
      const qb = {
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue([]),
      };
      mockFamilyRepo.createQueryBuilder.mockReturnValue(qb);

      const res = await request(app.getHttpServer())
        .get('/v1/families/nonexistent-id')
        .expect(404);

      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain('not found');
    });
  });

  // ─── PATCH /families/:id ──────────────────────────────────────────────────────

  describe('PATCH /families/:id', () => {
    it('happy: owner updates family name', async () => {
      const family = makeFamily();
      const updated = { ...family, name: 'Updated Name' };
      mockFamilyRepo.findOne.mockResolvedValue(family);
      mockFamilyRepo.save.mockResolvedValue(updated);

      const res = await request(app.getHttpServer())
        .patch(`/v1/families/${FAMILY_ID}`)
        .send({ name: 'Updated Name' })
        .expect(200);

      expect(res.body.data.name).toBe('Updated Name');
    });

    it('error 403: non-owner cannot update family', async () => {
      const family = makeFamily({ owner_user_id: 'other-user' });
      mockFamilyRepo.findOne.mockResolvedValue(family);

      const res = await request(app.getHttpServer())
        .patch(`/v1/families/${FAMILY_ID}`)
        .send({ name: 'Hacked Name' })
        .expect(403);

      expect(res.body.success).toBe(false);
    });

    it('error 404: family does not exist', async () => {
      mockFamilyRepo.findOne.mockResolvedValue(null);

      const res = await request(app.getHttpServer())
        .patch('/v1/families/nonexistent')
        .send({ name: 'x' })
        .expect(404);

      expect(res.body.success).toBe(false);
    });
  });

  // ─── GET /families/:id/members ────────────────────────────────────────────────

  describe('GET /families/:id/members', () => {
    it('happy: returns members of the family', async () => {
      const family = makeFamily();
      const members = [makeMember(), makeMember({ id: 'fm-2', user_id: MEMBER_ID, role: 'member' })];

      mockMemberRepo.find
        .mockResolvedValueOnce([{ family_id: FAMILY_ID }]) // findByUser call
        .mockResolvedValueOnce(members); // getMembers call
      const qb = {
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue([family]),
      };
      mockFamilyRepo.createQueryBuilder.mockReturnValue(qb);

      const res = await request(app.getHttpServer())
        .get(`/v1/families/${FAMILY_ID}/members`)
        .expect(200);

      expect(res.body.data).toHaveLength(2);
    });
  });

  // ─── POST /families/:id/members ───────────────────────────────────────────────

  describe('POST /families/:id/members', () => {
    it('happy: owner adds a new member', async () => {
      const family = makeFamily();
      const newMember = makeMember({ id: 'fm-new', user_id: MEMBER_ID, role: 'member' });
      mockFamilyRepo.findOne.mockResolvedValue(family);
      mockMemberRepo.findOne.mockResolvedValue(null); // not already member
      mockMemberRepo.create.mockReturnValue(newMember);
      mockMemberRepo.save.mockResolvedValue(newMember);

      const res = await request(app.getHttpServer())
        .post(`/v1/families/${FAMILY_ID}/members`)
        .send({ user_id: MEMBER_ID, role: 'member' })
        .expect(201);

      expect(res.body.data.user_id).toBe(MEMBER_ID);
    });

    it('happy: re-adding existing member updates their role', async () => {
      const family = makeFamily();
      const existing = makeMember({ user_id: MEMBER_ID, role: 'member', status: 'inactive' });
      const updated = { ...existing, role: 'spouse_manager', status: 'active' };
      mockFamilyRepo.findOne.mockResolvedValue(family);
      mockMemberRepo.findOne.mockResolvedValue(existing);
      mockMemberRepo.save.mockResolvedValue(updated);

      const res = await request(app.getHttpServer())
        .post(`/v1/families/${FAMILY_ID}/members`)
        .send({ user_id: MEMBER_ID, role: 'spouse_manager' })
        .expect(201);

      expect(res.body.data.role).toBe('spouse_manager');
    });

    it('error 403: only owner can add members', async () => {
      const family = makeFamily({ owner_user_id: 'other-owner' });
      mockFamilyRepo.findOne.mockResolvedValue(family);

      const res = await request(app.getHttpServer())
        .post(`/v1/families/${FAMILY_ID}/members`)
        .send({ user_id: MEMBER_ID, role: 'member' })
        .expect(403);

      expect(res.body.success).toBe(false);
    });
  });

  // ─── DELETE /families/:id/members/:memberId ───────────────────────────────────

  describe('DELETE /families/:id/members/:memberId', () => {
    it('happy: owner removes a member', async () => {
      const family = makeFamily();
      const member = makeMember({ user_id: MEMBER_ID, role: 'member' });
      mockFamilyRepo.findOne.mockResolvedValue(family);
      mockMemberRepo.findOne.mockResolvedValue(member);
      mockMemberRepo.remove.mockResolvedValue(member);

      const res = await request(app.getHttpServer())
        .delete(`/v1/families/${FAMILY_ID}/members/${MEMBER_ID}`)
        .expect(200);

      expect(res.body.data.success).toBe(true);
    });

    it('error 403: owner cannot remove themselves', async () => {
      const family = makeFamily();
      mockFamilyRepo.findOne.mockResolvedValue(family);

      const res = await request(app.getHttpServer())
        .delete(`/v1/families/${FAMILY_ID}/members/${USER_ID}`)
        .expect(403);

      expect(res.body.message).toContain('Owner cannot remove');
    });

    it('error 404: member not in family', async () => {
      const family = makeFamily();
      mockFamilyRepo.findOne.mockResolvedValue(family);
      mockMemberRepo.findOne.mockResolvedValue(null);

      const res = await request(app.getHttpServer())
        .delete(`/v1/families/${FAMILY_ID}/members/nonexistent-user`)
        .expect(404);

      expect(res.body.success).toBe(false);
    });
  });
});
