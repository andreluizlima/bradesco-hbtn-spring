import { IsNumber, IsOptional, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CalculateCostDto {
  @ApiProperty({ example: 0.1 }) @IsNumber() @Min(0) filamentUsedKg: number;
  @ApiProperty({ example: 120 }) @IsNumber() @Min(0) unitCostPerKg: number;
  @ApiProperty({ example: 3 }) @IsNumber() @Min(0) printTimeHours: number;
  @ApiProperty({ example: 0.3 }) @IsNumber() @Min(0) printerPowerKw: number;
  @ApiProperty({ example: 0.85 }) @IsNumber() @Min(0) electricityRateKwh: number;
  @ApiProperty({ example: 100 }) @IsNumber() @Min(0) markupPercentage: number;
  @ApiPropertyOptional({ example: 50 }) @IsOptional() @IsNumber() salePrice?: number;
}
export class SaveCalculationDto extends CalculateCostDto {
  @ApiPropertyOptional() @IsOptional() @IsNumber() productId?: number;
}
