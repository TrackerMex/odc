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
  async findConfirmed(
    order: PurchaseOrder,
    operationId: string,
    digest: string,
  ) {
    const row = await this.source.manager
      .createQueryBuilder(QuotationOrmEntity, 'q')
      .innerJoin(
        OdcFileUploadOrmEntity,
        'ticket',
        'ticket.id = q.ticketId AND ticket.quotationId = q.id AND ticket.orderId = q.orderId',
      )
      .select(['q.id', 'q.name'])
      .where('q.orderId = :orderId AND ticket.actorId = :actorId', {
        orderId: order.id,
        actorId: order.createdById,
      })
      .andWhere(
        'ticket.operationId = :operationId AND ticket.digest = :digest',
        {
          operationId,
          digest,
        },
      )
      .andWhere("ticket.state = 'associated' AND ticket.field = 'quotation'")
      .getOne();
    return row && { id: row.id, name: row.name };
  }
  prepare(
    order: PurchaseOrder,
    operationId: string,
    digest: string,
    folder: string,
  ): ReturnType<QuotationRepository['prepare']> {
    return this.source.transaction(async (manager) => {
      const orderId = order.id!,
        actorId = order.createdById;
      // Serialize reservations only. Never hold the order lock during provider IO.
      const current = await manager.findOne(PurchaseOrderOrmEntity, {
        where: { id: orderId, createdById: actorId },
        lock: { mode: 'pessimistic_write' },
      });
      const previous = await manager.find(OdcFileUploadOrmEntity, {
        where: { orderId, actorId, operationId },
      });
      for (const job of previous) {
        if (job.digest !== digest || job.state === 'pending')
          throw new OdcConcurrentUpdateError();
        // Keep the committed UUID as a tombstone even after removal.
        if (job.quotationId) {
          const row = await manager.findOneBy(QuotationOrmEntity, {
            id: job.quotationId,
            orderId,
            ticketId: job.id,
          });
          if (!row) throw new OdcConcurrentUpdateError();
          return { saved: { id: row.id, name: row.name } };
        }
      }
      if (
        !current ||
        current.version !== order.version ||
        current.status !== order.status
      )
        throw new OdcConcurrentUpdateError();
      const id = randomUUID();
      const ticket = manager.create(OdcFileUploadOrmEntity, {
        id,
        orderId,
        actorId,
        operationId,
        digest,
        expectedVersion: order.version,
        field: 'quotation',
        publicId: folder + '/' + id,
        state: 'pending',
        uploadConfirmed: false,
        nextAttemptAt: new Date(Date.now() + 600000),
      });
      await manager.insert(OdcFileUploadOrmEntity, ticket);
      return { ticket };
    });
  }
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
      const id = randomUUID();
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
        { state: 'associated', uploadConfirmed: true, quotationId: id },
      );
      if (result.affected !== 1) throw new OdcConcurrentUpdateError();
      await advanceVersion(manager, order);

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
