import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'
import { Document } from './document.entity'
import { DocumentsController } from './documents.controller'
import { DocumentsService } from './documents.service'
import { LocalStorageService } from './storage/local-storage.service'
import { STORAGE_TOKEN } from './storage/storage.interface'

@Module({
  imports: [TypeOrmModule.forFeature([Document])],
  controllers: [DocumentsController],
  providers: [
    DocumentsService,
    LocalStorageService,
    { provide: STORAGE_TOKEN, useExisting: LocalStorageService },
  ],
  exports: [DocumentsService],
})
export class DocumentsModule {}
