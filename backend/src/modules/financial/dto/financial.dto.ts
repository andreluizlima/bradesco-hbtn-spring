import { IsIn, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';

export class CreateTransactionDto {
  @ApiProperty({ enum: ['income','expense'] }) @IsIn(['income','expense']) type: string;
  @ApiProperty({ example: 150.00 }) @IsNumber() @Min(0) amount: number;
  @ApiProperty({ example: 'Venda' }) @IsNotEmpty() category: string;
  @ApiPropertyOptional() @IsOptional() @IsString() description?: string;
  @ApiProperty({ example: '2026-06-18' }) @IsNotEmpty() date: string;
  @ApiPropertyOptional() @IsOptional() @IsNumber() relatedProductId?: number;
}
export class UpdateTransactionDto extends PartialType(CreateTransactionDto) {}
