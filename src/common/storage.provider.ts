import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as path from 'path';
import * as fs from 'fs';

export interface UploadResult {
  file_url: string;
  file_name: string;
  file_size_bytes: number;
  mime_type: string;
}

@Injectable()
export class StorageProvider {
  private readonly uploadDir: string;
  private readonly baseUrl: string;

  constructor(private configService: ConfigService) {
    this.uploadDir = this.configService.get<string>('UPLOAD_DIR', './uploads');
    this.baseUrl = this.configService.get<string>('API_BASE_URL', 'http://localhost:3000');
    this.ensureUploadDir();
  }

  private ensureUploadDir() {
    if (!fs.existsSync(this.uploadDir)) {
      fs.mkdirSync(this.uploadDir, { recursive: true });
    }
  }

  async saveFile(file: Express.Multer.File, subdir = 'documents'): Promise<UploadResult> {
    const dir = path.join(this.uploadDir, subdir);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

    const ext = path.extname(file.originalname);
    const safeName = `${Date.now()}-${Math.random().toString(36).slice(2)}${ext}`;
    const filePath = path.join(dir, safeName);

    fs.writeFileSync(filePath, file.buffer);

    const file_url = `${this.baseUrl}/uploads/${subdir}/${safeName}`;

    return {
      file_url,
      file_name: file.originalname,
      file_size_bytes: file.size,
      mime_type: file.mimetype,
    };
  }

  deleteFile(fileUrl: string) {
    try {
      // Extract relative path from URL
      const urlPath = fileUrl.replace(this.baseUrl, '');
      const filePath = path.join(this.uploadDir, '..', urlPath);
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    } catch {
      // Non-fatal — log and continue
    }
  }
}
