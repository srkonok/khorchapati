import { Repository } from 'typeorm';
import { Document } from '../entities/document.entity';
import { FamiliesService } from '../../families/services/families.service';
import { StorageProvider } from '../../common/storage.provider';
import { StorageService } from '../../storage/storage.service';
export declare class DocumentsService {
    private documentsRepository;
    private familiesService;
    private storageProvider;
    private storageUsageService;
    constructor(documentsRepository: Repository<Document>, familiesService: FamiliesService, storageProvider: StorageProvider, storageUsageService: StorageService);
    private verifyAccess;
    uploadDocument(file: Express.Multer.File, body: {
        family_id: string;
        linked_type?: string;
        linked_id?: string;
        document_type?: string;
        expiry_date?: string;
    }, userId: string): Promise<Document>;
    findByFamily(familyId: string, userId: string): Promise<Document[]>;
    findById(id: string, userId: string): Promise<Document>;
    deleteDocument(id: string, userId: string): Promise<{
        success: boolean;
    }>;
    createDocument(createDocumentDto: any, userId: string): Promise<Document[]>;
}
