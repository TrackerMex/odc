-- Apply once after 038 and 041 with writers and recovery workers stopped.
-- Deploy the matching backend before resuming. Older workers cannot protect
-- quotation references. Keep this additive schema on application rollback.
BEGIN;
LOCK TABLE purchase_orders, odc_file_uploads IN ACCESS EXCLUSIVE MODE;
SELECT "subtotalCents", "vatRateBps", "vatCents" FROM purchase_orders LIMIT 0;

ALTER TABLE odc_file_uploads
  ADD COLUMN "actorId" uuid,
  ADD COLUMN "operationId" uuid,
  ADD COLUMN digest varchar,
  ADD COLUMN "quotationId" uuid,
  ADD CONSTRAINT odc_upload_kind CHECK (
    (field IN ('invoiceFile', 'paymentEvidenceFile')
      AND "actorId" IS NULL AND "operationId" IS NULL
      AND digest IS NULL AND "quotationId" IS NULL)
    OR (field = 'quotation' AND "actorId" IS NOT NULL
      AND "operationId" IS NOT NULL AND digest IS NOT NULL
      AND digest ~ '^[0-9a-f]{64}$'
      AND (state <> 'associated' OR "quotationId" IS NOT NULL))
  ),
  ADD CONSTRAINT odc_ticket_association UNIQUE (id, "orderId", "quotationId");

-- Failed attempts retain their own recovery jobs. A successful operation
-- stays reserved after removal so replay cannot recreate the attachment.
CREATE UNIQUE INDEX odc_quotation_operation
  ON odc_file_uploads ("orderId", "actorId", "operationId")
  WHERE "operationId" IS NOT NULL AND (state = 'pending' OR "quotationId" IS NOT NULL);
CREATE INDEX odc_quotation_attempts
  ON odc_file_uploads ("orderId", "actorId", "operationId")
  WHERE "operationId" IS NOT NULL;

CREATE TABLE odc_quotations (
  id uuid PRIMARY KEY,
  "orderId" uuid NOT NULL REFERENCES purchase_orders(id),
  name varchar NOT NULL CHECK (char_length(name) BETWEEN 1 AND 255),
  reference varchar NOT NULL,
  "ticketId" uuid NOT NULL UNIQUE,
  "createdAt" timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY ("ticketId", "orderId", id)
    REFERENCES odc_file_uploads (id, "orderId", "quotationId")
);
CREATE INDEX odc_quotations_order ON odc_quotations ("orderId", "createdAt", id);
COMMIT;
