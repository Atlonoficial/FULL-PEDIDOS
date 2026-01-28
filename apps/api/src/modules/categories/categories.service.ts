import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class CategoriesService {
    constructor(private prisma: PrismaService) { }

    async create(storeId: string, data: any) {
        const maxOrder = await this.prisma.category.aggregate({
            where: { storeId },
            _max: { order: true },
        });

        return this.prisma.category.create({
            data: {
                ...data,
                storeId,
                order: (maxOrder._max.order || 0) + 1,
            },
        });
    }

    async findAll(storeId: string, includeProducts = false) {
        return this.prisma.category.findMany({
            where: { storeId },
            include: includeProducts ? {
                products: {
                    where: { isActive: true },
                    orderBy: { createdAt: 'desc' },
                },
                _count: { select: { products: true } },
            } : {
                _count: { select: { products: true } },
            },
            orderBy: { order: 'asc' },
        });
    }

    async findById(id: string, storeId: string) {
        const category = await this.prisma.category.findFirst({
            where: { id, storeId },
            include: {
                products: { where: { isActive: true } },
            },
        });

        if (!category) {
            throw new NotFoundException('Categoria não encontrada');
        }

        return category;
    }

    async update(id: string, storeId: string, data: any) {
        const category = await this.prisma.category.findFirst({
            where: { id, storeId },
        });

        if (!category) {
            throw new NotFoundException('Categoria não encontrada');
        }

        return this.prisma.category.update({
            where: { id },
            data,
        });
    }

    async reorder(storeId: string, orderedIds: string[]) {
        const updates = orderedIds.map((id, index) =>
            this.prisma.category.update({
                where: { id },
                data: { order: index },
            })
        );

        await this.prisma.$transaction(updates);
        return { message: 'Ordem atualizada' };
    }

    async delete(id: string, storeId: string) {
        const category = await this.prisma.category.findFirst({
            where: { id, storeId },
            include: { _count: { select: { products: true } } },
        });

        if (!category) {
            throw new NotFoundException('Categoria não encontrada');
        }

        if (category._count.products > 0) {
            throw new Error('Não é possível excluir categoria com produtos');
        }

        await this.prisma.category.delete({ where: { id } });
        return { message: 'Categoria removida' };
    }
}
