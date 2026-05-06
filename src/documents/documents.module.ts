import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DocumentsService } from './services/documents.service';
import { DocumentsController } from './controllers/documents.controller';
import { Document } from './entities/document.entity';
import { FamiliesModule } from '../families/families.module';
import { StorageModule } from '../storage/storage.module';
import { StorageProvider } from '../common/storage.provider';

@Module({
  imports: [
    TypeOrmModule.forFeature([Document]),
    FamiliesModule,
    StorageModule,
  ],
  providers: [DocumentsService, StorageProvider],
  controllers: [DocumentsController],
  exports: [DocumentsService],
})
export class DocumentsModule {}
