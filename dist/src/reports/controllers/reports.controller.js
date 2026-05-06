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
exports.ReportsController = void 0;
const common_1 = require("@nestjs/common");
const reports_service_1 = require("../services/reports.service");
const jwt_auth_guard_1 = require("../../auth/guards/jwt-auth.guard");
let ReportsController = class ReportsController {
    reportsService;
    constructor(reportsService) {
        this.reportsService = reportsService;
    }
    getMonthlyReport(familyId, month, year, req) {
        const now = new Date();
        return this.reportsService.getMonthlyReport(familyId, month ? Number(month) : now.getMonth() + 1, year ? Number(year) : now.getFullYear(), req.user.id);
    }
    getDailySummary(familyId, date, req) {
        const targetDate = date || new Date().toISOString().split('T')[0];
        return this.reportsService.getDailySummary(familyId, targetDate, req.user.id);
    }
    getFuelReport(familyId, month, year, req) {
        const now = new Date();
        return this.reportsService.getFuelReport(familyId, month ? Number(month) : now.getMonth() + 1, year ? Number(year) : now.getFullYear(), req.user.id);
    }
    getBillsDueReport(familyId, req) {
        return this.reportsService.getBillsDueReport(familyId, req.user.id);
    }
    getStaffSalaryReport(familyId, month, year, req) {
        const now = new Date();
        return this.reportsService.getStaffSalaryReport(familyId, month ? Number(month) : now.getMonth() + 1, year ? Number(year) : now.getFullYear(), req.user.id);
    }
    getSavingOpportunities(familyId, req) {
        return this.reportsService.getSavingOpportunities(familyId, req.user.id);
    }
};
exports.ReportsController = ReportsController;
__decorate([
    (0, common_1.Get)('monthly/:familyId'),
    __param(0, (0, common_1.Param)('familyId')),
    __param(1, (0, common_1.Query)('month')),
    __param(2, (0, common_1.Query)('year')),
    __param(3, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number, Number, Object]),
    __metadata("design:returntype", void 0)
], ReportsController.prototype, "getMonthlyReport", null);
__decorate([
    (0, common_1.Get)('daily/:familyId'),
    __param(0, (0, common_1.Param)('familyId')),
    __param(1, (0, common_1.Query)('date')),
    __param(2, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", void 0)
], ReportsController.prototype, "getDailySummary", null);
__decorate([
    (0, common_1.Get)('fuel/:familyId'),
    __param(0, (0, common_1.Param)('familyId')),
    __param(1, (0, common_1.Query)('month')),
    __param(2, (0, common_1.Query)('year')),
    __param(3, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number, Number, Object]),
    __metadata("design:returntype", void 0)
], ReportsController.prototype, "getFuelReport", null);
__decorate([
    (0, common_1.Get)('bills-due/:familyId'),
    __param(0, (0, common_1.Param)('familyId')),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], ReportsController.prototype, "getBillsDueReport", null);
__decorate([
    (0, common_1.Get)('staff-salary/:familyId'),
    __param(0, (0, common_1.Param)('familyId')),
    __param(1, (0, common_1.Query)('month')),
    __param(2, (0, common_1.Query)('year')),
    __param(3, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number, Number, Object]),
    __metadata("design:returntype", void 0)
], ReportsController.prototype, "getStaffSalaryReport", null);
__decorate([
    (0, common_1.Get)('saving-opportunities/:familyId'),
    __param(0, (0, common_1.Param)('familyId')),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], ReportsController.prototype, "getSavingOpportunities", null);
exports.ReportsController = ReportsController = __decorate([
    (0, common_1.Controller)('reports'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [reports_service_1.ReportsService])
], ReportsController);
//# sourceMappingURL=reports.controller.js.map