import { IsNotEmpty, IsNumber, IsObject, IsOptional, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';

export class CreateProfileDto {
  @ApiProperty({ example: 'PLA_0.2_Rapido' }) @IsNotEmpty() name: string;
  @ApiPropertyOptional() @IsOptional() @IsNumber() modelId?: number;
  @ApiPropertyOptional() @IsOptional() @IsNumber() filamentId?: number;
  @ApiPropertyOptional({ example: { layerHeightMm: 0.2, nozzleTempC: 200, bedTempC: 60, speedMms: 60, infillPercent: 20, support: 'none', adhesion: 'skirt' } })
  @IsOptional() @IsObject() slicerConfig?: Record<string, any>;
  @ApiPropertyOptional({ example: 2.5 }) @IsOptional() @IsNumber() @Min(0) estimatedTimeHours?: number;
}
export class UpdateProfileDto extends PartialType(CreateProfileDto) {}
