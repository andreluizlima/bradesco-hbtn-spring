import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';

export type FileType = 'stl' | 'obj' | 'link';

@Entity('model_files')
export class ModelFile {
  @PrimaryGeneratedColumn() id: number;
  @Column() modelId: number;
  @Column({ type: 'varchar', length: 10 }) fileType: FileType;
  @Column({ type: 'text' }) filePathOrUrl: string;
  @CreateDateColumn() uploadedAt: Date;
}

@Entity('models')
export class Model3D {
  @PrimaryGeneratedColumn() id: number;
  @Column({ length: 255 }) name: string;
  @Column({ type: 'text', nullable: true }) description: string;
  @Column({ nullable: true }) thumbnailUrl: string;
  @Column({ type: 'simple-array', nullable: true }) tags: string[];
  @OneToMany(() => ModelFile, f => f.modelId, { eager: true, cascade: true }) files: ModelFile[];
  @CreateDateColumn() createdAt: Date;
  @UpdateDateColumn() updatedAt: Date;
}
