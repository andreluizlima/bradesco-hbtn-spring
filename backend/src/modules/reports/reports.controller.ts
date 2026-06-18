import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { ReportsService } from './reports.service';

@ApiTags('Relatórios') @ApiBearerAuth() @UseGuards(JwtAuthGuard) @Controller('reports')
export class ReportsController {
  constructor(private readonly svc: ReportsService) {}
  @Get('summary') getSummary() { return this.svc.getSummary(); }
  @Get('dre') getDre() { return this.svc.getDre(); }
  @Get('expenses-by-category') getByCategory() { return this.svc.getExpensesByCategory(); }
  @Get('product-margins') getProductMargins() { return this.svc.getProductMargins(); }
  @Get('filament-usage') getFilamentUsage() { return this.svc.getFilamentUsage(); }
}
