import { Controller, Post, Get, Patch, Delete, Body, Param, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { FamiliesService } from '../services/families.service';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { CreateFamilyDto } from '../dto/family.dto';

@ApiTags('Families')
@ApiBearerAuth()
@Controller('families')
@UseGuards(JwtAuthGuard)
export class FamiliesController {
  constructor(private familiesService: FamiliesService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new family' })
  create(@Body() body: CreateFamilyDto, @Request() req: any) {
    return this.familiesService.create(body, req.user.id);
  }

  @Get()
  findAll(@Request() req: any) {
    return this.familiesService.findByUser(req.user.id);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @Request() req: any) {
    return this.familiesService.findById(id, req.user.id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() body: any, @Request() req: any) {
    return this.familiesService.update(id, body, req.user.id);
  }

  @Get(':id/members')
  getMembers(@Param('id') id: string, @Request() req: any) {
    return this.familiesService.getMembers(id, req.user.id);
  }

  @Post(':id/members')
  addMember(
    @Param('id') id: string,
    @Body('user_id') memberUserId: string,
    @Body('role') role: string,
    @Request() req: any,
  ) {
    return this.familiesService.addMember(id, memberUserId, role, req.user.id);
  }

  @Delete(':id/members/:memberId')
  removeMember(
    @Param('id') id: string,
    @Param('memberId') memberId: string,
    @Request() req: any,
  ) {
    return this.familiesService.removeMember(id, memberId, req.user.id);
  }
}
