import { Controller, Get, Post, Patch, Delete, Body, Param, ParseIntPipe, Query, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { FilamentsService } from './filaments.service';
import { CreateFilamentDto, UpdateFilamentDto, AdjustStockDto } from './dto/filament.dto';

@ApiTags('Filamentos') @ApiBearerAuth() @UseGuards(JwtAuthGuard) @Controller('filaments')
export class FilamentsController {
  constructor(private readonly svc: FilamentsService) {}
  @Get() @ApiQuery({ name: 'lowStock', required: false, type: Boolean })
  findAll(@Query('lowStock') lowStock?: boolean) { return this.svc.findAll(lowStock); }
  @Get(':id') findOne(@Param('id', ParseIntPipe) id: number) { return this.svc.findOne(id); }
  @Post() create(@Body() dto: CreateFilamentDto) { return this.svc.create(dto); }
  @Patch(':id') update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateFilamentDto) { return this.svc.update(id, dto); }
  @Patch(':id/stock') adjustStock(@Param('id', ParseIntPipe) id: number, @Body() dto: AdjustStockDto) { return this.svc.adjustStock(id, dto); }
  @Delete(':id') @HttpCode(HttpStatus.NO_CONTENT) remove(@Param('id', ParseIntPipe) id: number) { return this.svc.remove(id); }
}
