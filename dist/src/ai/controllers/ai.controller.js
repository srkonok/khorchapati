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
exports.AiController = void 0;
const common_1 = require("@nestjs/common");
const ai_service_1 = require("../services/ai.service");
const ai_rule_engine_service_1 = require("../services/ai-rule-engine.service");
const typeorm_1 = require("@nestjs/typeorm");
const ai_alert_entity_1 = require("../entities/ai-alert.entity");
const typeorm_2 = require("typeorm");
const jwt_auth_guard_1 = require("../../auth/guards/jwt-auth.guard");
let AiController = class AiController {
    aiService;
    aiRuleEngineService;
    alertRepo;
    constructor(aiService, aiRuleEngineService, alertRepo) {
        this.aiService = aiService;
        this.aiRuleEngineService = aiRuleEngineService;
        this.alertRepo = alertRepo;
    }
    canISpend(familyId, requestedAmount, req) {
        return this.aiService.canISpend(familyId, requestedAmount, req.user.id);
    }
    getAlerts(familyId) {
        return this.alertRepo.find({
            where: { family_id: familyId },
            order: { created_at: 'DESC' },
            take: 50,
        });
    }
    getNewAlerts(familyId) {
        return this.alertRepo.find({
            where: { family_id: familyId, status: 'new' },
            order: { created_at: 'DESC' },
        });
    }
    markRead(id) {
        return this.alertRepo.update(id, { status: 'read' });
    }
    markResolved(id) {
        return this.alertRepo.update(id, { status: 'resolved' });
    }
    runRules(familyId) {
        return this.aiRuleEngineService.runAllRules(familyId);
    }
};
exports.AiController = AiController;
__decorate([
    (0, common_1.Post)('can-i-spend'),
    __param(0, (0, common_1.Body)('family_id')),
    __param(1, (0, common_1.Body)('requested_amount')),
    __param(2, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number, Object]),
    __metadata("design:returntype", void 0)
], AiController.prototype, "canISpend", null);
__decorate([
    (0, common_1.Get)('alerts/family/:familyId'),
    __param(0, (0, common_1.Param)('familyId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AiController.prototype, "getAlerts", null);
__decorate([
    (0, common_1.Get)('alerts/family/:familyId/new'),
    __param(0, (0, common_1.Param)('familyId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AiController.prototype, "getNewAlerts", null);
__decorate([
    (0, common_1.Patch)('alerts/:id/read'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AiController.prototype, "markRead", null);
__decorate([
    (0, common_1.Patch)('alerts/:id/resolve'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AiController.prototype, "markResolved", null);
__decorate([
    (0, common_1.Post)('run-rules/family/:familyId'),
    __param(0, (0, common_1.Param)('familyId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AiController.prototype, "runRules", null);
exports.AiController = AiController = __decorate([
    (0, common_1.Controller)('ai'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(2, (0, typeorm_1.InjectRepository)(ai_alert_entity_1.AiAlert)),
    __metadata("design:paramtypes", [ai_service_1.AiService,
        ai_rule_engine_service_1.AiRuleEngineService,
        typeorm_2.Repository])
], AiController);
//# sourceMappingURL=ai.controller.js.map