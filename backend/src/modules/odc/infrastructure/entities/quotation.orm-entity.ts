import {
  Entity,
  Column,
  PrimaryColumn,
  Index,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { PurchaseOrderOrmEntity } from './purchase-order.orm-entity';
@Entity('odc_quotations')
@Index('odc_quotations_order', ['orderId', 'createdAt', 'id'])
export class QuotationOrmEntity {
  @PrimaryColumn('uuid') id: string;
  @Column('uuid') orderId: string;
  @ManyToOne(() => PurchaseOrderOrmEntity)
  @JoinColumn({ name: 'orderId' })
  order?: PurchaseOrderOrmEntity;
  @Column('varchar') name: string;
  @Column('varchar') reference: string;
  @Column({ type: 'uuid', unique: true }) ticketId: string;
  @CreateDateColumn({ type: 'timestamptz' }) createdAt: Date;
}
