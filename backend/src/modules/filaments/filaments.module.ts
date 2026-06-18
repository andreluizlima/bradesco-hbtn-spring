import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Filament } from './filaments.entity';
import { FilamentsService } from './filaments.service';
import { FilamentsController } from './filaments.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Filament])],
  controllers: [FilamentsController],
  providers: [FilamentsService],
  exports: [FilamentsService],
})
export class FilamentsModule {}
