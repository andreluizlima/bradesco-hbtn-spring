import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Filament } from './filaments.entity';
import { CreateFilamentDto, UpdateFilamentDto, AdjustStockDto } from './dto/filament.dto';

@Injectable()
export class FilamentsService {
  constructor(@InjectRepository(Filament) private readonly repo: Repository<Filament>) {}

  findAll(lowStock?: boolean): Promise<Filament[]> {
    const qb = this.repo.createQueryBuilder('f').orderBy('f.materialType').addOrderBy('f.color');
    if (lowStock) qb.where('f.quantityKg < :t', { t: 1.0 });
    return qb.getMany();
  }

  async findOne(id: number): Promise<Filament> {
    const f = await this.repo.findOne({ where: { id } });
    if (!f) throw new NotFoundException(`Filamento #${id} não encontrado`);
    return f;
  }

  create(dto: CreateFilamentDto): Promise<Filament> {
    return this.repo.save(this.repo.create(dto));
  }

  async update(id: number, dto: UpdateFilamentDto): Promise<Filament> {
    const f = await this.findOne(id);
    Object.assign(f, dto);
    return this.repo.save(f);
  }

  async adjustStock(id: number, dto: AdjustStockDto): Promise<Filament> {
    const f = await this.findOne(id);
    const newQty = Number(f.quantityKg) + dto.deltaKg;
    if (newQty < 0) throw new BadRequestException(`Estoque insuficiente. Disponível: ${f.quantityKg}kg`);
    f.quantityKg = newQty;
    return this.repo.save(f);
  }

  async remove(id: number): Promise<void> {
    await this.repo.remove(await this.findOne(id));
  }

  getLowStock(threshold = 1.0): Promise<Filament[]> {
    return this.repo.createQueryBuilder('f').where('f.quantityKg < :t', { t: threshold }).orderBy('f.quantityKg').getMany();
  }
}
