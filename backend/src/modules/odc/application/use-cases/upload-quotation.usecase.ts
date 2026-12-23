import { createHash } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import { FileStorageUnavailableError } from '../../../files/domain/errors/file-storage-unavailable.error';
import {
  serializeFileReference,
  type FileStorageService,
} from '../../../files/domain/services/file-storage.service';
import type {
  OdcActor,
  PurchaseOrder,
} from '../../domain/entities/purchase-order.entity';
import { OdcNotFoundError } from '../../domain/errors/odc-not-found.error';
import { OdcAccessDeniedError } from '../../domain/errors/odc-access-denied.error';
import { InvalidStatusTransitionError } from '../../domain/errors/invalid-status-transition.error';
import type { PurchaseOrderRepository } from '../../domain/repositories/purchase-order.repository';
import type { QuotationRepository } from '../../domain/repositories/quotation.repository';
import { recoverFileUpload } from '../recover-file-upload';

function checkQuotationCreator(
  order: PurchaseOrder | null,
  id: string,
  actor: OdcActor,
): asserts order is PurchaseOrder {
  if (!order) throw new OdcNotFoundError(id);
  if (actor.role !== 'DIRECTOR_OPS' || order.createdById !== actor.userId)
    throw new OdcAccessDeniedError(
      'Solo el creador puede modificar cotizaciones.',
    );
}

function editable(order: PurchaseOrder) {
  return order.status === 'BORRADOR' || order.status === 'RECHAZADA';
}

export function checkQuotationEdit(
  order: PurchaseOrder | null,
  id: string,
  actor: OdcActor,
): asserts order is PurchaseOrder {
  checkQuotationCreator(order, id, actor);
  if (!editable(order))
    throw new InvalidStatusTransitionError('quotation', order.status);
}
@Injectable()
export class UploadQuotationUseCase {
  constructor(
    @Inject('PurchaseOrderRepository')
    private readonly orders: PurchaseOrderRepository,
    @Inject('QuotationRepository')
    private readonly quotations: QuotationRepository,
    @Inject('FileStorageService') private readonly storage: FileStorageService,
  ) {}
  async execute(
    id: string,
    actor: OdcActor,
    input: {
      operationId: string;
      name: string;
      buffer: Buffer;
      mimeType: string;
    },
  ) {
    const order = await this.orders.findById(id);
    checkQuotationCreator(order, id, actor);
    const name =
      input.name
        .split(/[\\/]/)
        .pop()
        ?.replace(/[\p{Cc}\p{Cf}]/gu, '')
        .trim()
        .slice(0, 255) || 'Cotización';
    const folder = `odc/${order.odcNumber}/quotations`;
    const digest = createHash('sha256')
      .update(JSON.stringify([name, input.mimeType]))
      .update(input.buffer)
      .digest('hex');
    if (!editable(order)) {
      const saved = await this.quotations.findConfirmed(
        order,
        input.operationId,
        digest,
      );
      if (saved) return saved;
      throw new InvalidStatusTransitionError('quotation', order.status);
    }
    const reservation = await this.quotations.prepare(
      order,
      input.operationId,
      digest,
      folder,
    );
    if ('saved' in reservation) return reservation.saved;
    const { ticket } = reservation;
    let uploadConfirmed = false;
    try {
      const file = await this.storage.upload({
        folder,
        buffer: input.buffer,
        mimeType: input.mimeType,
        publicId: ticket.publicId,
        uploadToken: ticket.id,
      });
      uploadConfirmed = true;
      if (
        file.publicId !== ticket.publicId ||
        file.resourceType !== 'image' ||
        !['pdf', 'jpg', 'jpeg', 'png'].includes(file.format)
      )
        throw new FileStorageUnavailableError();
      return await this.quotations.associate(
        order,
        ticket,
        name,
        serializeFileReference(file),
      );
    } catch (error) {
      await recoverFileUpload(this.orders, this.storage, ticket.id, {
        immediate: true,
        uploadConfirmed,
      });
      throw error;
    }
  }
}
