import { Repository } from 'typeorm';
import { AuditLog } from './audit-log.entity';
export declare class AuditLogsService {
    private auditLogRepository;
    constructor(auditLogRepository: Repository<AuditLog>);
    log(data: {
        family_id: string;
        user_id: string;
        action: string;
        entity_type: string;
        entity_id: string;
        old_value_json?: any;
        new_value_json?: any;
    }): Promise<AuditLog>;
    findByFamily(familyId: string, limit?: number): Promise<AuditLog[]>;
    findByEntity(entityType: string, entityId: string): Promise<AuditLog[]>;
    findAll(limit?: number, offset?: number): Promise<AuditLog[]>;
}
