import { Controller, Get, Post, Put, Patch, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { CouponsService } from './coupons.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@ApiTags('coupons')
@Controller('stores/:storeId/coupons')
export class CouponsController {
    constructor(private readonly couponsService: CouponsService) { }

    @Post()
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Criar cupom' })
    async create(@Param('storeId') storeId: string, @Body() data: any) {
        return this.couponsService.create(storeId, data);
    }

    @Get()
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Listar cupons' })
    async findAll(
        @Param('storeId') storeId: string,
        @Query('includeExpired') includeExpired?: string,
    ) {
        return this.couponsService.findAll(storeId, includeExpired === 'true');
    }

    @Post('validate')
    @ApiOperation({ summary: 'Validar cupom (público)' })
    async validate(
        @Param('storeId') storeId: string,
        @Body() body: { code: string; orderValue: number; customerId?: string },
    ) {
        return this.couponsService.validate(storeId, body.code, body.orderValue, body.customerId);
    }

    @Get(':id')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Buscar cupom' })
    async findById(@Param('storeId') storeId: string, @Param('id') id: string) {
        return this.couponsService.findById(id, storeId);
    }

    @Put(':id')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Atualizar cupom' })
    async update(@Param('storeId') storeId: string, @Param('id') id: string, @Body() data: any) {
        return this.couponsService.update(id, storeId, data);
    }

    @Patch(':id/toggle')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Ativar/Desativar cupom' })
    async toggleStatus(@Param('storeId') storeId: string, @Param('id') id: string) {
        return this.couponsService.toggleStatus(id, storeId);
    }

    @Delete(':id')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Remover cupom' })
    async delete(@Param('storeId') storeId: string, @Param('id') id: string) {
        return this.couponsService.delete(id, storeId);
    }
}
