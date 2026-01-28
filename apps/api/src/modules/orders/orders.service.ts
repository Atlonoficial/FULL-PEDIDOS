import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { OrdersGateway } from '../../websocket/orders.gateway';
import { CreateOrderDto } from './dto/create-order.dto';

// Tipos de status (SQLite não suporta enums)
type OrderStatus = 'PENDING' | 'CONFIRMED' | 'PREPARING' | 'READY' | 'OUT_FOR_DELIVERY' | 'DELIVERED' | 'CANCELLED';
type PaymentStatus = 'PENDING' | 'PROCESSING' | 'APPROVED' | 'REJECTED' | 'REFUNDED' | 'CANCELLED';

@Injectable()
export class OrdersService {
    constructor(
        private prisma: PrismaService,
        private ordersGateway: OrdersGateway,
    ) { }

    async create(storeId: string, dto: CreateOrderDto) {
        // Busca ou cria cliente
        let customer = await this.prisma.customer.findFirst({
            where: { phone: dto.customer.phone, storeId },
        });

        if (!customer) {
            customer = await this.prisma.customer.create({
                data: {
                    ...dto.customer,
                    storeId,
                },
            });
        }

        // Cria ou busca endereço se for delivery
        let addressId: string | null = null;
        if (dto.deliveryType === 'DELIVERY' && dto.address) {
            const address = await this.prisma.address.create({
                data: {
                    ...dto.address,
                    customerId: customer.id,
                },
            });
            addressId = address.id;
        }

        // Busca último orderNumber do store
        const lastOrder = await this.prisma.order.findFirst({
            where: { storeId },
            orderBy: { orderNumber: 'desc' },
        });
        const orderNumber = (lastOrder?.orderNumber || 0) + 1;

        // Calcula valores
        let subtotal = 0;
        const itemsData = [];

        for (const item of dto.items) {
            const product = await this.prisma.product.findUnique({
                where: { id: item.productId },
                include: { variations: true },
            });

            if (!product) {
                throw new BadRequestException(`Produto ${item.productId} não encontrado`);
            }

            let unitPrice = Number(product.promoPrice || product.price);

            if (item.variationId) {
                const variation = product.variations.find(v => v.id === item.variationId);
                if (variation) {
                    unitPrice = Number(variation.price);
                }
            }

            const itemTotal = unitPrice * item.quantity;
            subtotal += itemTotal;

            itemsData.push({
                productId: item.productId,
                variationId: item.variationId,
                quantity: item.quantity,
                unitPrice,
                total: itemTotal,
                notes: item.notes,
            });
        }

        // Busca taxa de entrega do store
        const store = await this.prisma.store.findUnique({ where: { id: storeId } });
        const deliveryFee = dto.deliveryType === 'DELIVERY' ? Number(store?.deliveryFee || 0) : 0;

        // Aplica cupom se existir
        let discount = 0;
        let couponId: string | null = null;

        if (dto.couponCode) {
            const coupon = await this.prisma.coupon.findFirst({
                where: {
                    code: dto.couponCode,
                    storeId,
                    isActive: true,
                    validFrom: { lte: new Date() },
                    validUntil: { gte: new Date() },
                },
            });

            if (coupon) {
                if (!coupon.minOrderValue || subtotal >= Number(coupon.minOrderValue)) {
                    if (coupon.type === 'PERCENTAGE') {
                        discount = subtotal * (Number(coupon.value) / 100);
                        if (coupon.maxDiscount && discount > Number(coupon.maxDiscount)) {
                            discount = Number(coupon.maxDiscount);
                        }
                    } else {
                        discount = Number(coupon.value);
                    }
                    couponId = coupon.id;

                    // Incrementa usos
                    await this.prisma.coupon.update({
                        where: { id: coupon.id },
                        data: { usesCount: { increment: 1 } },
                    });
                }
            }
        }

        const total = subtotal + deliveryFee - discount;

        // Cria pedido
        const order = await this.prisma.order.create({
            data: {
                orderNumber,
                storeId,
                customerId: customer.id,
                addressId,
                couponId,
                deliveryType: dto.deliveryType,
                paymentMethod: dto.paymentMethod,
                changeFor: dto.changeFor,
                subtotal,
                deliveryFee,
                discount,
                total,
                notes: dto.notes,
                scheduledFor: dto.scheduledFor,
                items: {
                    create: itemsData,
                },
                statusHistory: {
                    create: {
                        status: 'PENDING',
                    },
                },
            },
            include: {
                customer: true,
                address: true,
                items: {
                    include: {
                        product: true,
                        variation: true,
                    },
                },
            },
        });

        // Notifica via WebSocket
        this.ordersGateway.notifyNewOrder(storeId, order);

        return order;
    }

    async findAll(storeId: string, options?: {
        status?: OrderStatus;
        dateFrom?: Date;
        dateTo?: Date;
        page?: number;
        limit?: number;
    }) {
        const where: any = { storeId };

        if (options?.status) {
            where.status = options.status;
        }

        if (options?.dateFrom || options?.dateTo) {
            where.createdAt = {};
            if (options?.dateFrom) where.createdAt.gte = options.dateFrom;
            if (options?.dateTo) where.createdAt.lte = options.dateTo;
        }

        const page = options?.page || 1;
        const limit = options?.limit || 20;
        const skip = (page - 1) * limit;

        const [orders, total] = await Promise.all([
            this.prisma.order.findMany({
                where,
                include: {
                    customer: true,
                    items: {
                        include: { product: true },
                    },
                },
                orderBy: { createdAt: 'desc' },
                skip,
                take: limit,
            }),
            this.prisma.order.count({ where }),
        ]);

        return {
            data: orders,
            meta: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };
    }

    async findById(id: string, storeId: string) {
        const order = await this.prisma.order.findFirst({
            where: { id, storeId },
            include: {
                customer: true,
                address: true,
                items: {
                    include: {
                        product: true,
                        variation: true,
                        complements: {
                            include: { complement: true },
                        },
                    },
                },
                statusHistory: {
                    orderBy: { createdAt: 'asc' },
                },
                coupon: true,
                payment: true,
                review: true,
            },
        });

        if (!order) {
            throw new NotFoundException('Pedido não encontrado');
        }

        return order;
    }

    async updateStatus(id: string, storeId: string, status: OrderStatus, note?: string) {
        const order = await this.prisma.order.findFirst({
            where: { id, storeId },
        });

        if (!order) {
            throw new NotFoundException('Pedido não encontrado');
        }

        // Atualiza campos de data conforme status
        const dateField: Record<string, string> = {
            CONFIRMED: 'confirmedAt',
            PREPARING: 'preparingAt',
            READY: 'readyAt',
            OUT_FOR_DELIVERY: 'dispatchedAt',
            DELIVERED: 'deliveredAt',
            CANCELLED: 'cancelledAt',
        };

        const updateData: any = {
            status,
            statusHistory: {
                create: { status, note },
            },
        };

        if (dateField[status]) {
            updateData[dateField[status]] = new Date();
        }

        if (status === 'CANCELLED' && note) {
            updateData.cancelReason = note;
        }

        if (status === 'DELIVERED') {
            updateData.paymentStatus = 'APPROVED';
        }

        const updatedOrder = await this.prisma.order.update({
            where: { id },
            data: updateData,
            include: {
                customer: true,
                items: { include: { product: true } },
            },
        });

        // Notifica via WebSocket
        this.ordersGateway.notifyOrderStatusUpdate(storeId, updatedOrder);

        return updatedOrder;
    }

    async getStats(storeId: string, period: 'today' | 'week' | 'month' = 'today') {
        const now = new Date();
        let dateFrom: Date;

        switch (period) {
            case 'week':
                dateFrom = new Date(now.setDate(now.getDate() - 7));
                break;
            case 'month':
                dateFrom = new Date(now.setMonth(now.getMonth() - 1));
                break;
            default:
                dateFrom = new Date(now.setHours(0, 0, 0, 0));
        }

        const [orders, revenue, averageTicket] = await Promise.all([
            this.prisma.order.count({
                where: {
                    storeId,
                    createdAt: { gte: dateFrom },
                    status: { not: 'CANCELLED' },
                },
            }),
            this.prisma.order.aggregate({
                where: {
                    storeId,
                    createdAt: { gte: dateFrom },
                    status: 'DELIVERED',
                },
                _sum: { total: true },
            }),
            this.prisma.order.aggregate({
                where: {
                    storeId,
                    createdAt: { gte: dateFrom },
                    status: 'DELIVERED',
                },
                _avg: { total: true },
            }),
        ]);

        return {
            ordersCount: orders,
            revenue: revenue._sum.total || 0,
            averageTicket: averageTicket._avg.total || 0,
        };
    }
}
