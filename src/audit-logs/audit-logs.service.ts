import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditLog } from './audit-log.entity';

@Injectable()
export class AuditLogsService {
  constructor(
    @InjectRepository(AuditLog)
    private auditLogRepository: Repository<AuditLog>,
  ) {}

  async log(data: {
    family_id: string;
    user_id: string;
    action: string;
    entity_type: string;
    entity_id: string;
    old_value_json?: any;
    new_value_json?: any;
  }) {
    const log = this.auditLogRepository.create(data);
    return this.auditLogRepository.save(log);
  }

  async findByFamily(familyId: string, limit = 100) {
    return this.auditLogRepository.find({
      where: { family_id: familyId },
      order: { created_at: 'DESC' },
      take: limit,
    });
  }

  async findByEntity(entityType: string, entityId: string) {
    return this.auditLogRepository.find({
      where: { entity_type: entityType, entity_id: entityId },
      order: { created_at: 'DESC' },
    });
  }

  async findAll(limit = 200, offset = 0) {
    return this.auditLogRepository.find({
      order: { created_at: 'DESC' },
      take: limit,
      skip: offset,
    });
  }
}
