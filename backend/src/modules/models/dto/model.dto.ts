import { IsArray, IsIn, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';

export class CreateModelDto {
  @ApiProperty({ example: 'Vaso Geométrico' }) @IsNotEmpty() name: string;
  @ApiPropertyOptional() @IsOptional() @IsString() description?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() thumbnailUrl?: string;
  @ApiPropertyOptional({ type: [String] }) @IsOptional() @IsArray() tags?: string[];
  @ApiPropertyOptional() @IsOptional() @IsIn(['stl','obj','link']) fileType?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() filePathOrUrl?: string;
}
export class UpdateModelDto extends PartialType(CreateModelDto) {}
