import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('cost_calculations')
export class CostCalculation {
  @PrimaryGeneratedColumn() id: number;
  @Column({ nullable: true }) productId: number;
  @Column({ type: 'numeric', precision: 8, scale: 3 }) filamentUsedKg: number;
  @Column({ type: 'numeric', precision: 10, scale: 2 }) unitCostPerKg: number;
  @Column({ type: 'numeric', precision: 6, scale: 2 }) electricityRateKwh: number;
  @Column({ type: 'numeric', precision: 5, scale: 2, default: 0.3 }) printerPowerKw: number;
  @Column({ type: 'numeric', precision: 6, scale: 1 }) printTimeHours: number;
  @Column({ type: 'numeric', precision: 5, scale: 2 }) markupPercentage: number;
  @Column({ type: 'numeric', precision: 10, scale: 2, nullable: true }) salePrice: number;
  @Column({ type: 'numeric', precision: 10, scale: 2 }) filamentCost: number;
  @Column({ type: 'numeric', precision: 10, scale: 2 }) electricityCost: number;
  @Column({ type: 'numeric', precision: 10, scale: 2 }) baseCost: number;
  @Column({ type: 'numeric', precision: 10, scale: 2 }) suggestedPrice: number;
  @Column({ type: 'numeric', precision: 5, scale: 2 }) profitMargin: number;
  @CreateDateColumn() calculatedAt: Date;
}
