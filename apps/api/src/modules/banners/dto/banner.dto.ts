import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, IsBoolean, IsDateString, IsInt, Min, IsUrl, IsIn } from 'class-validator';

export class CreateBannerDto {
    @ApiProperty({ example: 'Promoção de Verão' })
    @IsString()
    title: string;

    @ApiProperty({ example: 'https://example.com/banner.jpg' })
    @IsString()
    imageUrl: string;

    @ApiPropertyOptional({ example: 'https://example.com/promo' })
    @IsOptional()
    @IsString()
    linkUrl?: string;

    @ApiPropertyOptional({ enum: ['none', 'product', 'category', 'external'], default: 'none' })
    @IsOptional()
    @IsIn(['none', 'product', 'category', 'external'])
    linkType?: string;

    @ApiPropertyOptional({ example: 'product-uuid-here' })
    @IsOptional()
    @IsString()
    linkValue?: string;

    @ApiPropertyOptional({ example: 0 })
    @IsOptional()
    @IsInt()
    @Min(0)
    position?: number;

    @ApiPropertyOptional({ example: true })
    @IsOptional()
    @IsBoolean()
    isActive?: boolean;

    @ApiPropertyOptional({ example: '2026-01-01T00:00:00Z' })
    @IsOptional()
    @IsDateString()
    startDate?: string;

    @ApiPropertyOptional({ example: '2026-12-31T23:59:59Z' })
    @IsOptional()
    @IsDateString()
    endDate?: string;
}

export class UpdateBannerDto extends CreateBannerDto { }

export class ReorderBannersDto {
    @ApiProperty({ example: [{ id: 'banner-id', position: 0 }] })
    banners: { id: string; position: number }[];
}
