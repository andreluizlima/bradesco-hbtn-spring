import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, ILike } from 'typeorm';
import { Model3D, ModelFile } from './models.entity';
import { CreateModelDto, UpdateModelDto } from './dto/model.dto';

@Injectable()
export class ModelsService {
  constructor(
    @InjectRepository(Model3D) private readonly repo: Repository<Model3D>,
    @InjectRepository(ModelFile) private readonly filesRepo: Repository<ModelFile>,
  ) {}

  findAll(search?: string): Promise<Model3D[]> {
    return this.repo.find({
      where: search ? [{ name: ILike(`%${search}%`) }, { description: ILike(`%${search}%`) }] : {},
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: number): Promise<Model3D> {
    const m = await this.repo.findOne({ where: { id } });
    if (!m) throw new NotFoundException(`Modelo #${id} não encontrado`);
    return m;
  }

  async create(dto: CreateModelDto): Promise<Model3D> {
    const model = this.repo.create({ name: dto.name, description: dto.description, thumbnailUrl: dto.thumbnailUrl, tags: dto.tags ?? [] });
    const saved = await this.repo.save(model);
    if (dto.filePathOrUrl) {
      const file = this.filesRepo.create({ modelId: saved.id, fileType: (dto.fileType as any) ?? 'stl', filePathOrUrl: dto.filePathOrUrl });
      await this.filesRepo.save(file);
    }
    return this.findOne(saved.id);
  }

  async update(id: number, dto: UpdateModelDto): Promise<Model3D> {
    const m = await this.findOne(id);
    Object.assign(m, dto);
    await this.repo.save(m);
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    await this.repo.remove(await this.findOne(id));
  }
}
