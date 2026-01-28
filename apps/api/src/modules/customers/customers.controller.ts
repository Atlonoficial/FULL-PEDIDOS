import { Controller, Get, Put, Post, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { CustomersService } from './customers.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@ApiTags('customers')
@Controller('stores/:storeId/customers')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class CustomersController {
    constructor(private readonly customersService: CustomersService) { }

    @Get()
    @ApiOperation({ summary: 'Listar clientes' })
    async findAll(
        @Param('storeId') storeId: string,
        @Query('search') search?: string,
        @Query('page') page?: string,
        @Query('limit') limit?: string,
    ) {
        return this.customersService.findAll(storeId, {
            search,
            page: page ? parseInt(page) : 1,
            limit: limit ? parseInt(limit) : 20,
        });
    }

    @Get('stats')
    @ApiOperation({ summary: 'Estatísticas de clientes' })
    async getStats(@Param('storeId') storeId: string) {
        return this.customersService.getStats(storeId);
    }

    @Get(':id')
    @ApiOperation({ summary: 'Buscar cliente por ID' })
    async findById(@Param('storeId') storeId: string, @Param('id') id: string) {
        return this.customersService.findById(id, storeId);
    }

    @Put(':id')
    @ApiOperation({ summary: 'Atualizar cliente' })
    async update(
        @Param('storeId') storeId: string,
        @Param('id') id: string,
        @Body() data: any,
    ) {
        return this.customersService.update(id, storeId, data);
    }

    @Post(':id/addresses')
    @ApiOperation({ summary: 'Adicionar endereço ao cliente' })
    async addAddress(
        @Param('storeId') storeId: string,
        @Param('id') customerId: string,
        @Body() data: any,
    ) {
        return this.customersService.addAddress(customerId, storeId, data);
    }
}
