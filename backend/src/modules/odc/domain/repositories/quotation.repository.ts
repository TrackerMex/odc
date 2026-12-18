import type { PurchaseOrder } from '../entities/purchase-order.entity';
import type { FileUploadTicket } from './purchase-order.repository';
export interface Quotation {
  id: string;
  name: string;
}
export interface QuotationRepository {
  list(orderId: string): Promise<Quotation[]>;
  associate(
    order: PurchaseOrder,
    ticket: FileUploadTicket,
    name: string,
    reference: string,
  ): Promise<Quotation>;
}
