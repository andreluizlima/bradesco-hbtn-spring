import { IsIn, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';

export class CreateProductDto {
  @ApiProperty() @IsNotEmpty() name: string;
  @ApiPropertyOptional() @IsOptional() @IsString() description?: string;
  @ApiProperty({ enum: ['stock','made_to_order'] }) @IsIn(['stock','made_to_order']) status: string;
  @ApiPropertyOptional() @IsOptional() @IsNumber() printProfileId?: number;
  @ApiPropertyOptional() @IsOptional() @IsNumber() @Min(0) quantityAvailable?: number;
  @ApiProperty() @IsNumber() @Min(0) price: number;
}
export class UpdateProductDto extends PartialType(CreateProductDto) {}
