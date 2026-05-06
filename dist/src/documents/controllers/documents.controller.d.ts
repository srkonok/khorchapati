import { DocumentsService } from '../services/documents.service';
export declare class DocumentsController {
    private documentsService;
    constructor(documentsService: DocumentsService);
    uploadFile(file: Express.Multer.File, body: any, req: any): Promise<import("../entities/document.entity").Document>;
    findByFamily(familyId: string, req: any): Promise<import("../entities/document.entity").Document[]>;
    findOne(id: string, req: any): Promise<import("../entities/document.entity").Document>;
    remove(id: string, req: any): Promise<{
        success: boolean;
    }>;
    create(body: any, req: any): Promise<import("../entities/document.entity").Document[]>;
}
