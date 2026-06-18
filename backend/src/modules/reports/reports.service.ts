import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { FinancialTransaction } from '../financial/financial.entity';
import { Product } from '../products/products.entity';
import { Filament } from '../filaments/filaments.entity';

@Injectable()
export class ReportsService {
  constructor(
    @InjectRepository(FinancialTransaction) private readonly txRepo: Repository<FinancialTransaction>,
    @InjectRepository(Product) private readonly productRepo: Repository<Product>,
    @InjectRepository(Filament) private readonly filaRepo: Repository<Filament>,
  ) {}

  async getSummary() {
    const [income, expenses, products, filaments] = await Promise.all([
      this.txRepo.createQueryBuilder('t').where("t.type = 'income'").select('SUM(t.amount)', 'total').getRawOne(),
      this.txRepo.createQueryBuilder('t').where("t.type = 'expense'").select('SUM(t.amount)', 'total').getRawOne(),
      this.productRepo.count(),
      this.filaRepo.count(),
    ]);
    const inc = Number(income?.total ?? 0), exp = Number(expenses?.total ?? 0);
    return { totalRevenue: inc, totalExpenses: exp, netBalance: inc - exp, productCount: products, filamentCount: filaments };
  }

  async getDre() {
    const rows = await this.txRepo
      .createQueryBuilder('t')
      .select("TO_CHAR(t.date::date, 'YYYY-MM')", 'month')
      .addSelect("SUM(CASE WHEN t.type = 'income' THEN t.amount ELSE 0 END)", 'revenue')
      .addSelect("SUM(CASE WHEN t.type = 'expense' THEN t.amount ELSE 0 END)", 'expenses')
      .groupBy("TO_CHAR(t.date::date, 'YYYY-MM')")
      .orderBy("month", 'DESC')
      .limit(12)
      .getRawMany();
    return rows.map(r => ({
      month: r.month,
      revenue: Number(r.revenue),
      expenses: Number(r.expenses),
      profit: Number(r.revenue) - Number(r.expenses),
    }));
  }

  async getExpensesByCategory() {
    return this.txRepo
      .createQueryBuilder('t')
      .where("t.type = 'expense'")
      .select('t.category', 'category')
      .addSelect('SUM(t.amount)', 'total')
      .groupBy('t.category')
      .orderBy('total', 'DESC')
      .getRawMany();
  }

  async getProductMargins() {
    const products = await this.productRepo.find({ order: { price: 'DESC' } });
    return products.map(p => ({
      id: p.id, name: p.name, price: p.price, status: p.status,
      stockValue: p.status === 'stock' ? Number(p.price) * p.quantityAvailable : 0,
    }));
  }

  async getFilamentUsage() {
    return this.filaRepo.createQueryBuilder('f')
      .select(['f.id', 'f.materialType', 'f.color', 'f.brand', 'f.quantityKg', 'f.unitCostPerKg'])
      .addSelect('f.quantityKg * f.unitCostPerKg', 'totalValue')
      .orderBy('f.quantityKg', 'ASC')
      .getMany();
  }
}
