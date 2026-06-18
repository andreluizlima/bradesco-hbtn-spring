import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

export enum MaterialType { PLA='PLA', ABS='ABS', PETG='PETG', TPU='TPU', NYLON='NYLON', OTHER='OUTRO' }

@Entity('filaments')
export class Filament {
  @PrimaryGeneratedColumn() id: number;
  @Column({ length: 100, nullable: true }) brand: string;
  @Column({ type: 'enum', enum: MaterialType }) materialType: MaterialType;
  @Column({ length: 50 }) color: string;
  @Column({ length: 7, nullable: true }) colorHex: string;
  @Column({ type: 'numeric', precision: 8, scale: 3, default: 0 }) quantityKg: number;
  @Column({ type: 'numeric', precision: 10, scale: 2 }) unitCostPerKg: number;
  @CreateDateColumn() createdAt: Date;
  @UpdateDateColumn() updatedAt: Date;
}
