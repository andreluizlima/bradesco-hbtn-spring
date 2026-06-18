import { Controller, Get, Post, Body, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CostCalculatorService } from './cost-calculator.service';
import { CalculateCostDto, SaveCalculationDto } from './dto/cost-calculator.dto';

@ApiTags('Calculadora de Custos') @ApiBearerAuth() @UseGuards(JwtAuthGuard) @Controller('cost-calculator')
export class CostCalculatorController {
  constructor(private readonly svc: CostCalculatorService) {}
  @Post('calculate') calculate(@Body() dto: CalculateCostDto) { return this.svc.calculate(dto); }
  @Post('save') save(@Body() dto: SaveCalculationDto) { return this.svc.save(dto); }
  @Get() findAll(@Query('productId') productId?: number) { return this.svc.findAll(productId); }
}
