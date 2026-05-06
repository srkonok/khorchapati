import { CarsService } from '../services/cars.service';
export declare class CarsController {
    private carsService;
    constructor(carsService: CarsService);
    create(body: any, req: any): Promise<import("../entities/car.entity").Car[]>;
    findByFamily(familyId: string, req: any): Promise<import("../entities/car.entity").Car[]>;
    findFuelLogsByFamily(familyId: string, req: any): Promise<import("../entities/fuel-log.entity").FuelLog[]>;
    getFuelSummary(familyId: string, req: any): Promise<{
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
        recent_logs: import("../entities/fuel-log.entity").FuelLog[];
    }>;
    findOne(id: string, req: any): Promise<import("../entities/car.entity").Car>;
    update(id: string, body: any, req: any): Promise<import("../entities/car.entity").Car>;
    remove(id: string, req: any): Promise<{
        success: boolean;
    }>;
    addFuelLog(body: any, req: any): Promise<import("../entities/fuel-log.entity").FuelLog[]>;
    findFuelLogsByCar(carId: string, req: any): Promise<import("../entities/fuel-log.entity").FuelLog[]>;
}
