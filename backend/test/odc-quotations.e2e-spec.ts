import { rethrowDomainError } from '../src/modules/odc/infrastructure/controller/odc.controller';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  toOdcResponse,
  toOdcPageResponse,
} from '../src/modules/odc/infrastructure/mappers/odc-response.mapper';
import { SubmitOdcUseCase } from '../src/modules/odc/application/use-cases/submit-odc.usecase';
import { OdcConcurrentUpdateError } from '../src/modules/odc/domain/errors/odc-concurrent-update.error';
import { RemoveQuotationUseCase } from '../src/modules/odc/application/use-cases/remove-quotation.usecase';
import { FileUploadRecoveryWorker } from '../src/modules/odc/infrastructure/file-upload-recovery.worker';
import { InvalidStatusTransitionError } from '../src/modules/odc/domain/errors/invalid-status-transition.error';
import { PurchaseOrderLineItemOrmEntity } from '../src/modules/odc/infrastructure/entities/purchase-order-line-item.orm-entity';
import { QuotationOrmEntity } from '../src/modules/odc/infrastructure/entities/quotation.orm-entity';
import { QuotationTypeOrmRepository } from '../src/modules/odc/infrastructure/repositories/quotation.typeorm.repository';
import { UploadQuotationUseCase } from '../src/modules/odc/application/use-cases/upload-quotation.usecase';
import 'reflect-metadata';
import { randomUUID } from 'node:crypto';
import { DataSource } from 'typeorm';
import { PurchaseOrder } from '../src/modules/odc/domain/entities/purchase-order.entity';
import { OdcStatusHistoryEntry } from '../src/modules/odc/domain/entities/odc-status-history-entry.entity';
import { OdcFileUploadOrmEntity } from '../src/modules/odc/infrastructure/entities/odc-file-upload.orm-entity';
import { OdcStatusHistoryOrmEntity } from '../src/modules/odc/infrastructure/entities/odc-status-history.orm-entity';
import { PurchaseOrderOrmEntity } from '../src/modules/odc/infrastructure/entities/purchase-order.orm-entity';
import { PurchaseOrderTypeOrmRepository } from '../src/modules/odc/infrastructure/repositories/purchase-order.typeorm.repository';
import { UserOrmEntity } from '../src/modules/users/infrastructure/entities/user.orm-entity';
import { UploadFileInput } from '../src/modules/files/domain/services/file-storage.service';

const schema = `odc_test_${randomUUID().replaceAll('-', '')}`;
const actor = { userId: randomUUID(), role: 'DIRECTOR_OPS' as const };
const sources: DataSource[] = [];
let repos: PurchaseOrderTypeOrmRepository[];
let order: PurchaseOrder;
let schemaCreated = false;
beforeAll(async () => {
  const url = process.env.ODC_TEST_DATABASE_URL;
  if (!url) throw new Error('Use isolated verify-postgres-hardening.sh');
  for (let index = 0; index < 2; index++) {
    const source = new DataSource({
      type: 'postgres',
      url,
      schema,
      synchronize: false,
      extra: { max: 2 },
      entities: [
        UserOrmEntity,
        PurchaseOrderLineItemOrmEntity,
        QuotationOrmEntity,
        PurchaseOrderOrmEntity,
        OdcStatusHistoryOrmEntity,
        OdcFileUploadOrmEntity,
      ],
    });
    sources.push(source);
    await source.initialize();
  }
  await sources[0].query(`CREATE SCHEMA "${schema}"`);
  schemaCreated = true;
  await sources[0].synchronize();
  // Exercise production DDL, not just the development ORM schema.
  const runner = sources[0].createQueryRunner();
  try {
    await runner.query(`SET search_path TO "${schema}"`);
    await runner.query('DROP TABLE odc_quotations,odc_file_uploads');
    for (const name of ['038-odc-file-uploads', '042-odc-quotations']) {
      await runner.query(
        readFileSync(
          resolve(__dirname, '../scripts/sql/' + name + '.sql'),
          'utf8',
        ),
      );
    }
  } finally {
    await runner.query('ROLLBACK');
    await runner.query('RESET search_path');
    await runner.release();
  }
  repos = sources.map((s) => new PurchaseOrderTypeOrmRepository(s));
  await sources[0].manager.save(UserOrmEntity, {
    id: actor.userId,
    role: actor.role,
    email: 'recovery@test.invalid',
    passwordHash: 'unused',
    fullName: 'test',
  });
}, 30_000);
afterAll(async () => {
  if (schemaCreated) await sources[0].query(`DROP SCHEMA "${schema}" CASCADE`);
  await Promise.all(
    sources.filter((s) => s.isInitialized).map((s) => s.destroy()),
  );
});
beforeEach(async () => {
  const draft = PurchaseOrder.createDraft(
    {
      description: 'test',
      quantity: 1,
      unit: 'pza',
      unitPriceCents: 100,
      supplier: 'test',
    },
    actor,
  );
  order = await repos[0].create(
    draft.order,
    new OdcStatusHistoryEntry(
      null,
      null,
      null,
      'BORRADOR',
      actor.userId,
      null,
      null,
    ),
  );
});
function files() {
  return {
    getSignedUrl: jest.fn(),
    upload: jest.fn((input: UploadFileInput) =>
      Promise.resolve({
        publicId: input.publicId!,
        resourceType: 'image',
        format: 'pdf',
      }),
    ),
    deleteIfOwned: jest.fn().mockResolvedValue('deleted'),
  };
}
const quotations = (index = 0) =>
  new QuotationTypeOrmRepository(sources[index]);
function upload(
  storage = files(),
  operationId: string = randomUUID(),
  index = 0,
  buffer = Buffer.from('%PDF-'),
) {
  return new UploadQuotationUseCase(
    repos[index],
    quotations(index),
    storage,
  ).execute(order.id!, actor, {
    operationId,
    buffer,
    mimeType: 'application/pdf',
    name: '../Oferta.pdf',
  });
}
describe('R1: multiple quotations on saved orders', () => {
  it.each(['BORRADOR', 'RECHAZADA'] as const)(
    'preserves historic amounts, items and history in %s',
    async (status) => {
      await sources[0].manager.update(
        PurchaseOrderOrmEntity,
        { id: order.id! },
        { status, vatRateBps: 0, vatCents: 0, totalCents: 100 },
      );
      const before = await repos[0].findById(order.id!);
      const list = () => quotations(1).list(order.id!);
      expect(await list()).toEqual([]);
      const first = await upload();
      expect(first).toEqual({
        id: expect.any(String) as unknown,
        name: 'Oferta.pdf',
      });
      expect(await list()).toEqual([first]);
      const second = await upload();
      expect(second.id).not.toBe(first.id);
      expect(await list()).toEqual([first, second]);
      expect(await repos[1].findById(order.id!)).toEqual({
        ...before,
        version: 2,
        quotations: [first, second],
        updatedAt: expect.any(Date) as unknown,
      });
    },
  );
});
describe('R3: quotation ownership', () => {
  it('scopes file lookup to its order and denies other writers', async () => {
    const saved = await upload();
    expect(await quotations().reference(randomUUID(), saved.id)).toBeNull();
    expect(await quotations().reference(order.id!, saved.id)).toContain(
      'cloudinary:v1:',
    );
    const storage = files();
    const add = new UploadQuotationUseCase(repos[0], quotations(), storage);
    for (const viewer of [
      { ...actor, userId: randomUUID() },
      { ...actor, role: 'ADMINISTRACION' as const },
      { ...actor, role: 'DIRECTOR_GENERAL' as const },
    ]) {
      await expect(
        add.execute(order.id!, viewer, {
          operationId: randomUUID(),
          buffer: Buffer.from('%PDF-'),
          mimeType: 'application/pdf',
          name: 'a.pdf',
        }),
      ).rejects.toMatchObject({ name: 'OdcAccessDeniedError' });
    }
    await sources[0].manager.update(
      PurchaseOrderOrmEntity,
      { id: order.id! },
      { status: 'PENDIENTE_ADMIN' },
    );
    await expect(upload(storage)).rejects.toBeInstanceOf(
      InvalidStatusTransitionError,
    );
    expect(storage.upload).not.toHaveBeenCalled();
  });
});
describe('R4: atomic removal and durable cleanup', () => {
  it.each(['BORRADOR', 'RECHAZADA'] as const)(
    'retries owned cleanup after unlink in %s',
    async (status) => {
      await sources[0].manager.update(
        PurchaseOrderOrmEntity,
        { id: order.id! },
        { status, invoiceFile: 'invoice', paymentEvidenceFile: 'receipt' },
      );
      const first = await upload(),
        second = await upload();
      const storage = files();
      const remove = new RemoveQuotationUseCase(
        repos[0],
        quotations(),
        storage,
      );
      await expect(
        remove.execute(order.id!, first.id, { ...actor, userId: randomUUID() }),
      ).rejects.toThrow();
      await expect(
        remove.execute(order.id!, randomUUID(), actor),
      ).rejects.toThrow();
      const row = await sources[0].manager.findOneByOrFail(QuotationOrmEntity, {
        id: first.id,
      });
      storage.deleteIfOwned.mockRejectedValueOnce(new Error('offline'));
      await remove.execute(order.id!, first.id, actor);
      expect(await quotations(1).list(order.id!)).toEqual([second]);
      expect(await quotations().reference(order.id!, first.id)).toBeNull();
      expect(await repos[1].findById(order.id!)).toMatchObject({
        invoiceFile: 'invoice',
        paymentEvidenceFile: 'receipt',
      });
      const jobs = sources[1].getRepository(OdcFileUploadOrmEntity);
      expect(await jobs.findOneBy({ id: row.ticketId })).toMatchObject({
        state: 'retry',
      });
      await jobs.update(row.ticketId, { nextAttemptAt: new Date(0) });
      await new FileUploadRecoveryWorker(repos[1], storage).run();
      expect(await jobs.findOneBy({ id: row.ticketId })).toMatchObject({
        state: 'done',
      });
      expect(storage.deleteIfOwned).toHaveBeenCalledTimes(2);
      expect(storage.deleteIfOwned).toHaveBeenCalledWith({
        uploadToken: row.ticketId,
        publicId: row.reference.split(':').pop(),
      });
    },
  );
  it('rolls back stale removal and protects linked objects even on a retry ticket', async () => {
    const first = await upload();
    await expect(quotations().remove(order, first.id)).rejects.toThrow();
    expect(await quotations().list(order.id!)).toEqual([first]);
    const row = await sources[0].manager.findOneByOrFail(QuotationOrmEntity, {
      id: first.id,
    });
    await sources[0].manager.update(OdcFileUploadOrmEntity, row.ticketId, {
      state: 'retry',
      nextAttemptAt: new Date(0),
    });
    const storage = files();
    await new FileUploadRecoveryWorker(repos[1], storage).run();
    expect(storage.deleteIfOwned).not.toHaveBeenCalled();
    expect(await quotations().reference(order.id!, first.id)).toEqual(
      row.reference,
    );
  });
});
describe('R5: recovery, replay and concurrent writes', () => {
  it('replays an uncertain commit without another upload and rejects changed content or removed operations', async () => {
    const storage = files(),
      key = randomUUID(),
      repo = quotations();
    jest.spyOn(repo, 'associate').mockImplementation(async (...args) => {
      await quotations(1).associate(...args);
      throw new Error('lost response');
    });
    await expect(
      new UploadQuotationUseCase(repos[0], repo, storage).execute(
        order.id!,
        actor,
        {
          operationId: key,
          buffer: Buffer.from('%PDF-'),
          name: 'Oferta.pdf',
          mimeType: 'application/pdf',
        },
      ),
    ).rejects.toThrow('lost response');
    const [saved] = await quotations(1).list(order.id!);
    expect(await upload(storage, key, 1)).toEqual(saved);
    await expect(
      upload(storage, key, 1, Buffer.from('%PDF-other')),
    ).rejects.toBeInstanceOf(OdcConcurrentUpdateError);
    expect(storage.deleteIfOwned).not.toHaveBeenCalled();
    await new RemoveQuotationUseCase(repos[1], quotations(1), storage).execute(
      order.id!,
      saved.id,
      actor,
    );
    await expect(upload(storage, key)).rejects.toBeInstanceOf(
      OdcConcurrentUpdateError,
    );
    expect(storage.upload).toHaveBeenCalledTimes(1);
  });
  it('identifies only the confirmed operation after response loss and submission by another session', async () => {
    const storage = files();
    const key = randomUUID();
    const removedKey = randomUUID();
    const pendingKey = randomUUID();
    const removed = await upload(storage, removedKey);
    await new RemoveQuotationUseCase(repos[0], quotations(), storage).execute(
      order.id!,
      removed.id,
      actor,
    );
    const other = await upload();
    const repo = quotations();
    const input = {
      operationId: key,
      buffer: Buffer.from('%PDF-'),
      name: 'Oferta.pdf',
      mimeType: 'application/pdf',
    };
    jest.spyOn(repo, 'associate').mockImplementationOnce(async (...args) => {
      await quotations().associate(...args);
      throw new Error('lost response');
    });
    const add = new UploadQuotationUseCase(repos[0], repo, storage);
    await expect(add.execute(order.id!, actor, input)).rejects.toThrow(
      'lost response',
    );
    const saved = (await quotations(1).list(order.id!)).find(
      (row) => row.id !== other.id,
    );
    expect(saved?.name).toBe(other.name);
    // Pause another real operation at the provider while the second session submits.
    storage.upload.mockImplementationOnce(async (file) => {
      await new SubmitOdcUseCase(repos[1]).execute(order.id!, actor);
      const before = await repos[1].findById(order.id!);
      const tickets = () =>
        sources[1].manager.countBy(OdcFileUploadOrmEntity, {
          orderId: order.id!,
        });
      const count = await tickets();
      for (const viewer of [
        { ...actor, userId: randomUUID() },
        { ...actor, role: 'ADMINISTRACION' as const },
      ]) {
        await expect(
          add.execute(order.id!, viewer, input).catch(rethrowDomainError),
        ).rejects.toMatchObject({ status: 403 });
      }
      for (const attempt of [
        () => upload(storage),
        () => upload(storage, pendingKey),
        () => upload(storage, removedKey),
        () => upload(storage, key, 0, Buffer.from('%PDF-changed')),
      ]) {
        await expect(attempt().catch(rethrowDomainError)).rejects.toMatchObject(
          {
            status: 409,
          },
        );
      }
      expect(await upload(storage, key)).toEqual(saved);
      expect(await repos[1].findById(order.id!)).toEqual(before);
      expect(await tickets()).toBe(count);
      return { publicId: file.publicId!, resourceType: 'image', format: 'pdf' };
    });
    await expect(upload(storage, pendingKey)).rejects.toBeInstanceOf(
      OdcConcurrentUpdateError,
    );
    expect(storage.upload).toHaveBeenCalledTimes(3);
    expect(await quotations().list(order.id!)).toEqual([other, saved]);
  });
  it('persists before upload, retries a failed selection and fences abandoned attempts after restart', async () => {
    const first = await upload(),
      storage = files(),
      key = randomUUID();
    storage.upload.mockImplementationOnce(async (input) => {
      const job = await sources[1].manager.findOneByOrFail(
        OdcFileUploadOrmEntity,
        { id: input.uploadToken },
      );
      expect(job).toMatchObject({
        state: 'pending',
        operationId: key,
        actorId: actor.userId,
      });
      throw new Error('offline');
    });
    storage.deleteIfOwned.mockResolvedValueOnce('missing');
    await expect(upload(storage, key)).rejects.toThrow('offline');
    expect(await quotations().list(order.id!)).toEqual([first]);
    const next = await upload(storage, key, 1);
    expect(await quotations().list(order.id!)).toEqual([first, next]);
    const abandoned = await quotations().prepare(
      (await repos[0].findById(order.id!))!,
      randomUUID(),
      'a'.repeat(64),
      'odc/test/quotations',
    );
    if (!('ticket' in abandoned)) throw new Error('ticket expected');
    const { ticket } = abandoned;
    await sources[0].manager.update(OdcFileUploadOrmEntity, ticket.id, {
      nextAttemptAt: new Date(0),
    });
    await new FileUploadRecoveryWorker(repos[1], storage).run();
    expect(storage.deleteIfOwned).toHaveBeenCalledWith({
      publicId: ticket.publicId,
      uploadToken: ticket.id,
    });
    await expect(
      quotations().associate(
        (await repos[0].findById(order.id!))!,
        ticket,
        'late',
        ticket.publicId,
      ),
    ).rejects.toBeInstanceOf(OdcConcurrentUpdateError);
  });
  it.each(['upload', 'submit', 'edit', 'resubmit'] as const)(
    'rejects a stale upload racing %s and only cleans its object',
    async (race) => {
      const first = await upload();
      if (race === 'resubmit')
        await sources[0].manager.update(PurchaseOrderOrmEntity, order.id!, {
          status: 'RECHAZADA',
        });
      const storage = files(),
        key = randomUUID();
      storage.upload.mockImplementationOnce(async (input) => {
        await expect(upload(files(), key, 1)).rejects.toBeInstanceOf(
          OdcConcurrentUpdateError,
        );
        if (race === 'upload') await upload(files(), randomUUID(), 1);
        else if (race === 'edit')
          await repos[1].update((await repos[1].findById(order.id!))!);
        else await new SubmitOdcUseCase(repos[1]).execute(order.id!, actor);
        return {
          publicId: input.publicId!,
          resourceType: 'image',
          format: 'pdf',
        };
      });
      await expect(upload(storage, key)).rejects.toBeInstanceOf(
        OdcConcurrentUpdateError,
      );
      expect(storage.deleteIfOwned).toHaveBeenCalledTimes(1);
      const saved = await quotations().list(order.id!);
      expect(saved[0]).toEqual(first);
      expect(saved).toHaveLength(race === 'upload' ? 2 : 1);
    },
  );
});
describe('R6: safe quotation DTOs', () => {
  it('returns empty and populated arrays in detail, pages and submit responses', async () => {
    expect(toOdcResponse(order).quotations).toEqual([]);
    const saved = [await upload(), await upload()];
    const submitted = await new SubmitOdcUseCase(repos[0]).execute(
      order.id!,
      actor,
    );
    const page = toOdcPageResponse(
      await repos[1].findAll({ viewer: actor }, 1, 100),
    );
    for (const dto of [
      toOdcResponse(submitted),
      toOdcResponse((await repos[1].findById(order.id!))!),
      page.items.find((item) => item.id === order.id)!,
    ]) {
      expect(dto.quotations).toEqual(saved);
      expect(JSON.stringify(dto)).not.toMatch(
        /cloudinary|publicId|ticketId|operationId|digest|uploadToken/,
      );
    }
  });
});
