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
exports.BillsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const bill_entity_1 = require("../entities/bill.entity");
const families_service_1 = require("../../families/services/families.service");
let BillsService = class BillsService {
    billsRepository;
    familiesService;
    constructor(billsRepository, familiesService) {
        this.billsRepository = billsRepository;
        this.familiesService = familiesService;
    }
    async verifyFamilyAccess(familyId, userId) {
        const families = await this.familiesService.findByUser(userId);
        if (!families.some(f => f.id === familyId)) {
            throw new Error('Unauthorized family access');
        }
    }
    async createBill(createBillDto, userId) {
        await this.verifyFamilyAccess(createBillDto.family_id, userId);
        return this.billsRepository.save(this.billsRepository.create(createBillDto));
    }
    async findBillsByFamily(familyId, userId) {
        await this.verifyFamilyAccess(familyId, userId);
        return this.billsRepository.find({
            where: { family_id: familyId },
            order: { due_date: 'ASC' },
        });
    }
    async findById(id, userId) {
        const bill = await this.billsRepository.findOne({ where: { id } });
        if (!bill)
            throw new common_1.NotFoundException('Bill not found');
        await this.verifyFamilyAccess(bill.family_id, userId);
        return bill;
    }
    async updateBill(id, updateDto, userId) {
        const bill = await this.findById(id, userId);
        Object.assign(bill, updateDto);
        return this.billsRepository.save(bill);
    }
    async deleteBill(id, userId) {
        const bill = await this.findById(id, userId);
        await this.billsRepository.remove(bill);
        return { success: true };
    }
    async markAsPaid(billId, userId, paymentMethod) {
        const bill = await this.findById(billId, userId);
        bill.status = 'paid';
        bill.paid_date = new Date();
        if (paymentMethod)
            bill.payment_method = paymentMethod;
        return this.billsRepository.save(bill);
    }
};
exports.BillsService = BillsService;
exports.BillsService = BillsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(bill_entity_1.Bill)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        families_service_1.FamiliesService])
], BillsService);
//# sourceMappingURL=bills.service.js.map