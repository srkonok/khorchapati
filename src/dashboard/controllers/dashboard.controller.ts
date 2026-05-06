import { Controller, Get, Param, UseGuards, Request } from '@nestjs/common';
import { DashboardService } from '../services/dashboard.service';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';

@Controller('dashboard')
@UseGuards(JwtAuthGuard)
export class DashboardController {
  constructor(private dashboardService: DashboardService) {}

  @Get('family/:familyId')
  getSummary(@Param('familyId') familyId: string, @Request() req: any) {
    return this.dashboardService.getSummary(familyId, req.user.id);
  }
}
