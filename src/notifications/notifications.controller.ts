import { Controller, Get, Patch, Delete, Param, UseGuards, Request } from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('notifications')
@UseGuards(JwtAuthGuard)
export class NotificationsController {
  constructor(private notificationsService: NotificationsService) {}

  @Get('family/:familyId')
  findByFamily(@Param('familyId') familyId: string, @Request() req: any) {
    return this.notificationsService.findByUser(familyId, req.user.id);
  }

  @Get('family/:familyId/unread-count')
  getUnreadCount(@Param('familyId') familyId: string, @Request() req: any) {
    return this.notificationsService.getUnreadCount(familyId, req.user.id);
  }

  @Patch(':id/read')
  markAsRead(@Param('id') id: string, @Request() req: any) {
    return this.notificationsService.markAsRead(id, req.user.id);
  }

  @Patch('family/:familyId/read-all')
  markAllAsRead(@Param('familyId') familyId: string, @Request() req: any) {
    return this.notificationsService.markAllAsRead(familyId, req.user.id);
  }

  @Delete(':id')
  deleteNotification(@Param('id') id: string, @Request() req: any) {
    return this.notificationsService.deleteNotification(id, req.user.id);
  }
}
