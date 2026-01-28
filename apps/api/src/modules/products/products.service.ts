import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';

@Injectable()
export class ProductsService {
    constructor(private prisma: PrismaService) { }

    async create(storeId: string, dto: CreateProductDto) {
        // Valida se categoria existe e pertence ao store
        const category = await this.prisma.category.findFirst({
            where: { id: dto.categoryId, storeId },
        });

        if (!category) {
            throw new NotFoundException('Categoria não encontrada');
        }

        return this.prisma.product.create({
            data: {
                ...dto,
                storeId,
            },
            include: {
                category: true,
                variations: true,
                complementGroups: {
                    include: {
                        complements: true,
                    },
                },
            },
        });
    }

    async findAll(storeId: string, options?: {
        categoryId?: string;
        isActive?: boolean;
        isFeatured?: boolean;
        search?: string;
    }) {
        const where: any = { storeId };

        if (options?.categoryId) {
            where.categoryId = options.categoryId;
        }

        if (options?.isActive !== undefined) {
            where.isActive = options.isActive;
        }

        if (options?.isFeatured !== undefined) {
            where.isFeatured = options.isFeatured;
        }

        if (options?.search) {
            where.OR = [
                { name: { contains: options.search, mode: 'insensitive' } },
                { description: { contains: options.search, mode: 'insensitive' } },
            ];
        }

        return this.prisma.product.findMany({
            where,
            include: {
                category: {
                    select: { id: true, name: true, icon: true },
                },
                variations: {
                    where: { isActive: true },
                    orderBy: { order: 'asc' },
                },
                _count: {
                    select: { orderItems: true },
                },
            },
            orderBy: [
                { isFeatured: 'desc' },
                { createdAt: 'desc' },
            ],
        });
    }

    async findById(id: string, storeId: string) {
        const product = await this.prisma.product.findFirst({
            where: { id, storeId },
            include: {
                category: true,
                variations: {
                    orderBy: { order: 'asc' },
                },
                complementGroups: {
                    orderBy: { order: 'asc' },
                    include: {
                        complements: {
                            where: { isActive: true },
                            orderBy: { order: 'asc' },
                        },
                    },
                },
            },
        });

        if (!product) {
            throw new NotFoundException('Produto não encontrado');
        }

        return product;
    }

    async update(id: string, storeId: string, dto: UpdateProductDto) {
        const product = await this.prisma.product.findFirst({
            where: { id, storeId },
        });

        if (!product) {
            throw new NotFoundException('Produto não encontrado');
        }

        return this.prisma.product.update({
            where: { id },
            data: dto,
            include: {
                category: true,
                variations: true,
            },
        });
    }

    async toggleStatus(id: string, storeId: string) {
        const product = await this.prisma.product.findFirst({
            where: { id, storeId },
        });

        if (!product) {
            throw new NotFoundException('Produto não encontrado');
        }

        return this.prisma.product.update({
            where: { id },
            data: { isActive: !product.isActive },
        });
    }

    async delete(id: string, storeId: string) {
        const product = await this.prisma.product.findFirst({
            where: { id, storeId },
        });

        if (!product) {
            throw new NotFoundException('Produto não encontrado');
        }

        await this.prisma.product.delete({ where: { id } });

        return { message: 'Produto removido com sucesso' };
    }

    // Variações
    async addVariation(productId: string, storeId: string, data: any) {
        const product = await this.prisma.product.findFirst({
            where: { id: productId, storeId },
        });

        if (!product) {
            throw new NotFoundException('Produto não encontrado');
        }

        return this.prisma.productVariation.create({
            data: {
                ...data,
                productId,
            },
        });
    }

    // Complementos
    async addComplementGroup(productId: string, storeId: string, data: any) {
        const product = await this.prisma.product.findFirst({
            where: { id: productId, storeId },
        });

        if (!product) {
            throw new NotFoundException('Produto não encontrado');
        }

        return this.prisma.complementGroup.create({
            data: {
                ...data,
                productId,
                complements: data.complements ? {
                    create: data.complements,
                } : undefined,
            },
            include: {
                complements: true,
            },
        });
    }
}
