import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { PrintProfile } from '../profiles/profiles.entity';

@Entity('products')
export class Product {
  @PrimaryGeneratedColumn() id: number;
  @Column({ length: 255 }) name: string;
  @Column({ type: 'text', nullable: true }) description: string;
  @Column({ default: 'stock' }) status: 'stock' | 'made_to_order';
  @Column({ nullable: true }) printProfileId: number;
  @ManyToOne(() => PrintProfile, { nullable: true, onDelete: 'SET NULL', eager: true }) @JoinColumn({ name: 'printProfileId' }) printProfile: PrintProfile;
  @Column({ default: 0 }) quantityAvailable: number;
  @Column({ type: 'numeric', precision: 10, scale: 2, default: 0 }) price: number;
  @CreateDateColumn() createdAt: Date;
}
