import { Controller, Get, Param } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { PrismaService } from '../../prisma/prisma.service';

@ApiTags('public')
@Controller('public/stores')
export class PublicStoresController {
    constructor(private prisma: PrismaService) { }

    @Get(':slug')
    @ApiOperation({ summary: 'Buscar loja por slug (público - PWA)' })
    async findBySlug(@Param('slug') slug: string) {
        const store = await this.prisma.store.findUnique({
            where: { slug },
            select: {
                id: true,
                slug: true,
                name: true,
                description: true,
                logo: true,
                banner: true,
                phone: true,
                whatsapp: true,
                address: true,
                addressNumber: true,
                neighborhood: true,
                city: true,
                state: true,
                isOpen: true,
                minOrderValue: true,
                deliveryFee: true,
                deliveryRadius: true,
                avgPrepTime: true,
                settings: true,
                operatingHours: true,
            },
        });

        return store;
    }

    @Get(':slug/categories')
    @ApiOperation({ summary: 'Listar categorias da loja (público - PWA)' })
    async findCategories(@Param('slug') slug: string) {
        const store = await this.prisma.store.findUnique({
            where: { slug },
            select: { id: true },
        });

        if (!store) return [];

        return this.prisma.category.findMany({
            where: { storeId: store.id, isActive: true },
            orderBy: { order: 'asc' },
            select: {
                id: true,
                name: true,
                icon: true,
                order: true,
            },
        });
    }

    @Get(':slug/products')
    @ApiOperation({ summary: 'Listar produtos da loja (público - PWA)' })
    async findProducts(@Param('slug') slug: string) {
        const store = await this.prisma.store.findUnique({
            where: { slug },
            select: { id: true },
        });

        if (!store) return [];

        return this.prisma.product.findMany({
            where: { storeId: store.id, isActive: true },
            orderBy: [{ isFeatured: 'desc' }, { createdAt: 'desc' }],
            select: {
                id: true,
                name: true,
                description: true,
                image: true,
                price: true,
                promoPrice: true,
                isFeatured: true,
                categoryId: true,
            },
        });
    }
}
