import { Controller, Post, Get, Patch, Body, Param, UseGuards, Request } from '@nestjs/common';
import { AiService } from '../services/ai.service';
import { AiRuleEngineService } from '../services/ai-rule-engine.service';
import { InjectRepository } from '@nestjs/typeorm';
import { AiAlert } from '../entities/ai-alert.entity';
import { Repository } from 'typeorm';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';

@Controller('ai')
@UseGuards(JwtAuthGuard)
export class AiController {
  constructor(
    private aiService: AiService,
    private aiRuleEngineService: AiRuleEngineService,
    @InjectRepository(AiAlert)
    private alertRepo: Repository<AiAlert>,
  ) {}

  @Post('can-i-spend')
  canISpend(
    @Body('family_id') familyId: string,
    @Body('requested_amount') requestedAmount: number,
    @Request() req: any,
  ) {
    return this.aiService.canISpend(familyId, requestedAmount, req.user.id);
  }

  @Get('alerts/family/:familyId')
  getAlerts(@Param('familyId') familyId: string) {
    return this.alertRepo.find({
      where: { family_id: familyId },
      order: { created_at: 'DESC' },
      take: 50,
    });
  }

  @Get('alerts/family/:familyId/new')
  getNewAlerts(@Param('familyId') familyId: string) {
    return this.alertRepo.find({
      where: { family_id: familyId, status: 'new' },
      order: { created_at: 'DESC' },
    });
  }

  @Patch('alerts/:id/read')
  markRead(@Param('id') id: string) {
    return this.alertRepo.update(id, { status: 'read' });
  }

  @Patch('alerts/:id/resolve')
  markResolved(@Param('id') id: string) {
    return this.alertRepo.update(id, { status: 'resolved' });
  }

  @Post('run-rules/family/:familyId')
  runRules(@Param('familyId') familyId: string) {
    return this.aiRuleEngineService.runAllRules(familyId);
  }
}
