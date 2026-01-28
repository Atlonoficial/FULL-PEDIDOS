import { Controller, Get, Post, Patch, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

type OrderStatus = 'PENDING' | 'CONFIRMED' | 'PREPARING' | 'READY' | 'OUT_FOR_DELIVERY' | 'DELIVERED' | 'CANCELLED';

@ApiTags('orders')
@Controller('stores/:storeId/orders')
export class OrdersController {
    constructor(private readonly ordersService: OrdersService) { }

    @Post()
    @ApiOperation({ summary: 'Criar novo pedido (público - PWA)' })
    async create(@Param('storeId') storeId: string, @Body() dto: CreateOrderDto) {
        return this.ordersService.create(storeId, dto);
    }

    @Get()
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Listar pedidos' })
    @ApiQuery({ name: 'status', required: false, enum: ['PENDING', 'CONFIRMED', 'PREPARING', 'READY', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED'] })
    @ApiQuery({ name: 'page', required: false })
    @ApiQuery({ name: 'limit', required: false })
    async findAll(
        @Param('storeId') storeId: string,
        @Query('status') status?: OrderStatus,
        @Query('page') page?: string,
        @Query('limit') limit?: string,
    ) {
        return this.ordersService.findAll(storeId, {
            status,
            page: page ? parseInt(page) : 1,
            limit: limit ? parseInt(limit) : 20,
        });
    }

    @Get('stats')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Estatísticas de pedidos' })
    @ApiQuery({ name: 'period', required: false, enum: ['today', 'week', 'month'] })
    async getStats(
        @Param('storeId') storeId: string,
        @Query('period') period?: 'today' | 'week' | 'month',
    ) {
        return this.ordersService.getStats(storeId, period);
    }

    @Get(':id')
    @ApiOperation({ summary: 'Buscar pedido por ID' })
    async findById(@Param('storeId') storeId: string, @Param('id') id: string) {
        return this.ordersService.findById(id, storeId);
    }

    @Patch(':id/status')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Atualizar status do pedido' })
    async updateStatus(
        @Param('storeId') storeId: string,
        @Param('id') id: string,
        @Body() body: { status: OrderStatus; note?: string },
    ) {
        return this.ordersService.updateStatus(id, storeId, body.status, body.note);
    }
}
