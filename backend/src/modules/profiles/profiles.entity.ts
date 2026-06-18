import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Filament } from '../filaments/filaments.entity';
import { Model3D } from '../models/models.entity';

@Entity('print_profiles')
export class PrintProfile {
  @PrimaryGeneratedColumn() id: number;
  @Column({ length: 255 }) name: string;
  @Column({ nullable: true }) modelId: number;
  @ManyToOne(() => Model3D, { nullable: true, onDelete: 'SET NULL', eager: false }) @JoinColumn({ name: 'modelId' }) model: Model3D;
  @Column({ nullable: true }) filamentId: number;
  @ManyToOne(() => Filament, { nullable: true, onDelete: 'SET NULL', eager: true }) @JoinColumn({ name: 'filamentId' }) filament: Filament;
  @Column({ type: 'jsonb', default: {} }) slicerConfig: Record<string, any>;
  @Column({ type: 'numeric', precision: 6, scale: 1, default: 0 }) estimatedTimeHours: number;
  @CreateDateColumn() createdAt: Date;
}
