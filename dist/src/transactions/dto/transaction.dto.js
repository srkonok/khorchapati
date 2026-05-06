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
exports.CreateTransactionDto = void 0;
const swagger_1 = require("@nestjs/swagger");
class CreateTransactionDto {
    family_id;
    wallet_id;
    category_id;
    amount;
    type;
    description;
    transaction_date;
}
exports.CreateTransactionDto = CreateTransactionDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: '768c85c2-9e9c-4dba-8bb4-ee478ae06c21', description: 'Family ID' }),
    __metadata("design:type", String)
], CreateTransactionDto.prototype, "family_id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '878c85c2-9e9c-4dba-8bb4-ee478ae06c21', description: 'Wallet ID' }),
    __metadata("design:type", String)
], CreateTransactionDto.prototype, "wallet_id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '988c85c2-9e9c-4dba-8bb4-ee478ae06c21', description: 'Category ID' }),
    __metadata("design:type", String)
], CreateTransactionDto.prototype, "category_id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 1200, description: 'Amount in BDT' }),
    __metadata("design:type", Number)
], CreateTransactionDto.prototype, "amount", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'expense', enum: ['income', 'expense'] }),
    __metadata("design:type", String)
], CreateTransactionDto.prototype, "type", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'Daily groceries', required: false }),
    __metadata("design:type", String)
], CreateTransactionDto.prototype, "description", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '2026-05-06T11:38:00Z', required: false }),
    __metadata("design:type", Date)
], CreateTransactionDto.prototype, "transaction_date", void 0);
//# sourceMappingURL=transaction.dto.js.map