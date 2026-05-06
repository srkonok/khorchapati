import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { RemindersService } from './reminders.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('reminders')
@UseGuards(JwtAuthGuard)
export class RemindersController {
  constructor(private remindersService: RemindersService) {}

  @Post()
  create(@Body() body: any) {
    return this.remindersService.create(body);
  }

  @Get('family/:familyId')
  findByFamily(@Param('familyId') familyId: string) {
    return this.remindersService.findByFamily(familyId);
  }

  @Get('family/:familyId/upcoming')
  findUpcoming(
    @Param('familyId') familyId: string,
    @Query('days') days?: number,
  ) {
    return this.remindersService.findUpcoming(familyId, days ? Number(days) : 7);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() body: any,
    @Request() req: any,
  ) {
    return this.remindersService.update(id, body.family_id, body);
  }

  @Patch(':id/dismiss')
  dismiss(@Param('id') id: string, @Body('family_id') familyId: string) {
    return this.remindersService.dismiss(id, familyId);
  }

  @Delete(':id')
  delete(@Param('id') id: string, @Body('family_id') familyId: string) {
    return this.remindersService.delete(id, familyId);
  }
}
