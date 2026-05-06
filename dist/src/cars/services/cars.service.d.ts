import { Repository } from 'typeorm';
import { Car } from '../entities/car.entity';
import { FuelLog } from '../entities/fuel-log.entity';
import { FamiliesService } from '../../families/services/families.service';
import { SubscriptionLimitsService } from '../../subscriptions/services/subscription-limits.service';
export declare class CarsService {
    private carsRepository;
    private fuelLogsRepository;
    private familiesService;
    private subscriptionLimits;
    constructor(carsRepository: Repository<Car>, fuelLogsRepository: Repository<FuelLog>, familiesService: FamiliesService, subscriptionLimits: SubscriptionLimitsService);
    private verifyFamilyAccess;
    createCar(createCarDto: any, userId: string): Promise<Car[]>;
    findCarsByFamily(familyId: string, userId: string): Promise<Car[]>;
    findCarById(id: string, userId: string): Promise<Car>;
    updateCar(id: string, updateDto: any, userId: string): Promise<Car>;
    deleteCar(id: string, userId: string): Promise<{
        success: boolean;
    }>;
    addFuelLog(fuelLogDto: any, userId: string): Promise<FuelLog[]>;
    findFuelLogsByFamily(familyId: string, userId: string): Promise<FuelLog[]>;
    findFuelLogsByCar(carId: string, userId: string): Promise<FuelLog[]>;
    getFuelSummary(familyId: string, userId: string): Promise<{
        this_month: {
            amount_bdt: number;
            litres: number;
            fill_ups: number;
            warnings: number;
        };
        last_month: {
            amount_bdt: number;
            litres: number;
            fill_ups: number;
        };
        recent_logs: FuelLog[];
    }>;
}
