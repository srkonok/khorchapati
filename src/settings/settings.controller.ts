import { Controller, Get, Post, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { SettingsService } from './settings.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('settings')
@UseGuards(JwtAuthGuard)
export class SettingsController {
  constructor(private settingsService: SettingsService) {}

  @Get('family/:familyId')
  findAll(@Param('familyId') familyId: string) {
    return this.settingsService.findAll(familyId);
  }

  @Post('family/:familyId')
  upsertMany(
    @Param('familyId') familyId: string,
    @Body() settings: Record<string, any>,
  ) {
    return this.settingsService.upsertMany(familyId, settings);
  }

  @Post('family/:familyId/:key')
  set(
    @Param('familyId') familyId: string,
    @Param('key') key: string,
    @Body('value') value: any,
  ) {
    return this.settingsService.set(familyId, key, value);
  }

  @Delete('family/:familyId/:key')
  delete(@Param('familyId') familyId: string, @Param('key') key: string) {
    return this.settingsService.delete(familyId, key);
  }
}
