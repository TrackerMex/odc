import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { DataSource, QueryRunner } from 'typeorm';

const databaseUrl = process.env.ODC_TEST_DATABASE_URL;
const orderId = '00000000-0000-4000-8000-000000000001';

describe('R7: quotation migration after VAT', () => {
  let source: DataSource;
  let runner: QueryRunner;
  let schema: string;

  beforeAll(async () => {
    if (!databaseUrl)
      throw new Error('An isolated ODC_TEST_DATABASE_URL is required.');
    source = new DataSource({ type: 'postgres', url: databaseUrl });
    await source.initialize();
    runner = source.createQueryRunner();
    await runner.connect();
  });
  afterAll(async () => {
    if (runner?.isReleased === false) await runner.release();
    if (source?.isInitialized) await source.destroy();
  });
  beforeEach(async () => {
    schema = `odc_vat_${randomUUID().replaceAll('-', '')}`;
    await runner.query(`CREATE SCHEMA "${schema}"`);
    await runner.query(`SET search_path TO "${schema}"`);
    await runner.query(`
      CREATE TABLE purchase_orders (id uuid PRIMARY KEY, status text NOT NULL,
        version integer NOT NULL, "totalCents" integer NOT NULL,
        description text NOT NULL, quantity integer NOT NULL, unit text NOT NULL, "unitPriceCents" integer NOT NULL);
      CREATE TABLE purchase_order_items ("orderId" uuid NOT NULL,
        position integer NOT NULL, quantity integer NOT NULL, "unitPriceCents" integer NOT NULL,
        description text NOT NULL, unit text NOT NULL);
      CREATE TABLE odc_status_history ("odcId" uuid NOT NULL, status text NOT NULL);
      INSERT INTO purchase_orders VALUES ('${orderId}', 'BORRADOR', 3, 2500, 'Cemento', 2, 'bulto', 1250),
        ('00000000-0000-4000-8000-000000000002', 'COMPLETADA', 7, 6000, 'Arena', 3, 'm3', 2000);
      INSERT INTO purchase_order_items VALUES ('${orderId}', 0, 2, 1250, 'Cemento', 'bulto'),
        ('00000000-0000-4000-8000-000000000002', 0, 3, 2000, 'Arena', 'm3');
      INSERT INTO odc_status_history VALUES ('${orderId}', 'BORRADOR');
    `);
  });
  afterEach(async () => {
    await runner.query('ROLLBACK').catch(() => undefined);
    await runner.query(`DROP SCHEMA IF EXISTS "${schema}" CASCADE`);
    await runner.query('SET search_path TO public');
  });

  async function rows<Row>(sql: string): Promise<Row[]> {
    const value: unknown = await runner.query(sql);
    return value as Row[];
  }
  function sql(name: string) {
    return readFileSync(
      resolve(__dirname, '../scripts/sql/' + name + '.sql'),
      'utf8',
    );
  }
  beforeEach(async () => {
    await runner.query(sql('038-odc-file-uploads'));
    await runner.query(sql('041-odc-vat'));
    await runner.query(`ALTER TABLE purchase_orders ADD COLUMN "invoiceFile" varchar DEFAULT 'invoice',ADD COLUMN "paymentEvidenceFile" varchar DEFAULT 'receipt';
 INSERT INTO odc_file_uploads (id,"orderId","expectedVersion",field,"publicId","nextAttemptAt") VALUES
 ('${randomUUID()}','${orderId}',3,'invoiceFile','invoice',now()),('${randomUUID()}','${orderId}',3,'paymentEvidenceFile','receipt',now());`);
  });
  async function snapshot() {
    const data: unknown[][] = [];
    for (const table of [
      'purchase_orders',
      'purchase_order_items',
      'odc_status_history',
      'odc_file_uploads',
    ]) {
      data.push(
        await rows(
          `SELECT jsonb_strip_nulls(to_jsonb(t)) AS row FROM ${table} t ORDER BY 1`,
        ),
      );
    }
    return data;
  }
  it('preserves all old data and starts empty', async () => {
    const before = await snapshot();
    await runner.query(sql('042-odc-quotations'));
    expect(await snapshot()).toEqual(before);
    expect(await rows('SELECT * FROM odc_quotations')).toEqual([]);
    await expect(
      runner.query("UPDATE odc_file_uploads SET field='quotation'"),
    ).rejects.toMatchObject({ code: '23514' });
  });
  it('rolls back every DDL change on index collision', async () => {
    await runner.query('CREATE TABLE odc_quotations_order (id int)');
    const before = await snapshot();
    await expect(runner.query(sql('042-odc-quotations'))).rejects.toMatchObject(
      { code: '42P07' },
    );
    await runner.query('ROLLBACK');
    expect(await snapshot()).toEqual(before);
    expect(
      await rows("SELECT to_regclass('odc_quotations') AS result"),
    ).toEqual([{ result: null }]);
    expect(
      await rows(
        "SELECT column_name FROM information_schema.columns WHERE table_schema=current_schema() AND table_name='odc_file_uploads' AND column_name IN ('actorId','operationId','quotationId','digest')",
      ),
    ).toEqual([]);
  });
});
