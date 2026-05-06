import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { AuditLogsService } from './audit-logs.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('audit-logs')
@UseGuards(JwtAuthGuard)
export class AuditLogsController {
  constructor(private auditLogsService: AuditLogsService) {}

  @Get('family/:familyId')
  findByFamily(
    @Param('familyId') familyId: string,
    @Query('limit') limit?: number,
  ) {
    return this.auditLogsService.findByFamily(familyId, limit ? Number(limit) : 100);
  }

  @Get('entity/:type/:id')
  findByEntity(@Param('type') type: string, @Param('id') id: string) {
    return this.auditLogsService.findByEntity(type, id);
  }
}
