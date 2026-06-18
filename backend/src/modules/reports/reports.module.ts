import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FinancialTransaction } from '../financial/financial.entity';
import { Product } from '../products/products.entity';
import { Filament } from '../filaments/filaments.entity';
import { ReportsService } from './reports.service';
import { ReportsController } from './reports.controller';

@Module({
  imports: [TypeOrmModule.forFeature([FinancialTransaction, Product, Filament])],
  controllers: [ReportsController],
  providers: [ReportsService],
})
export class ReportsModule {}
