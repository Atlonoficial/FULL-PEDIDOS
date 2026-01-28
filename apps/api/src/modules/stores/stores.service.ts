import { Injectable, NotFoundException, ConflictException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateStoreDto } from './dto/create-store.dto';
import { UpdateStoreDto } from './dto/update-store.dto';

@Injectable()
export class StoresService {
    constructor(private prisma: PrismaService) { }

    async create(userId: string, dto: CreateStoreDto) {
        // Verifica se slug já existe
        const existingStore = await this.prisma.store.findUnique({
            where: { slug: dto.slug },
        });

        if (existingStore) {
            throw new ConflictException('Este slug já está em uso');
        }

        const store = await this.prisma.store.create({
            data: {
                ...dto,
                userId,
                settings: {
                    create: {
                        primaryColor: '#FF6B35',
                        secondaryColor: '#004E89',
                        accentColor: '#F7931E',
                    },
                },
            },
            include: {
                settings: true,
            },
        });

        return store;
    }

    async findAll(userId: string) {
        return this.prisma.store.findMany({
            where: { userId },
            include: {
                settings: true,
                _count: {
                    select: {
                        products: true,
                        orders: true,
                        customers: true,
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
    }

    async findById(id: string) {
        const store = await this.prisma.store.findUnique({
            where: { id },
            include: {
                settings: true,
                operatingHours: {
                    orderBy: { dayOfWeek: 'asc' },
                },
                deliveryZones: true,
            },
        });

        if (!store) {
            throw new NotFoundException('Estabelecimento não encontrado');
        }

        return store;
    }

    async findBySlug(slug: string) {
        const store = await this.prisma.store.findUnique({
            where: { slug },
            include: {
                settings: true,
                operatingHours: {
                    where: { isActive: true },
                    orderBy: { dayOfWeek: 'asc' },
                },
                categories: {
                    where: { isActive: true },
                    orderBy: { order: 'asc' },
                },
            },
        });

        if (!store) {
            throw new NotFoundException('Estabelecimento não encontrado');
        }

        if (!store.isActive) {
            throw new NotFoundException('Estabelecimento indisponível');
        }

        return store;
    }

    async update(id: string, userId: string, dto: UpdateStoreDto) {
        const store = await this.prisma.store.findUnique({
            where: { id },
        });

        if (!store) {
            throw new NotFoundException('Estabelecimento não encontrado');
        }

        if (store.userId !== userId) {
            throw new ForbiddenException('Você não tem permissão para editar este estabelecimento');
        }

        // Se mudou o slug, verifica se já existe
        if (dto.slug && dto.slug !== store.slug) {
            const existingSlug = await this.prisma.store.findUnique({
                where: { slug: dto.slug },
            });

            if (existingSlug) {
                throw new ConflictException('Este slug já está em uso');
            }
        }

        return this.prisma.store.update({
            where: { id },
            data: dto,
            include: {
                settings: true,
            },
        });
    }

    async updateSettings(id: string, userId: string, settings: any) {
        const store = await this.prisma.store.findUnique({
            where: { id },
        });

        if (!store) {
            throw new NotFoundException('Estabelecimento não encontrado');
        }

        if (store.userId !== userId) {
            throw new ForbiddenException('Você não tem permissão');
        }

        return this.prisma.storeSettings.upsert({
            where: { storeId: id },
            update: settings,
            create: {
                storeId: id,
                ...settings,
            },
        });
    }

    async toggleStatus(id: string, userId: string) {
        const store = await this.prisma.store.findUnique({
            where: { id },
        });

        if (!store) {
            throw new NotFoundException('Estabelecimento não encontrado');
        }

        if (store.userId !== userId) {
            throw new ForbiddenException('Você não tem permissão');
        }

        return this.prisma.store.update({
            where: { id },
            data: { isOpen: !store.isOpen },
        });
    }

    async delete(id: string, userId: string) {
        const store = await this.prisma.store.findUnique({
            where: { id },
        });

        if (!store) {
            throw new NotFoundException('Estabelecimento não encontrado');
        }

        if (store.userId !== userId) {
            throw new ForbiddenException('Você não tem permissão');
        }

        await this.prisma.store.delete({
            where: { id },
        });

        return { message: 'Estabelecimento removido com sucesso' };
    }
}
