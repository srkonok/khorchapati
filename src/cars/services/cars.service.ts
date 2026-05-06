import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Car } from '../entities/car.entity';
import { FuelLog } from '../entities/fuel-log.entity';
import { FamiliesService } from '../../families/services/families.service';
import { SubscriptionLimitsService } from '../../subscriptions/services/subscription-limits.service';

@Injectable()
export class CarsService {
  constructor(
    @InjectRepository(Car)
    private carsRepository: Repository<Car>,
    @InjectRepository(FuelLog)
    private fuelLogsRepository: Repository<FuelLog>,
    private familiesService: FamiliesService,
    private subscriptionLimits: SubscriptionLimitsService,
  ) {}

  private async verifyFamilyAccess(familyId: string, userId: string) {
    const families = await this.familiesService.findByUser(userId);
    if (!families.some(f => f.id === familyId)) {
      throw new Error('Unauthorized family access');
    }
  }

  async createCar(createCarDto: any, userId: string) {
    await this.verifyFamilyAccess(createCarDto.family_id, userId);
    await this.subscriptionLimits.enforceCarLimit(createCarDto.family_id);
    return this.carsRepository.save(this.carsRepository.create(createCarDto));
  }

  async findCarsByFamily(familyId: string, userId: string) {
    await this.verifyFamilyAccess(familyId, userId);
    return this.carsRepository.find({ where: { family_id: familyId } });
  }

  async findCarById(id: string, userId: string) {
    const car = await this.carsRepository.findOne({ where: { id } });
    if (!car) throw new NotFoundException('Car not found');
    await this.verifyFamilyAccess(car.family_id, userId);
    return car;
  }

  async updateCar(id: string, updateDto: any, userId: string) {
    const car = await this.findCarById(id, userId);
    Object.assign(car, updateDto);
    return this.carsRepository.save(car);
  }

  async deleteCar(id: string, userId: string) {
    const car = await this.findCarById(id, userId);
    await this.carsRepository.remove(car);
    return { success: true };
  }

  async addFuelLog(fuelLogDto: any, userId: string) {
    const car = await this.carsRepository.findOne({ where: { id: fuelLogDto.car_id } });
    if (!car) throw new NotFoundException('Car not found');
    await this.verifyFamilyAccess(car.family_id, userId);

    return this.fuelLogsRepository.save(this.fuelLogsRepository.create({
      ...fuelLogDto,
      family_id: car.family_id,
      ai_flag: 'normal', // AI rule engine will update this after analysis
    }));
  }

  async findFuelLogsByFamily(familyId: string, userId: string) {
    await this.verifyFamilyAccess(familyId, userId);
    return this.fuelLogsRepository.find({
      where: { family_id: familyId },
      order: { fuel_date: 'DESC' },
    });
  }

  async findFuelLogsByCar(carId: string, userId: string) {
    const car = await this.carsRepository.findOne({ where: { id: carId } });
    if (!car) throw new NotFoundException('Car not found');
    await this.verifyFamilyAccess(car.family_id, userId);
    return this.fuelLogsRepository.find({
      where: { car_id: carId },
      order: { fuel_date: 'DESC' },
    });
  }

  async getFuelSummary(familyId: string, userId: string) {
    await this.verifyFamilyAccess(familyId, userId);
    const logs = await this.fuelLogsRepository.find({ where: { family_id: familyId } });
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const thisMonth = logs.filter(l => new Date(l.fuel_date) >= monthStart);
    const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const lastMonth = logs.filter(l => {
      const d = new Date(l.fuel_date);
      return d >= lastMonthStart && d < monthStart;
    });

    return {
      this_month: {
        amount_bdt: thisMonth.reduce((s, l) => s + Number(l.amount_bdt), 0),
        litres: thisMonth.reduce((s, l) => s + Number(l.litres || 0), 0),
        fill_ups: thisMonth.length,
        warnings: thisMonth.filter(l => l.ai_flag !== 'normal').length,
      },
      last_month: {
        amount_bdt: lastMonth.reduce((s, l) => s + Number(l.amount_bdt), 0),
        litres: lastMonth.reduce((s, l) => s + Number(l.litres || 0), 0),
        fill_ups: lastMonth.length,
      },
      recent_logs: logs.slice(0, 5),
    };
  }
}
