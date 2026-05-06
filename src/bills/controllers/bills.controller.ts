import { Controller, Post, Get, Body, Param, UseGuards, Request, Patch, Delete } from '@nestjs/common';
import { BillsService } from '../services/bills.service';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';

@Controller('bills')
@UseGuards(JwtAuthGuard)
export class BillsController {
  constructor(private billsService: BillsService) {}

  @Post()
  create(@Body() body: any, @Request() req: any) {
    return this.billsService.createBill(body, req.user.id);
  }

  @Get('family/:familyId')
  findByFamily(@Param('familyId') familyId: string, @Request() req: any) {
    return this.billsService.findBillsByFamily(familyId, req.user.id);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @Request() req: any) {
    return this.billsService.findById(id, req.user.id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() body: any, @Request() req: any) {
    return this.billsService.updateBill(id, body, req.user.id);
  }

  @Patch(':id/pay')
  markAsPaid(
    @Param('id') id: string,
    @Body('payment_method') paymentMethod: string,
    @Request() req: any,
  ) {
    return this.billsService.markAsPaid(id, req.user.id, paymentMethod);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @Request() req: any) {
    return this.billsService.deleteBill(id, req.user.id);
  }
}
