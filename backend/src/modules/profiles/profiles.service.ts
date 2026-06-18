import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, ILike } from 'typeorm';
import { PrintProfile } from './profiles.entity';
import { CreateProfileDto, UpdateProfileDto } from './dto/profile.dto';

@Injectable()
export class ProfilesService {
  constructor(@InjectRepository(PrintProfile) private readonly repo: Repository<PrintProfile>) {}

  findAll(search?: string): Promise<PrintProfile[]> {
    return this.repo.find({
      where: search ? { name: ILike(`%${search}%`) } : {},
      relations: ['filament', 'model'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: number): Promise<PrintProfile> {
    const p = await this.repo.findOne({ where: { id }, relations: ['filament', 'model'] });
    if (!p) throw new NotFoundException(`Perfil #${id} não encontrado`);
    return p;
  }

  create(dto: CreateProfileDto): Promise<PrintProfile> {
    return this.repo.save(this.repo.create(dto));
  }

  async update(id: number, dto: UpdateProfileDto): Promise<PrintProfile> {
    const p = await this.findOne(id);
    Object.assign(p, dto);
    return this.repo.save(p);
  }

  async remove(id: number): Promise<void> {
    await this.repo.remove(await this.findOne(id));
  }
}
