import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateBannerDto, UpdateBannerDto } from './dto/banner.dto';

@Injectable()
export class BannersService {
    constructor(private prisma: PrismaService) { }

    async create(storeId: string, dto: CreateBannerDto) {
        // Get max position
        const maxPosition = await this.prisma.banner.aggregate({
            where: { storeId },
            _max: { position: true },
        });

        return this.prisma.banner.create({
            data: {
                ...dto,
                storeId,
                position: dto.position ?? (maxPosition._max.position ?? -1) + 1,
                startDate: dto.startDate ? new Date(dto.startDate) : null,
                endDate: dto.endDate ? new Date(dto.endDate) : null,
            },
        });
    }

    async findAll(storeId: string, includeInactive = false) {
        const now = new Date();

        const where: any = { storeId };

        if (!includeInactive) {
            where.isActive = true;
            where.OR = [
                { startDate: null, endDate: null },
                { startDate: { lte: now }, endDate: null },
                { startDate: null, endDate: { gte: now } },
                { startDate: { lte: now }, endDate: { gte: now } },
            ];
        }

        return this.prisma.banner.findMany({
            where,
            orderBy: { position: 'asc' },
        });
    }

    async findById(id: string, storeId: string) {
        const banner = await this.prisma.banner.findFirst({
            where: { id, storeId },
        });

        if (!banner) {
            throw new NotFoundException('Banner não encontrado');
        }

        return banner;
    }

    async update(id: string, storeId: string, dto: UpdateBannerDto) {
        await this.findById(id, storeId);

        return this.prisma.banner.update({
            where: { id },
            data: {
                ...dto,
                startDate: dto.startDate ? new Date(dto.startDate) : undefined,
                endDate: dto.endDate ? new Date(dto.endDate) : undefined,
            },
        });
    }

    async delete(id: string, storeId: string) {
        await this.findById(id, storeId);

        return this.prisma.banner.delete({
            where: { id },
        });
    }

    async toggleActive(id: string, storeId: string) {
        const banner = await this.findById(id, storeId);

        return this.prisma.banner.update({
            where: { id },
            data: { isActive: !banner.isActive },
        });
    }

    async reorder(storeId: string, banners: { id: string; position: number }[]) {
        const updates = banners.map((b) =>
            this.prisma.banner.update({
                where: { id: b.id },
                data: { position: b.position },
            })
        );

        await this.prisma.$transaction(updates);

        return this.findAll(storeId, true);
    }

    // Public endpoint - for PWA
    async findPublicBanners(storeSlug: string) {
        const store = await this.prisma.store.findUnique({
            where: { slug: storeSlug },
            select: { id: true },
        });

        if (!store) {
            throw new NotFoundException('Loja não encontrada');
        }

        const now = new Date();

        return this.prisma.banner.findMany({
            where: {
                storeId: store.id,
                isActive: true,
                OR: [
                    { startDate: null, endDate: null },
                    { startDate: { lte: now }, endDate: null },
                    { startDate: null, endDate: { gte: now } },
                    { startDate: { lte: now }, endDate: { gte: now } },
                ],
            },
            orderBy: { position: 'asc' },
            select: {
                id: true,
                title: true,
                imageUrl: true,
                linkUrl: true,
                linkType: true,
                linkValue: true,
            },
        });
    }
}
