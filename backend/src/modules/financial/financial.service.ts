import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DeepPartial, Repository } from 'typeorm';
import { FinancialTransaction } from './financial.entity';
import { CreateTransactionDto, UpdateTransactionDto } from './dto/financial.dto';

@Injectable()
export class FinancialService {
  constructor(
    @InjectRepository(FinancialTransaction)
    private readonly repo: Repository<FinancialTransaction>,
  ) {}

  findAll(type?: string, category?: string, from?: string, to?: string): Promise<FinancialTransaction[]> {
    const qb = this.repo.createQueryBuilder('t')
      .orderBy('t.date', 'DESC')
      .addOrderBy('t.createdAt', 'DESC');
    if (type)     qb.andWhere('t.type = :type',         { type });
    if (category) qb.andWhere('t.category = :category', { category });
    if (from)     qb.andWhere('t.date >= :from',        { from });
    if (to)       qb.andWhere('t.date <= :to',          { to });
    return qb.getMany();
  }

  async findOne(id: number): Promise<FinancialTransaction> {
    const t = await this.repo.findOne({ where: { id } });
    if (!t) throw new NotFoundException(`Transação #${id} não encontrada`);
    return t;
  }

  create(dto: CreateTransactionDto): Promise<FinancialTransaction> {
    const entity = this.repo.create(dto as DeepPartial<FinancialTransaction>);
    return this.repo.save(entity);
  }

  async update(id: number, dto: UpdateTransactionDto): Promise<FinancialTransaction> {
    const t = await this.findOne(id);
    Object.assign(t, dto);
    return this.repo.save(t);
  }

  async remove(id: number): Promise<void> {
    await this.repo.remove(await this.findOne(id));
  }

  async getSummary() {
    const result = await this.repo
      .createQueryBuilder('t')
      .select('t.type', 'type')
      .addSelect('SUM(t.amount)', 'total')
      .groupBy('t.type')
      .getRawMany();
    const income   = Number(result.find(r => r.type === 'income')?.total  ?? 0);
    const expenses = Number(result.find(r => r.type === 'expense')?.total ?? 0);
    return { income, expenses, balance: income - expenses };
  }
}
