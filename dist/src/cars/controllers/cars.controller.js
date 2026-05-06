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
exports.CarsController = void 0;
const common_1 = require("@nestjs/common");
const cars_service_1 = require("../services/cars.service");
const jwt_auth_guard_1 = require("../../auth/guards/jwt-auth.guard");
let CarsController = class CarsController {
    carsService;
    constructor(carsService) {
        this.carsService = carsService;
    }
    create(body, req) {
        return this.carsService.createCar(body, req.user.id);
    }
    findByFamily(familyId, req) {
        return this.carsService.findCarsByFamily(familyId, req.user.id);
    }
    findFuelLogsByFamily(familyId, req) {
        return this.carsService.findFuelLogsByFamily(familyId, req.user.id);
    }
    getFuelSummary(familyId, req) {
        return this.carsService.getFuelSummary(familyId, req.user.id);
    }
    findOne(id, req) {
        return this.carsService.findCarById(id, req.user.id);
    }
    update(id, body, req) {
        return this.carsService.updateCar(id, body, req.user.id);
    }
    remove(id, req) {
        return this.carsService.deleteCar(id, req.user.id);
    }
    addFuelLog(body, req) {
        return this.carsService.addFuelLog(body, req.user.id);
    }
    findFuelLogsByCar(carId, req) {
        return this.carsService.findFuelLogsByCar(carId, req.user.id);
    }
};
exports.CarsController = CarsController;
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], CarsController.prototype, "create", null);
__decorate([
    (0, common_1.Get)('family/:familyId'),
    __param(0, (0, common_1.Param)('familyId')),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], CarsController.prototype, "findByFamily", null);
__decorate([
    (0, common_1.Get)('family/:familyId/fuel-logs'),
    __param(0, (0, common_1.Param)('familyId')),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], CarsController.prototype, "findFuelLogsByFamily", null);
__decorate([
    (0, common_1.Get)('family/:familyId/fuel-summary'),
    __param(0, (0, common_1.Param)('familyId')),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], CarsController.prototype, "getFuelSummary", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], CarsController.prototype, "findOne", null);
__decorate([
    (0, common_1.Patch)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", void 0)
], CarsController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], CarsController.prototype, "remove", null);
__decorate([
    (0, common_1.Post)('fuel'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], CarsController.prototype, "addFuelLog", null);
__decorate([
    (0, common_1.Get)(':carId/fuel-logs'),
    __param(0, (0, common_1.Param)('carId')),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], CarsController.prototype, "findFuelLogsByCar", null);
exports.CarsController = CarsController = __decorate([
    (0, common_1.Controller)('cars'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [cars_service_1.CarsService])
], CarsController);
//# sourceMappingURL=cars.controller.js.map