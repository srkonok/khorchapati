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
Object.defineProperty(exports, "__esModule", { value: true });
exports.StaffSalary = void 0;
const typeorm_1 = require("typeorm");
let StaffSalary = class StaffSalary {
    id;
    staff_id;
    family_id;
    month;
    year;
    base_salary;
    advance_paid;
    bonus;
    deduction;
    overtime;
    final_payable;
    paid_status;
    paid_date;
    created_at;
    updated_at;
};
exports.StaffSalary = StaffSalary;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], StaffSalary.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], StaffSalary.prototype, "staff_id", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], StaffSalary.prototype, "family_id", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", Number)
], StaffSalary.prototype, "month", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", Number)
], StaffSalary.prototype, "year", void 0);
__decorate([
    (0, typeorm_1.Column)('numeric'),
    __metadata("design:type", Number)
], StaffSalary.prototype, "base_salary", void 0);
__decorate([
    (0, typeorm_1.Column)('numeric', { default: 0 }),
    __metadata("design:type", Number)
], StaffSalary.prototype, "advance_paid", void 0);
__decorate([
    (0, typeorm_1.Column)('numeric', { default: 0 }),
    __metadata("design:type", Number)
], StaffSalary.prototype, "bonus", void 0);
__decorate([
    (0, typeorm_1.Column)('numeric', { default: 0 }),
    __metadata("design:type", Number)
], StaffSalary.prototype, "deduction", void 0);
__decorate([
    (0, typeorm_1.Column)('numeric', { default: 0 }),
    __metadata("design:type", Number)
], StaffSalary.prototype, "overtime", void 0);
__decorate([
    (0, typeorm_1.Column)('numeric'),
    __metadata("design:type", Number)
], StaffSalary.prototype, "final_payable", void 0);
__decorate([
    (0, typeorm_1.Column)({ default: 'unpaid' }),
    __metadata("design:type", String)
], StaffSalary.prototype, "paid_status", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'date', nullable: true }),
    __metadata("design:type", Date)
], StaffSalary.prototype, "paid_date", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], StaffSalary.prototype, "created_at", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)(),
    __metadata("design:type", Date)
], StaffSalary.prototype, "updated_at", void 0);
exports.StaffSalary = StaffSalary = __decorate([
    (0, typeorm_1.Entity)('staff_salary')
], StaffSalary);
//# sourceMappingURL=staff-salary.entity.js.map