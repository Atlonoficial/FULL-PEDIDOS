import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional, IsDateString, IsIn } from 'class-validator';

export class CreateCampaignDto {
    @ApiProperty({ example: 'Promoção de Verão! 🔥' })
    @IsString()
    @IsNotEmpty()
    title: string;

    @ApiProperty({ example: 'Todas as pizzas com 20% de desconto hoje!' })
    @IsString()
    @IsNotEmpty()
    body: string;

    @ApiPropertyOptional({ example: 'https://exemplo.com/icone.png' })
    @IsOptional()
    @IsString()
    icon?: string;

    @ApiPropertyOptional({ example: 'https://exemplo.com/banner.jpg' })
    @IsOptional()
    @IsString()
    image?: string;

    @ApiPropertyOptional({ example: '/promocoes' })
    @IsOptional()
    @IsString()
    url?: string;

    @ApiPropertyOptional({ example: 'all', enum: ['all', 'customers', 'segment'] })
    @IsOptional()
    @IsIn(['all', 'customers', 'segment'])
    targetType?: string;

    @ApiPropertyOptional({ example: '{"lastOrderDays": 30}' })
    @IsOptional()
    @IsString()
    targetFilter?: string;

    @ApiPropertyOptional({ example: '2026-01-27T10:00:00Z' })
    @IsOptional()
    @IsDateString()
    scheduledAt?: string;
}

export class UpdateCampaignDto {
    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    title?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    body?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    icon?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    image?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    url?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsIn(['all', 'customers', 'segment'])
    targetType?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    targetFilter?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsDateString()
    scheduledAt?: string;
}

export class SubscribeDto {
    @ApiProperty({ example: 'https://fcm.googleapis.com/fcm/send/...' })
    @IsString()
    @IsNotEmpty()
    endpoint: string;

    @ApiProperty({ example: 'BNcRd...key' })
    @IsString()
    @IsNotEmpty()
    p256dh: string;

    @ApiProperty({ example: 'auth_secret_here' })
    @IsString()
    @IsNotEmpty()
    auth: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    userAgent?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    customerId?: string;
}
