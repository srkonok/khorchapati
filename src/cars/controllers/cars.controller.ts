import { Controller, Post, Get, Patch, Delete, Body, Param, UseGuards, Request } from '@nestjs/common';
import { CarsService } from '../services/cars.service';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';

@Controller('cars')
@UseGuards(JwtAuthGuard)
export class CarsController {
  constructor(private carsService: CarsService) {}

  @Post()
  create(@Body() body: any, @Request() req: any) {
    return this.carsService.createCar(body, req.user.id);
  }

  @Get('family/:familyId')
  findByFamily(@Param('familyId') familyId: string, @Request() req: any) {
    return this.carsService.findCarsByFamily(familyId, req.user.id);
  }

  @Get('family/:familyId/fuel-logs')
  findFuelLogsByFamily(@Param('familyId') familyId: string, @Request() req: any) {
    return this.carsService.findFuelLogsByFamily(familyId, req.user.id);
  }

  @Get('family/:familyId/fuel-summary')
  getFuelSummary(@Param('familyId') familyId: string, @Request() req: any) {
    return this.carsService.getFuelSummary(familyId, req.user.id);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @Request() req: any) {
    return this.carsService.findCarById(id, req.user.id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() body: any, @Request() req: any) {
    return this.carsService.updateCar(id, body, req.user.id);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @Request() req: any) {
    return this.carsService.deleteCar(id, req.user.id);
  }

  @Post('fuel')
  addFuelLog(@Body() body: any, @Request() req: any) {
    return this.carsService.addFuelLog(body, req.user.id);
  }

  @Get(':carId/fuel-logs')
  findFuelLogsByCar(@Param('carId') carId: string, @Request() req: any) {
    return this.carsService.findFuelLogsByCar(carId, req.user.id);
  }
}
