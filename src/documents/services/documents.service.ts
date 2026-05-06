import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Document } from '../entities/document.entity';
import { FamiliesService } from '../../families/services/families.service';
import { StorageProvider } from '../../common/storage.provider';
import { StorageService } from '../../storage/storage.service';

@Injectable()
export class DocumentsService {
  constructor(
    @InjectRepository(Document)
    private documentsRepository: Repository<Document>,
    private familiesService: FamiliesService,
    private storageProvider: StorageProvider,
    private storageUsageService: StorageService,
  ) {}

  private async verifyAccess(familyId: string, userId: string) {
    const families = await this.familiesService.findByUser(userId);
    if (!families.some(f => f.id === familyId)) {
      throw new ForbiddenException('Unauthorized family access');
    }
  }

  async uploadDocument(
    file: Express.Multer.File,
    body: {
      family_id: string;
      linked_type?: string;
      linked_id?: string;
      document_type?: string;
      expiry_date?: string;
    },
    userId: string,
  ) {
    await this.verifyAccess(body.family_id, userId);

    // Check storage quota
    const canUpload = await this.storageUsageService.canUpload(body.family_id, file.size);
    if (!canUpload) {
      throw new ForbiddenException('Storage limit reached. Please upgrade your plan to upload more files.');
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

    // Track storage usage
    await this.storageUsageService.addUsage(body.family_id, file.size);

    return saved;
  }

  async findByFamily(familyId: string, userId: string) {
    await this.verifyAccess(familyId, userId);
    return this.documentsRepository.find({
      where: { family_id: familyId },
      order: { created_at: 'DESC' },
    });
  }

  async findById(id: string, userId: string) {
    const doc = await this.documentsRepository.findOne({ where: { id } });
    if (!doc) throw new NotFoundException('Document not found');
    await this.verifyAccess(doc.family_id, userId);
    return doc;
  }

  async deleteDocument(id: string, userId: string) {
    const doc = await this.findById(id, userId);
    this.storageProvider.deleteFile(doc.file_url);
    await this.storageUsageService.reduceUsage(doc.family_id, doc.file_size_bytes || 0);
    await this.documentsRepository.remove(doc);
    return { success: true };
  }

  // Legacy metadata-only create (without file upload) — kept for backward compat
  async createDocument(createDocumentDto: any, userId: string) {
    await this.verifyAccess(createDocumentDto.family_id, userId);
    return this.documentsRepository.save(this.documentsRepository.create(createDocumentDto));
  }
}
