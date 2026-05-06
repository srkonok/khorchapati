import { ConfigService } from '@nestjs/config';
export interface UploadResult {
    file_url: string;
    file_name: string;
    file_size_bytes: number;
    mime_type: string;
}
export declare class StorageProvider {
    private configService;
    private readonly uploadDir;
    private readonly baseUrl;
    constructor(configService: ConfigService);
    private ensureUploadDir;
    saveFile(file: Express.Multer.File, subdir?: string): Promise<UploadResult>;
    deleteFile(fileUrl: string): void;
}
