import { Inject, Injectable } from '@nestjs/common';
import {
  parseFileReference,
  type FileStorageService,
} from '../../../files/domain/services/file-storage.service';
import { StoredFileNotFoundError } from '../../../files/domain/errors/stored-file-not-found.error';
import type { QuotationRepository } from '../../domain/repositories/quotation.repository';
import type { OdcViewer } from '../../domain/repositories/purchase-order.repository';
import { GetOdcUseCase } from './get-odc.usecase';
@Injectable()
export class GetQuotationsUseCase {
  constructor(
    private readonly getOrder: GetOdcUseCase,
    @Inject('QuotationRepository')
    private readonly quotations: QuotationRepository,
    @Inject('FileStorageService') private readonly storage: FileStorageService,
  ) {}
  async list(id: string, viewer: OdcViewer) {
    await this.getOrder.execute(id, viewer);
    return this.quotations.list(id);
  }
  async file(id: string, quotationId: string, viewer: OdcViewer) {
    await this.getOrder.execute(id, viewer);
    const reference = await this.quotations.reference(id, quotationId);
    if (!reference) throw new StoredFileNotFoundError();
    return this.storage.getSignedUrl(parseFileReference(reference));
  }
}
