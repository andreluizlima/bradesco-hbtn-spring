import { Controller, Get, Post, Patch, Delete, Body, Param, ParseIntPipe, Query, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { ModelsService } from './models.service';
import { CreateModelDto, UpdateModelDto } from './dto/model.dto';

@ApiTags('Modelos 3D') @ApiBearerAuth() @UseGuards(JwtAuthGuard) @Controller('models')
export class ModelsController {
  constructor(private readonly svc: ModelsService) {}
  @Get() @ApiQuery({ name: 'search', required: false })
  findAll(@Query('search') search?: string) { return this.svc.findAll(search); }
  @Get(':id') findOne(@Param('id', ParseIntPipe) id: number) { return this.svc.findOne(id); }
  @Post() create(@Body() dto: CreateModelDto) { return this.svc.create(dto); }
  @Patch(':id') update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateModelDto) { return this.svc.update(id, dto); }
  @Delete(':id') @HttpCode(HttpStatus.NO_CONTENT) remove(@Param('id', ParseIntPipe) id: number) { return this.svc.remove(id); }
}
