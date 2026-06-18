import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DeepPartial, ILike, Repository } from 'typeorm';
import { Product } from './products.entity';
import { CreateProductDto, UpdateProductDto } from './dto/product.dto';
import { FinancialTransaction } from '../financial/financial.entity';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private readonly repo: Repository<Product>,
    @InjectRepository(FinancialTransaction)
    private readonly txRepo: Repository<FinancialTransaction>,
  ) {}

  findAll(status?: string, search?: string): Promise<Product[]> {
    const where: any = {};
    if (status) where.status = status;
    if (search) where.name   = ILike(`%${search}%`);
    return this.repo.find({ where, order: { createdAt: 'DESC' } });
  }

  async findOne(id: number): Promise<Product> {
    const p = await this.repo.findOne({ where: { id }, relations: ['printProfile'] });
    if (!p) throw new NotFoundException(`Produto #${id} não encontrado`);
    return p;
  }

  create(dto: CreateProductDto): Promise<Product> {
    const entity = this.repo.create(dto as DeepPartial<Product>);
    return this.repo.save(entity);
  }

  async update(id: number, dto: UpdateProductDto): Promise<Product> {
    const p = await this.findOne(id);
    Object.assign(p, dto);
    return this.repo.save(p);
  }

  async remove(id: number): Promise<void> {
    await this.repo.remove(await this.findOne(id));
  }

  async sell(id: number): Promise<{ product: Product; transaction: FinancialTransaction }> {
    const product = await this.findOne(id);
    if (product.status === 'stock' && product.quantityAvailable <= 0) {
      throw new BadRequestException('Produto sem estoque disponível');
    }
    if (product.status === 'stock') {
      product.quantityAvailable--;
      await this.repo.save(product);
    }
    const tx = this.txRepo.create({
      type: 'income',
      amount: product.price,
      category: 'Venda',
      description: `Venda: ${product.name}`,
      relatedProductId: product.id,
      date: new Date().toISOString().split('T')[0],
    } as DeepPartial<FinancialTransaction>);
    const transaction = await this.txRepo.save(tx);
    return { product, transaction };
  }
}
