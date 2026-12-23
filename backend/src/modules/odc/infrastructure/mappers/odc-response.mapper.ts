import { OdcStatusHistoryEntry } from '../../domain/entities/odc-status-history-entry.entity';
import {
  OdcLineItem,
  OdcStatus,
  PurchaseOrder,
} from '../../domain/entities/purchase-order.entity';
import {
  MonthlyPurchase,
  OdcPage,
} from '../../domain/repositories/purchase-order.repository';
import { MonthlyPurchaseSummary } from '../../application/use-cases/get-monthly-purchase-summary.usecase';
import { ExecutiveDashboardResponse } from '../../application/use-cases/get-executive-dashboard.usecase';

// HTTP-facing shape of a PurchaseOrder (R4): the raw paymentEvidenceFile
// Cloudinary public_id is never serialized; hasPaymentEvidence replaces it.
// Lives in infrastructure: a serialization detail, not a domain/application
// concern (docs/architecture.md dependency rule).
export interface OdcResponseDto {
  quotations: { id: string; name: string }[];
  id: string | null;
  odcNumber: string | null;
  status: OdcStatus;
  items: OdcLineItem[];
  description: string;
  quantity: number;
  unit: string;
  unitPriceCents: number;
  subtotalCents: number;
  vatRateBps: number;
  vatCents: number;
  totalCents: number;
  supplier: string;
  comments: string | null;
  createdById: string;
  rejectionReason: string | null;
  paymentDate: string | null;
  paymentMethod: string | null;
  paymentReference: string | null;
  paymentNotes: string | null;
  hasPaymentEvidence: boolean;
  evidenceReference: string | null;
  hasInvoice: boolean;
  invoiceNumber: string | null;
  invoiceDate: string | null;
  warehouseEntryDate: string | null;
  observations: string | null;
  createdAt: Date | null;
  updatedAt: Date | null;
  history: OdcStatusHistoryEntry[];
}

export interface OdcPageResponseDto {
  items: OdcResponseDto[];
  total: number;
  page: number;
  pageSize: number;
}

export interface MonthlyPurchaseSummaryResponseDto extends Omit<
  MonthlyPurchaseSummary,
  'purchases'
> {
  purchases: MonthlyPurchase[];
}

export type ExecutiveDashboardResponseDto = ExecutiveDashboardResponse;

export function toOdcResponse(order: PurchaseOrder): OdcResponseDto {
  const { paymentEvidenceFile, invoiceFile, ...rest } = order;
  Reflect.deleteProperty(rest, 'version');
  return {
    ...rest,
    quotations: (order.quotations ?? []).map(({ id, name }) => ({ id, name })),
    hasPaymentEvidence: paymentEvidenceFile !== null,
    hasInvoice: invoiceFile !== null,
  };
}

export function toOdcPageResponse(page: OdcPage): OdcPageResponseDto {
  return {
    ...page,
    items: page.items.map(toOdcResponse),
  };
}

export function toMonthlyPurchaseSummaryResponse(
  summary: MonthlyPurchaseSummary,
): MonthlyPurchaseSummaryResponseDto {
  return summary;
}

// The application response is built from the dashboard repository's narrow
// projection, so it contains no private files, notes, or user identifiers.
export function toExecutiveDashboardResponse(
  dashboard: ExecutiveDashboardResponse,
): ExecutiveDashboardResponseDto {
  return dashboard;
}
