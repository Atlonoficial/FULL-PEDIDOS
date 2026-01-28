import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class FinancialService {
    constructor(private prisma: PrismaService) { }

    async getDashboard(storeId: string, period: 'today' | 'week' | 'month' | 'year' = 'month') {
        const now = new Date();
        let startDate: Date;

        switch (period) {
            case 'today':
                startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
                break;
            case 'week':
                startDate = new Date(now.setDate(now.getDate() - 7));
                break;
            case 'month':
                startDate = new Date(now.getFullYear(), now.getMonth(), 1);
                break;
            case 'year':
                startDate = new Date(now.getFullYear(), 0, 1);
                break;
        }

        const endDate = new Date();

        // Orders in period
        const orders = await this.prisma.order.findMany({
            where: {
                storeId,
                createdAt: { gte: startDate, lte: endDate },
                status: { not: 'CANCELLED' },
            },
            select: {
                id: true,
                total: true,
                subtotal: true,
                deliveryFee: true,
                discount: true,
                paymentMethod: true,
                paymentStatus: true,
                createdAt: true,
            },
        });

        // Calculate totals
        const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);
        const totalSubtotal = orders.reduce((sum, o) => sum + o.subtotal, 0);
        const totalDeliveryFees = orders.reduce((sum, o) => sum + (o.deliveryFee || 0), 0);
        const totalDiscounts = orders.reduce((sum, o) => sum + (o.discount || 0), 0);

        // Payment methods breakdown
        const paymentMethods: Record<string, { count: number; total: number }> = {};
        orders.forEach((o) => {
            const method = o.paymentMethod || 'Não informado';
            if (!paymentMethods[method]) {
                paymentMethods[method] = { count: 0, total: 0 };
            }
            paymentMethods[method].count++;
            paymentMethods[method].total += o.total;
        });

        // Payment status breakdown
        const paymentStatuses: Record<string, number> = {};
        orders.forEach((o) => {
            const status = o.paymentStatus || 'PENDING';
            paymentStatuses[status] = (paymentStatuses[status] || 0) + 1;
        });

        // Daily breakdown (for charts)
        const dailyRevenue: Record<string, number> = {};
        orders.forEach((o) => {
            const day = o.createdAt.toISOString().split('T')[0];
            dailyRevenue[day] = (dailyRevenue[day] || 0) + o.total;
        });

        // Average ticket
        const averageTicket = orders.length > 0 ? totalRevenue / orders.length : 0;

        return {
            period,
            startDate: startDate.toISOString(),
            endDate: endDate.toISOString(),
            summary: {
                totalOrders: orders.length,
                totalRevenue,
                totalSubtotal,
                totalDeliveryFees,
                totalDiscounts,
                averageTicket,
            },
            paymentMethods: Object.entries(paymentMethods).map(([method, data]) => ({
                method,
                ...data,
            })),
            paymentStatuses: Object.entries(paymentStatuses).map(([status, count]) => ({
                status,
                count,
            })),
            dailyRevenue: Object.entries(dailyRevenue)
                .map(([date, revenue]) => ({ date, revenue }))
                .sort((a, b) => a.date.localeCompare(b.date)),
        };
    }

    async getOrdersReport(
        storeId: string,
        startDate: string,
        endDate: string,
        status?: string,
    ) {
        const where: any = {
            storeId,
            createdAt: {
                gte: new Date(startDate),
                lte: new Date(endDate),
            },
        };

        if (status && status !== 'ALL') {
            where.status = status;
        }

        const orders = await this.prisma.order.findMany({
            where,
            include: {
                customer: {
                    select: { name: true, phone: true },
                },
                items: {
                    include: {
                        product: { select: { name: true } },
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
        });

        const summary = {
            totalOrders: orders.length,
            totalRevenue: orders.reduce((sum, o) => sum + o.total, 0),
            cancelled: orders.filter((o) => o.status === 'CANCELLED').length,
            delivered: orders.filter((o) => o.status === 'DELIVERED').length,
        };

        return { summary, orders };
    }

    async getTopProducts(storeId: string, period: 'week' | 'month' | 'year' = 'month', limit = 10) {
        const now = new Date();
        let startDate: Date;

        switch (period) {
            case 'week':
                startDate = new Date(now.setDate(now.getDate() - 7));
                break;
            case 'month':
                startDate = new Date(now.getFullYear(), now.getMonth(), 1);
                break;
            case 'year':
                startDate = new Date(now.getFullYear(), 0, 1);
                break;
        }

        const orderItems = await this.prisma.orderItem.findMany({
            where: {
                order: {
                    storeId,
                    createdAt: { gte: startDate },
                    status: { not: 'CANCELLED' },
                },
            },
            include: {
                product: { select: { id: true, name: true, image: true } },
            },
        });

        // Aggregate by product
        const productStats: Record<string, { product: any; quantity: number; revenue: number }> = {};

        orderItems.forEach((item) => {
            const productId = item.productId;
            if (!productStats[productId]) {
                productStats[productId] = {
                    product: item.product,
                    quantity: 0,
                    revenue: 0,
                };
            }
            productStats[productId].quantity += item.quantity;
            productStats[productId].revenue += item.total;
        });

        return Object.values(productStats)
            .sort((a, b) => b.revenue - a.revenue)
            .slice(0, limit);
    }
}
