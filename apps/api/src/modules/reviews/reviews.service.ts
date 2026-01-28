import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class ReviewsService {
    constructor(private prisma: PrismaService) { }

    async create(storeId: string, data: any) {
        // Verifica se pedido existe e pertence ao store
        const order = await this.prisma.order.findFirst({
            where: { id: data.orderId, storeId, status: 'DELIVERED' },
            include: { review: true },
        });

        if (!order) {
            throw new NotFoundException('Pedido não encontrado ou não entregue');
        }

        if (order.review) {
            throw new BadRequestException('Este pedido já foi avaliado');
        }

        return this.prisma.review.create({
            data: {
                ...data,
                storeId,
                customerId: order.customerId,
            },
            include: {
                customer: { select: { name: true } },
                order: { select: { orderNumber: true, createdAt: true } },
            },
        });
    }

    async findAll(storeId: string, options?: {
        rating?: number;
        page?: number;
        limit?: number;
    }) {
        const where: any = { storeId, isVisible: true };

        if (options?.rating) {
            where.rating = options.rating;
        }

        const page = options?.page || 1;
        const limit = options?.limit || 20;
        const skip = (page - 1) * limit;

        const [reviews, total, stats] = await Promise.all([
            this.prisma.review.findMany({
                where,
                include: {
                    customer: { select: { name: true } },
                    order: { select: { orderNumber: true } },
                },
                orderBy: { createdAt: 'desc' },
                skip,
                take: limit,
            }),
            this.prisma.review.count({ where }),
            this.getStats(storeId),
        ]);

        return {
            data: reviews,
            stats,
            meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
        };
    }

    async getStats(storeId: string) {
        const reviews = await this.prisma.review.findMany({
            where: { storeId, isVisible: true },
            select: { rating: true },
        });

        const total = reviews.length;
        if (total === 0) {
            return { average: 0, total: 0, distribution: {} };
        }

        const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
        const average = sum / total;

        // Distribuição por estrelas
        const distribution: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
        reviews.forEach(r => {
            distribution[r.rating] = (distribution[r.rating] || 0) + 1;
        });

        return { average: Math.round(average * 10) / 10, total, distribution };
    }

    async respond(id: string, storeId: string, response: string) {
        const review = await this.prisma.review.findFirst({
            where: { id, storeId },
        });

        if (!review) {
            throw new NotFoundException('Avaliação não encontrada');
        }

        return this.prisma.review.update({
            where: { id },
            data: { response, respondedAt: new Date() },
        });
    }

    async toggleVisibility(id: string, storeId: string) {
        const review = await this.prisma.review.findFirst({
            where: { id, storeId },
        });

        if (!review) {
            throw new NotFoundException('Avaliação não encontrada');
        }

        return this.prisma.review.update({
            where: { id },
            data: { isVisible: !review.isVisible },
        });
    }
}
