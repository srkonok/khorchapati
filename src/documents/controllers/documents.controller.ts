import {
  Controller, Post, Get, Delete, Param, Body, UseGuards, Request,
  UseInterceptors, UploadedFile, ParseFilePipe, MaxFileSizeValidator,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { DocumentsService } from '../services/documents.service';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB per file

@Controller('documents')
@UseGuards(JwtAuthGuard)
export class DocumentsController {
  constructor(private documentsService: DocumentsService) {}

  @Post('upload')
  @UseInterceptors(FileInterceptor('file', { storage: memoryStorage() }))
  uploadFile(
    @UploadedFile(new ParseFilePipe({ validators: [new MaxFileSizeValidator({ maxSize: MAX_FILE_SIZE })] }))
    file: Express.Multer.File,
    @Body() body: any,
    @Request() req: any,
  ) {
    return this.documentsService.uploadDocument(file, body, req.user.id);
  }

  @Get('family/:familyId')
  findByFamily(@Param('familyId') familyId: string, @Request() req: any) {
    return this.documentsService.findByFamily(familyId, req.user.id);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @Request() req: any) {
    return this.documentsService.findById(id, req.user.id);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @Request() req: any) {
    return this.documentsService.deleteDocument(id, req.user.id);
  }

  // Metadata-only create (no file, for linking external URLs)
  @Post()
  create(@Body() body: any, @Request() req: any) {
    return this.documentsService.createDocument(body, req.user.id);
  }
}
