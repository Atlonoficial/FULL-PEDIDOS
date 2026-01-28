import {
    IsNotEmpty,
    IsString,
    IsOptional,
    IsBoolean,
    IsNumber,
    Min,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateProductDto {
    @ApiProperty({ example: 'Pizza Margherita' })
    @IsString()
    @IsNotEmpty()
    name: string;

    @ApiPropertyOptional({ example: 'Deliciosa pizza com molho de tomate e queijo' })
    @IsString()
    @IsOptional()
    description?: string;

    @ApiProperty({ example: 45.90 })
    @IsNumber()
    @Min(0)
    price: number;

    @ApiPropertyOptional({ example: 39.90 })
    @IsNumber()
    @IsOptional()
    @Min(0)
    promoPrice?: number;

    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    image?: string;

    @ApiPropertyOptional({ description: 'JSON string of image URLs' })
    @IsString()
    @IsOptional()
    images?: string; // Mudado de string[] para string (JSON)

    @ApiProperty({ description: 'ID da categoria' })
    @IsString()
    @IsNotEmpty()
    categoryId: string;

    @ApiPropertyOptional({ example: 30 })
    @IsNumber()
    @IsOptional()
    @Min(1)
    prepTime?: number;

    @ApiPropertyOptional()
    @IsNumber()
    @IsOptional()
    stock?: number;

    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    sku?: string;

    @ApiPropertyOptional({ default: true })
    @IsBoolean()
    @IsOptional()
    isActive?: boolean;

    @ApiPropertyOptional({ default: false })
    @IsBoolean()
    @IsOptional()
    isFeatured?: boolean;
}
