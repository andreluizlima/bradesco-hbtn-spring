import { Controller, Get, Post, Patch, Delete, Body, Param, ParseIntPipe, Query, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { FinancialService } from './financial.service';
import { CreateTransactionDto, UpdateTransactionDto } from './dto/financial.dto';

@ApiTags('Financeiro') @ApiBearerAuth() @UseGuards(JwtAuthGuard) @Controller('financial')
export class FinancialController {
  constructor(private readonly svc: FinancialService) {}
  @Get() findAll(@Query('type') type?: string, @Query('category') category?: string, @Query('from') from?: string, @Query('to') to?: string) {
    return this.svc.findAll(type, category, from, to);
  }
  @Get('summary') getSummary() { return this.svc.getSummary(); }
  @Get(':id') findOne(@Param('id', ParseIntPipe) id: number) { return this.svc.findOne(id); }
  @Post() create(@Body() dto: CreateTransactionDto) { return this.svc.create(dto); }
  @Patch(':id') update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateTransactionDto) { return this.svc.update(id, dto); }
  @Delete(':id') @HttpCode(HttpStatus.NO_CONTENT) remove(@Param('id', ParseIntPipe) id: number) { return this.svc.remove(id); }
}
