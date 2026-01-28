import {
    IsNotEmpty,
    IsString,
    IsOptional,
    IsBoolean,
    IsNumber,
    Min,
    Matches,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateStoreDto {
    @ApiProperty({ example: 'Pizza do Zé' })
    @IsString()
    @IsNotEmpty({ message: 'Nome é obrigatório' })
    name: string;

    @ApiProperty({ example: 'pizza-do-ze', description: 'URL amigável (só letras, números e hífens)' })
    @IsString()
    @IsNotEmpty()
    @Matches(/^[a-z0-9-]+$/, { message: 'Slug deve conter apenas letras minúsculas, números e hífens' })
    slug: string;

    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    description?: string;

    @ApiProperty({ example: '11999999999' })
    @IsString()
    @IsNotEmpty({ message: 'Telefone é obrigatório' })
    phone: string;

    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    whatsapp?: string;

    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    email?: string;

    @ApiProperty({ example: 'Rua das Flores' })
    @IsString()
    @IsNotEmpty()
    address: string;

    @ApiPropertyOptional({ example: '123' })
    @IsString()
    @IsOptional()
    addressNumber?: string;

    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    complement?: string;

    @ApiProperty({ example: 'Centro' })
    @IsString()
    @IsNotEmpty()
    neighborhood: string;

    @ApiProperty({ example: 'São Paulo' })
    @IsString()
    @IsNotEmpty()
    city: string;

    @ApiProperty({ example: 'SP' })
    @IsString()
    @IsNotEmpty()
    state: string;

    @ApiProperty({ example: '01234-567' })
    @IsString()
    @IsNotEmpty()
    zipCode: string;

    @ApiPropertyOptional()
    @IsNumber()
    @IsOptional()
    minOrderValue?: number;

    @ApiPropertyOptional()
    @IsNumber()
    @IsOptional()
    @Min(0)
    deliveryFee?: number;

    @ApiPropertyOptional()
    @IsNumber()
    @IsOptional()
    @Min(0)
    deliveryRadius?: number;

    @ApiPropertyOptional()
    @IsNumber()
    @IsOptional()
    @Min(1)
    avgPrepTime?: number;

    @ApiPropertyOptional()
    @IsBoolean()
    @IsOptional()
    isActive?: boolean;
}
