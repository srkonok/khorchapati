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
exports.DocumentsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const document_entity_1 = require("../entities/document.entity");
const families_service_1 = require("../../families/services/families.service");
const storage_provider_1 = require("../../common/storage.provider");
const storage_service_1 = require("../../storage/storage.service");
let DocumentsService = class DocumentsService {
    documentsRepository;
    familiesService;
    storageProvider;
    storageUsageService;
    constructor(documentsRepository, familiesService, storageProvider, storageUsageService) {
        this.documentsRepository = documentsRepository;
        this.familiesService = familiesService;
        this.storageProvider = storageProvider;
        this.storageUsageService = storageUsageService;
    }
    async verifyAccess(familyId, userId) {
        const families = await this.familiesService.findByUser(userId);
        if (!families.some(f => f.id === familyId)) {
            throw new common_1.ForbiddenException('Unauthorized family access');
        }
    }
    async uploadDocument(file, body, userId) {
        await this.verifyAccess(body.family_id, userId);
        const canUpload = await this.storageUsageService.canUpload(body.family_id, file.size);
        if (!canUpload) {
            throw new common_1.ForbiddenException('Storage limit reached. Please upgrade your plan to upload more files.');
        }
        const result = await this.storageProvider.saveFile(file, 'documents');
        const doc = this.documentsRepository.create({
            family_id: body.family_id,
            linked_type: body.linked_type,
            linked_id: body.linked_id,
            document_type: body.document_type || 'general',
            file_name: result.file_name,
            file_url: result.file_url,
            file_size_bytes: result.file_size_bytes,
            expiry_date: body.expiry_date ? new Date(body.expiry_date) : undefined,
        });
        const saved = await this.documentsRepository.save(doc);
        await this.storageUsageService.addUsage(body.family_id, file.size);
        return saved;
    }
    async findByFamily(familyId, userId) {
        await this.verifyAccess(familyId, userId);
        return this.documentsRepository.find({
            where: { family_id: familyId },
            order: { created_at: 'DESC' },
        });
    }
    async findById(id, userId) {
        const doc = await this.documentsRepository.findOne({ where: { id } });
        if (!doc)
            throw new common_1.NotFoundException('Document not found');
        await this.verifyAccess(doc.family_id, userId);
        return doc;
    }
    async deleteDocument(id, userId) {
        const doc = await this.findById(id, userId);
        this.storageProvider.deleteFile(doc.file_url);
        await this.storageUsageService.reduceUsage(doc.family_id, doc.file_size_bytes || 0);
        await this.documentsRepository.remove(doc);
        return { success: true };
    }
    async createDocument(createDocumentDto, userId) {
        await this.verifyAccess(createDocumentDto.family_id, userId);
        return this.documentsRepository.save(this.documentsRepository.create(createDocumentDto));
    }
};
exports.DocumentsService = DocumentsService;
exports.DocumentsService = DocumentsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(document_entity_1.Document)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        families_service_1.FamiliesService,
        storage_provider_1.StorageProvider,
        storage_service_1.StorageService])
], DocumentsService);
//# sourceMappingURL=documents.service.js.map