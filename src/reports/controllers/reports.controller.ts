import { Controller, Get, Param, Query, UseGuards, Request } from '@nestjs/common';
import { ReportsService } from '../services/reports.service';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';

@Controller('reports')
@UseGuards(JwtAuthGuard)
export class ReportsController {
  constructor(private reportsService: ReportsService) {}

  @Get('monthly/:familyId')
  getMonthlyReport(
    @Param('familyId') familyId: string,
    @Query('month') month: number,
    @Query('year') year: number,
    @Request() req: any,
  ) {
    const now = new Date();
    return this.reportsService.getMonthlyReport(
      familyId,
      month ? Number(month) : now.getMonth() + 1,
      year ? Number(year) : now.getFullYear(),
      req.user.id,
    );
  }

  @Get('daily/:familyId')
  getDailySummary(
    @Param('familyId') familyId: string,
    @Query('date') date: string,
    @Request() req: any,
  ) {
    const targetDate = date || new Date().toISOString().split('T')[0];
    return this.reportsService.getDailySummary(familyId, targetDate, req.user.id);
  }

  @Get('fuel/:familyId')
  getFuelReport(
    @Param('familyId') familyId: string,
    @Query('month') month: number,
    @Query('year') year: number,
    @Request() req: any,
  ) {
    const now = new Date();
    return this.reportsService.getFuelReport(
      familyId,
      month ? Number(month) : now.getMonth() + 1,
      year ? Number(year) : now.getFullYear(),
      req.user.id,
    );
  }

  @Get('bills-due/:familyId')
  getBillsDueReport(@Param('familyId') familyId: string, @Request() req: any) {
    return this.reportsService.getBillsDueReport(familyId, req.user.id);
  }

  @Get('staff-salary/:familyId')
  getStaffSalaryReport(
    @Param('familyId') familyId: string,
    @Query('month') month: number,
    @Query('year') year: number,
    @Request() req: any,
  ) {
    const now = new Date();
    return this.reportsService.getStaffSalaryReport(
      familyId,
      month ? Number(month) : now.getMonth() + 1,
      year ? Number(year) : now.getFullYear(),
      req.user.id,
    );
  }

  @Get('saving-opportunities/:familyId')
  getSavingOpportunities(@Param('familyId') familyId: string, @Request() req: any) {
    return this.reportsService.getSavingOpportunities(familyId, req.user.id);
  }
}

