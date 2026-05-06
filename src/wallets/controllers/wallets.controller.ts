import { Controller, Post, Get, Patch, Delete, Body, Param, UseGuards, Request } from '@nestjs/common';
import { WalletsService } from '../services/wallets.service';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';

@Controller('wallets')
@UseGuards(JwtAuthGuard)
export class WalletsController {
  constructor(private walletsService: WalletsService) {}

  @Post()
  create(@Body() body: any, @Request() req: any) {
    return this.walletsService.create(body, req.user.id);
  }

  @Get('family/:familyId')
  findByFamily(@Param('familyId') familyId: string, @Request() req: any) {
    return this.walletsService.findByFamily(familyId, req.user.id);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @Request() req: any) {
    return this.walletsService.findById(id, req.user.id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() body: any, @Request() req: any) {
    return this.walletsService.update(id, body, req.user.id);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @Request() req: any) {
    return this.walletsService.remove(id, req.user.id);
  }
}
