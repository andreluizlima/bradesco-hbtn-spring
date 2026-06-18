import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CostCalculation } from './cost-calculator.entity';
import { CostCalculatorService } from './cost-calculator.service';
import { CostCalculatorController } from './cost-calculator.controller';

@Module({
  imports: [TypeOrmModule.forFeature([CostCalculation])],
  controllers: [CostCalculatorController],
  providers: [CostCalculatorService],
  exports: [CostCalculatorService],
})
export class CostCalculatorModule {}
