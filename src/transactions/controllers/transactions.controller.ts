import { Controller, Post, Get, Patch, Delete, Body, Param, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { TransactionsService } from '../services/transactions.service';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { CreateTransactionDto } from '../dto/transaction.dto';
import { Roles } from '../../auth/decorators/roles.decorator';
import { FamilyRole } from '../../auth/enums/role.enum';
import { RolesGuard } from '../../auth/guards/roles.guard';

@ApiTags('Transactions')
@ApiBearerAuth()
@Controller('transactions')
@UseGuards(JwtAuthGuard, RolesGuard)
export class TransactionsController {
  constructor(private transactionsService: TransactionsService) {}

  @Post()
  @Roles(FamilyRole.OWNER, FamilyRole.SPOUSE_MANAGER, FamilyRole.MEMBER)
  @ApiOperation({ summary: 'Create a new transaction (income/expense)' })
  async create(@Body() createTransactionDto: CreateTransactionDto, @Request() req: any) {
    return this.transactionsService.create(createTransactionDto, req.user.id);
  }

  @Get('family/:familyId')
  @Roles(FamilyRole.OWNER, FamilyRole.SPOUSE_MANAGER, FamilyRole.MEMBER, FamilyRole.NRB_VIEWER)
  async findByFamily(@Param('familyId') familyId: string, @Request() req: any) {
    return this.transactionsService.findByFamily(familyId, req.user.id);
  }

  @Get('summary/:familyId')
  getSummary(@Param('familyId') familyId: string, @Request() req: any) {
    return this.transactionsService.getDashboardSummary(familyId, req.user.id);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @Request() req: any) {
    return this.transactionsService.findById(id, req.user.id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() body: any, @Request() req: any) {
    return this.transactionsService.update(id, body, req.user.id);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @Request() req: any) {
    return this.transactionsService.remove(id, req.user.id);
  }
}
