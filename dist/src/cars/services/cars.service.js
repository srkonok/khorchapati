"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CarsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const car_entity_1 = require("../entities/car.entity");
const fuel_log_entity_1 = require("../entities/fuel-log.entity");
const families_service_1 = require("../../families/services/families.service");
const subscription_limits_service_1 = require("../../subscriptions/services/subscription-limits.service");
let CarsService = class CarsService {
    carsRepository;
    fuelLogsRepository;
    familiesService;
    subscriptionLimits;
    constructor(carsRepository, fuelLogsRepository, familiesService, subscriptionLimits) {
        this.carsRepository = carsRepository;
        this.fuelLogsRepository = fuelLogsRepository;
        this.familiesService = familiesService;
        this.subscriptionLimits = subscriptionLimits;
    }
    async verifyFamilyAccess(familyId, userId) {
        const families = await this.familiesService.findByUser(userId);
        if (!families.some(f => f.id === familyId)) {
            throw new Error('Unauthorized family access');
        }
    }
    async createCar(createCarDto, userId) {
        await this.verifyFamilyAccess(createCarDto.family_id, userId);
        await this.subscriptionLimits.enforceCarLimit(createCarDto.family_id);
        return this.carsRepository.save(this.carsRepository.create(createCarDto));
    }
    async findCarsByFamily(familyId, userId) {
        await this.verifyFamilyAccess(familyId, userId);
        return this.carsRepository.find({ where: { family_id: familyId } });
    }
    async findCarById(id, userId) {
        const car = await this.carsRepository.findOne({ where: { id } });
        if (!car)
            throw new common_1.NotFoundException('Car not found');
        await this.verifyFamilyAccess(car.family_id, userId);
        return car;
    }
    async updateCar(id, updateDto, userId) {
        const car = await this.findCarById(id, userId);
        Object.assign(car, updateDto);
        return this.carsRepository.save(car);
    }
    async deleteCar(id, userId) {
        const car = await this.findCarById(id, userId);
        await this.carsRepository.remove(car);
        return { success: true };
    }
    async addFuelLog(fuelLogDto, userId) {
        const car = await this.carsRepository.findOne({ where: { id: fuelLogDto.car_id } });
        if (!car)
            throw new common_1.NotFoundException('Car not found');
        await this.verifyFamilyAccess(car.family_id, userId);
        return this.fuelLogsRepository.save(this.fuelLogsRepository.create({
            ...fuelLogDto,
            family_id: car.family_id,
            ai_flag: 'normal',
        }));
    }
    async findFuelLogsByFamily(familyId, userId) {
        await this.verifyFamilyAccess(familyId, userId);
        return this.fuelLogsRepository.find({
            where: { family_id: familyId },
            order: { fuel_date: 'DESC' },
        });
    }
    async findFuelLogsByCar(carId, userId) {
        const car = await this.carsRepository.findOne({ where: { id: carId } });
        if (!car)
            throw new common_1.NotFoundException('Car not found');
        await this.verifyFamilyAccess(car.family_id, userId);
        return this.fuelLogsRepository.find({
            where: { car_id: carId },
            order: { fuel_date: 'DESC' },
        });
    }
    async getFuelSummary(familyId, userId) {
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
};
exports.CarsService = CarsService;
exports.CarsService = CarsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(car_entity_1.Car)),
    __param(1, (0, typeorm_1.InjectRepository)(fuel_log_entity_1.FuelLog)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        families_service_1.FamiliesService,
        subscription_limits_service_1.SubscriptionLimitsService])
], CarsService);
//# sourceMappingURL=cars.service.js.map