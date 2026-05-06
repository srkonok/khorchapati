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
exports.WalletsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const wallet_entity_1 = require("../entities/wallet.entity");
const families_service_1 = require("../../families/services/families.service");
let WalletsService = class WalletsService {
    walletsRepository;
    familiesService;
    constructor(walletsRepository, familiesService) {
        this.walletsRepository = walletsRepository;
        this.familiesService = familiesService;
    }
    async create(createWalletDto, userId) {
        const families = await this.familiesService.findByUser(userId);
        if (!families.some(f => f.id === createWalletDto.family_id)) {
            throw new Error('Unauthorized family access');
        }
        const wallet = this.walletsRepository.create(createWalletDto);
        return this.walletsRepository.save(wallet);
    }
    async findByFamily(familyId, userId) {
        const families = await this.familiesService.findByUser(userId);
        if (!families.some(f => f.id === familyId)) {
            throw new Error('Unauthorized family access');
        }
        return this.walletsRepository.find({ where: { family_id: familyId } });
    }
    async findById(id, userId) {
        const wallet = await this.walletsRepository.findOne({ where: { id } });
        if (!wallet)
            throw new common_1.NotFoundException('Wallet not found');
        const families = await this.familiesService.findByUser(userId);
        if (!families.some(f => f.id === wallet.family_id))
            throw new Error('Unauthorized');
        return wallet;
    }
    async update(id, updateDto, userId) {
        const wallet = await this.findById(id, userId);
        Object.assign(wallet, updateDto);
        return this.walletsRepository.save(wallet);
    }
    async remove(id, userId) {
        const wallet = await this.findById(id, userId);
        await this.walletsRepository.remove(wallet);
        return { success: true };
    }
    async updateBalance(id, amountChange) {
        const wallet = await this.walletsRepository.findOne({ where: { id } });
        if (wallet) {
            wallet.current_balance = Number(wallet.current_balance) + Number(amountChange);
            await this.walletsRepository.save(wallet);
        }
    }
};
exports.WalletsService = WalletsService;
exports.WalletsService = WalletsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(wallet_entity_1.Wallet)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        families_service_1.FamiliesService])
], WalletsService);
//# sourceMappingURL=wallets.service.js.map