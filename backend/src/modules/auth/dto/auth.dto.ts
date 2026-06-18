import { IsEmail, IsNotEmpty, IsString, MinLength, IsOptional, IsIn } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class LoginDto {
  @ApiProperty({ example: 'admin@amc3d.com' }) @IsEmail() email: string;
  @ApiProperty({ example: 'senha123' }) @IsNotEmpty() password: string;
}

export class RegisterDto {
  @ApiProperty({ example: 'admin@amc3d.com' }) @IsEmail() email: string;
  @ApiProperty({ example: 'senha123' }) @IsString() @MinLength(6) password: string;
  @ApiProperty({ example: 'Administrador' }) @IsNotEmpty() name: string;
  @ApiPropertyOptional({ enum: ['admin','tech','sales'] })
  @IsOptional() @IsIn(['admin','tech','sales']) role?: string;
}

export class RefreshDto {
  @ApiProperty() @IsNotEmpty() refreshToken: string;
}
