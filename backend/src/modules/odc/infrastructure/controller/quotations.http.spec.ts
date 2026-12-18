import { RemoveQuotationUseCase } from '../../application/use-cases/remove-quotation.usecase';
import { GetQuotationsUseCase } from '../../application/use-cases/get-quotations.usecase';
import { GetOdcUseCase } from '../../application/use-cases/get-odc.usecase';
import { ODC_STATUSES } from '../../domain/entities/purchase-order.entity';
import { INestApplication } from '@nestjs/common';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import { randomUUID } from 'node:crypto';
import { Server } from 'node:http';
import request from 'supertest';
import { configureApp } from '../../../../bootstrap';
import { JwtAuthGuard } from '../../../auth/infrastructure/guards/jwt-auth.guard';
import { RolesGuard } from '../../../auth/infrastructure/guards/roles.guard';
import { UploadQuotationUseCase } from '../../application/use-cases/upload-quotation.usecase';
import { QuotationsController } from './quotations.controller';
const id = randomUUID(),
  userId = randomUUID(),
  operationId = randomUUID();
const path = `/api/odcs/${id}/quotations`;
const pdf = Buffer.from('%PDF-');
const result = { id: randomUUID(), name: 'file.pdf' };
const execute = jest.fn().mockResolvedValue(result);
const findById = jest.fn(),
  list = jest.fn().mockResolvedValue([result]),
  reference = jest.fn(),
  getSignedUrl = jest.fn().mockResolvedValue('https://example.org/signed');
let app: INestApplication, server: Server, jwt: JwtService;
beforeAll(async () => {
  const module = await Test.createTestingModule({
    imports: [JwtModule.register({ secret: 'quotations-tests' })],
    controllers: [QuotationsController],
    providers: [
      GetQuotationsUseCase,
      { provide: RemoveQuotationUseCase, useValue: { execute: jest.fn() } },
      GetOdcUseCase,
      { provide: 'PurchaseOrderRepository', useValue: { findById } },
      { provide: 'QuotationRepository', useValue: { list, reference } },
      { provide: 'FileStorageService', useValue: { getSignedUrl } },
      JwtAuthGuard,
      RolesGuard,
      { provide: UploadQuotationUseCase, useValue: { execute } },
    ],
  }).compile();
  app = configureApp(module.createNestApplication());
  app.useGlobalGuards(module.get(JwtAuthGuard), module.get(RolesGuard));
  await app.init();
  server = app.getHttpServer() as Server;
  jwt = module.get(JwtService);
});
afterAll(async () => {
  await app?.close();
});
beforeEach(() => jest.clearAllMocks());
function cookie(role = 'DIRECTOR_OPS') {
  return 'odc_session=' + jwt.sign({ sub: userId, role });
}
function post() {
  return request(server)
    .post(path)
    .set('Cookie', cookie())
    .field('operationId', operationId);
}
describe('R2: quotation multipart boundary', () => {
  it.each([
    ['application/pdf', Buffer.concat([pdf], 10485760)],
    ['image/jpeg', Buffer.from('ffd8ff', 'hex')],
    ['image/png', Buffer.from('89504e470d0a1a0a', 'hex')],
  ] as const)('accepts %s including exact limit', async (contentType, data) => {
    await post()
      .attach('file', data, { filename: 'file.pdf', contentType })
      .expect(201, result);
    expect(execute).toHaveBeenCalledTimes(1);
  });
  it('rejects invalid files and excess fields before upload', async () => {
    await post().expect(400);
    for (const data of [
      Buffer.alloc(0),
      Buffer.from('fake'),
      Buffer.from('ffd8ff', 'hex'),
    ])
      await post().attach('file', data, 'a.pdf').expect(400);
    await post().attach('file', pdf, 'a.exe').expect(400);
    await post()
      .attach('file', Buffer.concat([pdf], 10485761), 'a.pdf')
      .expect(413);
    await post()
      .attach('file', pdf, 'a.pdf')
      .attach('file', pdf, 'b.pdf')
      .expect(400);
    await post().field('x', 'a').attach('file', pdf, 'a.pdf').expect(400);
    await request(server)
      .post(path)
      .set('Cookie', cookie())
      .field('operationId', 'x'.repeat(8193))
      .attach('file', pdf, 'a.pdf')
      .expect(400);
    await request(server)
      .post(path)
      .set('Cookie', cookie())
      .attach('file', pdf, 'a.pdf')
      .expect(400);
    expect(execute).not.toHaveBeenCalled();
  });
});
describe('R3: authenticated quotation visibility and delivery', () => {
  const file = path + '/' + result.id + '/file';
  it('requires a session and enforces OPS writes', async () => {
    await request(server).get(path).expect(401);
    await request(server).get(file).expect(401);
    await request(server).post(path).expect(401);
    await request(server)
      .post(path)
      .set('Cookie', cookie('ADMINISTRACION'))
      .expect(403);
    expect(execute).not.toHaveBeenCalled();
  });
  it.each(['DIRECTOR_OPS', 'ADMINISTRACION', 'DIRECTOR_GENERAL'])(
    'checks visibility before signing for %s',
    async (role) => {
      const get = (url: string) =>
        request(server).get(url).set('Cookie', cookie(role));
      findById.mockResolvedValue(null);
      await get(path).expect(404);
      findById.mockResolvedValue({
        createdById: randomUUID(),
        status: 'BORRADOR',
      });
      await get(path).expect(403);
      await get(file).expect(403);
      expect(reference).not.toHaveBeenCalled();
      expect(list).not.toHaveBeenCalled();
      for (const status of ODC_STATUSES) {
        findById.mockResolvedValue({
          createdById: status === 'BORRADOR' ? userId : randomUUID(),
          status,
        });
        await get(path).expect(200, [result]);
        reference.mockResolvedValue(null);
        await get(file).expect(404);
        reference.mockResolvedValue('cloudinary:v1:image:pdf:private');
        await get(file)
          .expect(302)
          .expect('Location', 'https://example.org/signed');
        expect(reference).toHaveBeenCalledWith(id, result.id);
      }
      expect(getSignedUrl).toHaveBeenCalledTimes(ODC_STATUSES.length);
    },
  );
});
it('R4: only OPS can request removal', async () => {
  const remove = () => request(server).delete(path + '/' + result.id);
  await remove().expect(401);
  await remove().set('Cookie', cookie('DIRECTOR_GENERAL')).expect(403);
  await remove().set('Cookie', cookie()).expect(204);
});
it('R1: preserves readable UTF-8 filenames from browsers', async () => {
  await post().attach('file', pdf, 'Cotización Peña.pdf').expect(201);
  expect(execute).toHaveBeenCalledWith(
    id,
    { userId, role: 'DIRECTOR_OPS' },
    {
      operationId,
      buffer: pdf,
      mimeType: 'application/pdf',
      name: 'Cotización Peña.pdf',
    },
  );
});
