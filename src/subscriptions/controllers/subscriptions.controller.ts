import { Controller, Post, Get, Patch, Param, UseGuards, Request } from '@nestjs/common';
import { SubscriptionsService } from '../services/subscriptions.service';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';

@Controller('subscriptions')
@UseGuards(JwtAuthGuard)
export class SubscriptionsController {
  constructor(private subscriptionsService: SubscriptionsService) {}

  @Get('family/:familyId')
  findByFamily(@Param('familyId') familyId: string, @Request() req: any) {
    return this.subscriptionsService.findByFamily(familyId, req.user.id);
  }

  @Post('family/:familyId/upgrade/launch-pack')
  upgradeToLaunchPack(@Param('familyId') familyId: string, @Request() req: any) {
    return this.subscriptionsService.upgradeToLaunchPack(familyId, req.user.id);
  }

  @Post('family/:familyId/upgrade/monthly')
  upgradeToMonthly(@Param('familyId') familyId: string, @Request() req: any) {
    return this.subscriptionsService.upgradeToMonthly(familyId, req.user.id);
  }

  @Post('family/:familyId/upgrade/yearly')
  upgradeToYearly(@Param('familyId') familyId: string, @Request() req: any) {
    return this.subscriptionsService.upgradeToYearly(familyId, req.user.id);
  }

  @Patch('family/:familyId/cancel')
  cancel(@Param('familyId') familyId: string, @Request() req: any) {
    return this.subscriptionsService.cancel(familyId, req.user.id);
  }
}
