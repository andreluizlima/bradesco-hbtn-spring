import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CostCalculation } from './cost-calculator.entity';
import { CalculateCostDto, SaveCalculationDto } from './dto/cost-calculator.dto';

@Injectable()
export class CostCalculatorService {
  constructor(@InjectRepository(CostCalculation) private readonly repo: Repository<CostCalculation>) {}

  calculate(dto: CalculateCostDto) {
    const filamentCost    = this.r(dto.filamentUsedKg * dto.unitCostPerKg);
    const electricityCost = this.r(dto.printTimeHours * dto.printerPowerKw * dto.electricityRateKwh);
    const baseCost        = this.r(filamentCost + electricityCost);
    const markupAmount    = this.r(baseCost * (dto.markupPercentage / 100));
    const suggestedPrice  = this.r(baseCost + markupAmount);
    const salePrice       = dto.salePrice ?? suggestedPrice;
    const profitMargin    = this.r(salePrice > 0 ? ((salePrice - baseCost) / salePrice) * 100 : 0);
    return { filamentCost, electricityCost, baseCost, markupAmount, suggestedPrice, profitMargin };
  }

  async save(dto: SaveCalculationDto): Promise<CostCalculation> {
    const result = this.calculate(dto);
    return this.repo.save(this.repo.create({ ...dto, ...result }));
  }

  findAll(productId?: number): Promise<CostCalculation[]> {
    const where: any = productId ? { productId } : {};
    return this.repo.find({ where, order: { calculatedAt: 'DESC' }, take: 20 });
  }

  private r(v: number, d = 2) { return Math.round(v * 10 ** d) / 10 ** d; }
}
