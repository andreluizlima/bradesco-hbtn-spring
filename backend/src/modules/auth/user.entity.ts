import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

export enum UserRole {
  ADMIN = 'admin',
  TECH  = 'tech',
  SALES = 'sales',
}

@Entity('users')
export class User {
  @PrimaryGeneratedColumn() id: number;
  @Column({ unique: true, length: 100 }) email: string;
  @Column() passwordHash: string;
  @Column({ length: 60 }) name: string;
  @Column({ type: 'enum', enum: UserRole, default: UserRole.TECH }) role: UserRole;
  @CreateDateColumn() createdAt: Date;
}
