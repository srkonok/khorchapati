import { Controller, Post, Get, Patch, Delete, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { StaffService } from '../services/staff.service';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';

@Controller('staff')
@UseGuards(JwtAuthGuard)
export class StaffController {
  constructor(private staffService: StaffService) {}

  @Post()
  create(@Body() body: any, @Request() req: any) {
    return this.staffService.createStaff(body, req.user.id);
  }

  @Get('family/:familyId')
  findByFamily(@Param('familyId') familyId: string, @Request() req: any) {
    return this.staffService.findStaffByFamily(familyId, req.user.id);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @Request() req: any) {
    return this.staffService.findById(id, req.user.id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() body: any, @Request() req: any) {
    return this.staffService.updateStaff(id, body, req.user.id);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @Request() req: any) {
    return this.staffService.deleteStaff(id, req.user.id);
  }

  @Post('attendance')
  markAttendance(@Body() body: any, @Request() req: any) {
    return this.staffService.markAttendance(body, req.user.id);
  }

  @Get(':id/attendance')
  findAttendance(
    @Param('id') staffId: string,
    @Query('month') month: number,
    @Query('year') year: number,
    @Request() req: any,
  ) {
    return this.staffService.findAttendanceByStaff(
      staffId, req.user.id,
      month ? Number(month) : undefined,
      year ? Number(year) : undefined,
    );
  }

  @Post(':id/salary/calculate')
  calculateSalary(
    @Param('id') staffId: string,
    @Body('month') month: number,
    @Body('year') year: number,
    @Request() req: any,
  ) {
    return this.staffService.calculateSalary(staffId, month, year, req.user.id);
  }

  @Get(':id/salary')
  findSalaries(@Param('id') staffId: string, @Request() req: any) {
    return this.staffService.findSalariesByStaff(staffId, req.user.id);
  }

  @Patch('salary/:salaryId/pay')
  paySalary(
    @Param('salaryId') salaryId: string,
    @Body('paid_date') paidDate: string,
    @Request() req: any,
  ) {
    return this.staffService.paySalary(salaryId, req.user.id, paidDate);
  }
}
