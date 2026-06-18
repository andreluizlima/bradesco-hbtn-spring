import { IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString, Matches, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { MaterialType } from '../filaments.entity';

export class CreateFilamentDto {
  @ApiPropertyOptional({ example: 'Polymaker' }) @IsOptional() @IsString() brand?: string;
  @ApiProperty({ enum: MaterialType }) @IsEnum(MaterialType) materialType: MaterialType;
  @ApiProperty({ example: 'Branco' }) @IsNotEmpty() @IsString() color: string;
  @ApiPropertyOptional({ example: '#FFFFFF' }) @IsOptional() @Matches(/^#[0-9A-Fa-f]{6}$/) colorHex?: string;
  @ApiProperty({ example: 1.0 }) @IsNumber() @Min(0) quantityKg: number;
  @ApiProperty({ example: 120.00 }) @IsNumber() @Min(0) unitCostPerKg: number;
}
export class UpdateFilamentDto extends PartialType(CreateFilamentDto) {}
export class AdjustStockDto {
  @ApiProperty({ example: -0.15 }) @IsNumber() deltaKg: number;
}
