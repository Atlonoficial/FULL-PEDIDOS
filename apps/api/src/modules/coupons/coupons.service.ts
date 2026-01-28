import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class CouponsService {
    constructor(private prisma: PrismaService) { }

    async create(storeId: string, data: any) {
        // Verifica se código já existe
        const existing = await this.prisma.coupon.findFirst({
            where: { code: data.code.toUpperCase(), storeId },
        });

        if (existing) {
            throw new BadRequestException('Código de cupom já existe');
        }

        return this.prisma.coupon.create({
            data: {
                ...data,
                code: data.code.toUpperCase(),
                storeId,
            },
        });
    }

    async findAll(storeId: string, includeExpired = false) {
        const where: any = { storeId };

        if (!includeExpired) {
            where.validUntil = { gte: new Date() };
        }

        return this.prisma.coupon.findMany({
            where,
            include: {
                _count: { select: { orders: true } },
            },
            orderBy: { createdAt: 'desc' },
        });
    }

    async findById(id: string, storeId: string) {
        const coupon = await this.prisma.coupon.findFirst({
            where: { id, storeId },
            include: {
                orders: {
                    take: 10,
                    orderBy: { createdAt: 'desc' },
                    include: { customer: true },
                },
            },
        });

        if (!coupon) {
            throw new NotFoundException('Cupom não encontrado');
        }

        return coupon;
    }

    async validate(storeId: string, code: string, orderValue: number, customerId?: string) {
        const coupon = await this.prisma.coupon.findFirst({
            where: {
                code: code.toUpperCase(),
                storeId,
                isActive: true,
                validFrom: { lte: new Date() },
                validUntil: { gte: new Date() },
            },
        });

        if (!coupon) {
            return { valid: false, message: 'Cupom inválido ou expirado' };
        }

        // Verifica limite de usos
        if (coupon.maxUses && coupon.usesCount >= coupon.maxUses) {
            return { valid: false, message: 'Cupom esgotado' };
        }

        // Verifica valor mínimo
        if (coupon.minOrderValue && orderValue < Number(coupon.minOrderValue)) {
            return {
                valid: false,
                message: `Pedido mínimo: R$ ${Number(coupon.minOrderValue).toFixed(2)}`,
            };
        }

        // Verifica uso por cliente
        if (customerId && coupon.maxUsesPerCustomer) {
            const usageCount = await this.prisma.order.count({
                where: { customerId, couponId: coupon.id },
            });

            if (usageCount >= coupon.maxUsesPerCustomer) {
                return { valid: false, message: 'Você já utilizou este cupom' };
            }
        }

        // Verifica primeira compra
        if (coupon.firstOrderOnly && customerId) {
            const previousOrders = await this.prisma.order.count({
                where: { customerId, storeId },
            });

            if (previousOrders > 0) {
                return { valid: false, message: 'Cupom válido apenas para primeira compra' };
            }
        }

        // Calcula desconto
        let discount: number;
        if (coupon.type === 'PERCENTAGE') {
            discount = orderValue * (Number(coupon.value) / 100);
            if (coupon.maxDiscount && discount > Number(coupon.maxDiscount)) {
                discount = Number(coupon.maxDiscount);
            }
        } else {
            discount = Number(coupon.value);
        }

        return {
            valid: true,
            coupon: {
                id: coupon.id,
                code: coupon.code,
                type: coupon.type,
                value: coupon.value,
            },
            discount,
        };
    }

    async update(id: string, storeId: string, data: any) {
        const coupon = await this.prisma.coupon.findFirst({
            where: { id, storeId },
        });

        if (!coupon) {
            throw new NotFoundException('Cupom não encontrado');
        }

        return this.prisma.coupon.update({
            where: { id },
            data: {
                ...data,
                code: data.code?.toUpperCase(),
            },
        });
    }

    async toggleStatus(id: string, storeId: string) {
        const coupon = await this.prisma.coupon.findFirst({
            where: { id, storeId },
        });

        if (!coupon) {
            throw new NotFoundException('Cupom não encontrado');
        }

        return this.prisma.coupon.update({
            where: { id },
            data: { isActive: !coupon.isActive },
        });
    }

    async delete(id: string, storeId: string) {
        const coupon = await this.prisma.coupon.findFirst({
            where: { id, storeId },
        });

        if (!coupon) {
            throw new NotFoundException('Cupom não encontrado');
        }

        await this.prisma.coupon.delete({ where: { id } });
        return { message: 'Cupom removido' };
    }
}
