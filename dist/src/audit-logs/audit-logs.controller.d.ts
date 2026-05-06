import { AuditLogsService } from './audit-logs.service';
export declare class AuditLogsController {
    private auditLogsService;
    constructor(auditLogsService: AuditLogsService);
    findByFamily(familyId: string, limit?: number): Promise<import("./audit-log.entity").AuditLog[]>;
    findByEntity(type: string, id: string): Promise<import("./audit-log.entity").AuditLog[]>;
}
