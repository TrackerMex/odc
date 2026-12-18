import { parseFileReference } from '../../../files/domain/services/file-storage.service';
import { randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { DataSource, EntityManager } from 'typeorm';
import type { PurchaseOrder } from '../../domain/entities/purchase-order.entity';
import { OdcConcurrentUpdateError } from '../../domain/errors/odc-concurrent-update.error';
import type { QuotationRepository } from '../../domain/repositories/quotation.repository';
import type { FileUploadTicket } from '../../domain/repositories/purchase-order.repository';
import { QuotationOrmEntity } from '../entities/quotation.orm-entity';
import { PurchaseOrderOrmEntity } from '../entities/purchase-order.orm-entity';
import { OdcFileUploadOrmEntity } from '../entities/odc-file-upload.orm-entity';

async function advanceVersion(manager: EntityManager, order: PurchaseOrder) {
  const result = await manager.update(
    PurchaseOrderOrmEntity,
    {
      id: order.id!,
      version: order.version,
      status: order.status,
      createdById: order.createdById,
    },
    { version: order.version + 1 },
  );
  if (result.affected !== 1) throw new OdcConcurrentUpdateError();
}
@Injectable()
export class QuotationTypeOrmRepository implements QuotationRepository {
  constructor(private readonly source: DataSource) {}
  async reference(orderId: string, id: string) {
    return (
      (await this.source.manager.findOneBy(QuotationOrmEntity, { orderId, id }))
        ?.reference ?? null
    );
  }
  async list(orderId: string) {
    const rows = await this.source.manager.find(QuotationOrmEntity, {
      select: { id: true, name: true },
      where: { orderId },
      order: { createdAt: 'ASC', id: 'ASC' },
    });
    return rows.map(({ id, name }) => ({ id, name }));
  }
  associate(
    order: PurchaseOrder,
    ticket: FileUploadTicket,
    name: string,
    reference: string,
  ) {
    return this.source.transaction(async (manager) => {
      const result = await manager.update(
        OdcFileUploadOrmEntity,
        {
          id: ticket.id,
          orderId: order.id!,
          expectedVersion: order.version,
          field: 'quotation',
          publicId: ticket.publicId,
          state: 'pending',
        },
        { state: 'associated', uploadConfirmed: true },
      );
      if (result.affected !== 1) throw new OdcConcurrentUpdateError();
      await advanceVersion(manager, order);
      const id = randomUUID();
      await manager.insert(QuotationOrmEntity, {
        id,
        name,
        reference,
        orderId: order.id!,
        ticketId: ticket.id,
      });
      return { id, name };
    });
  }
  remove(order: PurchaseOrder, id: string) {
    return this.source.transaction(async (manager) => {
      const orderId = order.id!;
      const row = await manager.findOneBy(QuotationOrmEntity, { orderId, id });
      if (!row) return null;
      // Reuse the original ownership token. A worker can only see the retry after commit.
      const job = await manager.update(
        OdcFileUploadOrmEntity,
        {
          id: row.ticketId,
          orderId,
          field: 'quotation',
          state: 'associated',
          publicId: parseFileReference(row.reference).publicId,
          uploadConfirmed: true,
        },
        { state: 'retry', nextAttemptAt: new Date() },
      );
      if (job.affected !== 1) throw new OdcConcurrentUpdateError();
      await advanceVersion(manager, order);
      const deleted = await manager.delete(QuotationOrmEntity, {
        orderId,
        id,
        ticketId: row.ticketId,
      });
      if (deleted.affected !== 1) throw new OdcConcurrentUpdateError();
      return row.ticketId;
    });
  }
}
