import { Inject, Injectable } from '@nestjs/common';
import type { FileStorageService } from '../../../files/domain/services/file-storage.service';
import { StoredFileNotFoundError } from '../../../files/domain/errors/stored-file-not-found.error';
import type { OdcActor } from '../../domain/entities/purchase-order.entity';
import type { PurchaseOrderRepository } from '../../domain/repositories/purchase-order.repository';
import type { QuotationRepository } from '../../domain/repositories/quotation.repository';
import { recoverFileUpload } from '../recover-file-upload';
import { checkQuotationEdit } from './upload-quotation.usecase';
@Injectable()
export class RemoveQuotationUseCase {
  constructor(
    @Inject('PurchaseOrderRepository')
    private readonly orders: PurchaseOrderRepository,
    @Inject('QuotationRepository')
    private readonly quotations: QuotationRepository,
    @Inject('FileStorageService') private readonly storage: FileStorageService,
  ) {}
  async execute(id: string, quotationId: string, actor: OdcActor) {
    const order = await this.orders.findById(id);
    checkQuotationEdit(order, id, actor);
    const ticket = await this.quotations.remove(order, quotationId);
    if (!ticket) throw new StoredFileNotFoundError();
    await recoverFileUpload(this.orders, this.storage, ticket, {
      immediate: true,
    });
  }
}
