import { Controller, Get, Post, Patch, Delete, Body, Param, ParseIntPipe, Query, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { ProductsService } from './products.service';
import { CreateProductDto, UpdateProductDto } from './dto/product.dto';

@ApiTags('Produtos') @ApiBearerAuth() @UseGuards(JwtAuthGuard) @Controller('products')
export class ProductsController {
  constructor(private readonly svc: ProductsService) {}
  @Get() findAll(@Query('status') status?: string, @Query('search') search?: string) { return this.svc.findAll(status, search); }
  @Get(':id') findOne(@Param('id', ParseIntPipe) id: number) { return this.svc.findOne(id); }
  @Post() create(@Body() dto: CreateProductDto) { return this.svc.create(dto); }
  @Patch(':id') update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateProductDto) { return this.svc.update(id, dto); }
  @Delete(':id') @HttpCode(HttpStatus.NO_CONTENT) remove(@Param('id', ParseIntPipe) id: number) { return this.svc.remove(id); }
  @Post(':id/sell') @ApiOperation({ summary: 'Registra venda e desconta estoque' })
  sell(@Param('id', ParseIntPipe) id: number) { return this.svc.sell(id); }
}
