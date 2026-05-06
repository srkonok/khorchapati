"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.StaffModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const staff_service_1 = require("./services/staff.service");
const staff_controller_1 = require("./controllers/staff.controller");
const staff_entity_1 = require("./entities/staff.entity");
const staff_attendance_entity_1 = require("./entities/staff-attendance.entity");
const staff_salary_entity_1 = require("./entities/staff-salary.entity");
const families_module_1 = require("../families/families.module");
const subscriptions_module_1 = require("../subscriptions/subscriptions.module");
let StaffModule = class StaffModule {
};
exports.StaffModule = StaffModule;
exports.StaffModule = StaffModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([staff_entity_1.Staff, staff_attendance_entity_1.StaffAttendance, staff_salary_entity_1.StaffSalary]),
            families_module_1.FamiliesModule,
            subscriptions_module_1.SubscriptionsModule,
        ],
        providers: [staff_service_1.StaffService],
        controllers: [staff_controller_1.StaffController],
        exports: [staff_service_1.StaffService],
    })
], StaffModule);
//# sourceMappingURL=staff.module.js.map