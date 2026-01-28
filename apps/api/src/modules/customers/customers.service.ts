import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class CustomersService {
    constructor(private prisma: PrismaService) { }

    async findAll(storeId: string, options?: {
        search?: string;
        page?: number;
        limit?: number;
    }) {
        const where: any = { storeId };

        if (options?.search) {
            where.OR = [
                { name: { contains: options.search, mode: 'insensitive' } },
                { phone: { contains: options.search } },
                { email: { contains: options.search, mode: 'insensitive' } },
            ];
        }

        const page = options?.page || 1;
        const limit = options?.limit || 20;
        const skip = (page - 1) * limit;

        const [customers, total] = await Promise.all([
            this.prisma.customer.findMany({
                where,
                include: {
                    _count: { select: { orders: true } },
                    orders: {
                        where: { status: 'DELIVERED' },
                        select: { total: true },
                    },
                },
                orderBy: { createdAt: 'desc' },
                skip,
                take: limit,
            }),
            this.prisma.customer.count({ where }),
        ]);

        // Calcula total gasto por cliente
        const customersWithStats = customers.map(customer => ({
            ...customer,
            totalSpent: customer.orders.reduce((acc, o) => acc + Number(o.total), 0),
            ordersCount: customer._count.orders,
            orders: undefined,
            _count: undefined,
        }));

        return {
            data: customersWithStats,
            meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
        };
    }

    async findById(id: string, storeId: string) {
        const customer = await this.prisma.customer.findFirst({
            where: { id, storeId },
            include: {
                addresses: true,
                orders: {
                    orderBy: { createdAt: 'desc' },
                    take: 10,
                    include: {
                        items: { include: { product: true } },
                    },
                },
                favorites: {
                    include: { product: true },
                },
            },
        });

        if (!customer) {
            throw new NotFoundException('Cliente não encontrado');
        }

        return customer;
    }

    async update(id: string, storeId: string, data: any) {
        const customer = await this.prisma.customer.findFirst({
            where: { id, storeId },
        });

        if (!customer) {
            throw new NotFoundException('Cliente não encontrado');
        }

        return this.prisma.customer.update({
            where: { id },
            data,
        });
    }

    async addAddress(customerId: string, storeId: string, data: any) {
        const customer = await this.prisma.customer.findFirst({
            where: { id: customerId, storeId },
        });

        if (!customer) {
            throw new NotFoundException('Cliente não encontrado');
        }

        // Se for o primeiro endereço ou marcado como padrão
        if (data.isDefault) {
            await this.prisma.address.updateMany({
                where: { customerId },
                data: { isDefault: false },
            });
        }

        return this.prisma.address.create({
            data: {
                ...data,
                customerId,
            },
        });
    }

    async getStats(storeId: string) {
        const [total, newThisMonth, active] = await Promise.all([
            this.prisma.customer.count({ where: { storeId } }),
            this.prisma.customer.count({
                where: {
                    storeId,
                    createdAt: {
                        gte: new Date(new Date().setDate(1)), // Primeiro dia do mês
                    },
                },
            }),
            this.prisma.customer.count({
                where: {
                    storeId,
                    orders: {
                        some: {
                            createdAt: {
                                gte: new Date(new Date().setMonth(new Date().getMonth() - 3)),
                            },
                        },
                    },
                },
            }),
        ]);

        return { total, newThisMonth, active };
    }
}
