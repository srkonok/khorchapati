import { Controller, Post, Get, Patch, Delete, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { BudgetsService } from '../services/budgets.service';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';

@Controller('budgets')
@UseGuards(JwtAuthGuard)
export class BudgetsController {
  constructor(private budgetsService: BudgetsService) {}

  @Post()
  async create(@Body() createBudgetDto: any, @Request() req: any) {
    return this.budgetsService.create(createBudgetDto, req.user.id);
  }

  @Get('family/:familyId')
  findByFamily(
    @Param('familyId') familyId: string,
    @Query('month') month: number,
    @Query('year') year: number,
    @Request() req: any,
  ) {
    const now = new Date();
    return this.budgetsService.findByFamily(
      familyId,
      month ? Number(month) : now.getMonth() + 1,
      year ? Number(year) : now.getFullYear(),
      req.user.id,
    );
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() body: any, @Request() req: any) {
    return this.budgetsService.update(id, body, req.user.id);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @Request() req: any) {
    return this.budgetsService.remove(id, req.user.id);
  }
}
