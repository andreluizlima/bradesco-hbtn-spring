import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('financial_transactions')
export class FinancialTransaction {
  @PrimaryGeneratedColumn() id: number;
  @Column() type: 'income' | 'expense';
  @Column({ type: 'numeric', precision: 10, scale: 2 }) amount: number;
  @Column({ length: 50 }) category: string;
  @Column({ type: 'text', nullable: true }) description: string;
  @Column({ type: 'date' }) date: string;
  @Column({ nullable: true }) relatedProductId: number;
  @CreateDateColumn() createdAt: Date;
}
