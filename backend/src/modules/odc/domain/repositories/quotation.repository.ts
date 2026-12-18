import type { PurchaseOrder } from '../entities/purchase-order.entity';
import type { FileUploadTicket } from './purchase-order.repository';
export interface Quotation {
  id: string;
  name: string;
}
export interface QuotationRepository {
  remove(order: PurchaseOrder, id: string): Promise<string | null>;
  reference(orderId: string, id: string): Promise<string | null>;
  list(orderId: string): Promise<Quotation[]>;
  associate(
    order: PurchaseOrder,
    ticket: FileUploadTicket,
    name: string,
    reference: string,
  ): Promise<Quotation>;
}
