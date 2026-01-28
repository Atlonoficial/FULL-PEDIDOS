import { Controller, Get, Query, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { FinancialService } from './financial.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@ApiTags('financial')
@Controller('stores/:storeId/financial')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class FinancialController {
    constructor(private readonly financialService: FinancialService) { }

    @Get('dashboard')
    @ApiOperation({ summary: 'Dashboard financeiro' })
    @ApiQuery({ name: 'period', required: false, enum: ['today', 'week', 'month', 'year'] })
    async getDashboard(
        @Param('storeId') storeId: string,
        @Query('period') period?: 'today' | 'week' | 'month' | 'year',
    ) {
        return this.financialService.getDashboard(storeId, period);
    }

    @Get('orders-report')
    @ApiOperation({ summary: 'Relatório de pedidos por período' })
    @ApiQuery({ name: 'startDate', required: true })
    @ApiQuery({ name: 'endDate', required: true })
    @ApiQuery({ name: 'status', required: false })
    async getOrdersReport(
        @Param('storeId') storeId: string,
        @Query('startDate') startDate: string,
        @Query('endDate') endDate: string,
        @Query('status') status?: string,
    ) {
        return this.financialService.getOrdersReport(storeId, startDate, endDate, status);
    }

    @Get('top-products')
    @ApiOperation({ summary: 'Produtos mais vendidos' })
    @ApiQuery({ name: 'period', required: false, enum: ['week', 'month', 'year'] })
    @ApiQuery({ name: 'limit', required: false })
    async getTopProducts(
        @Param('storeId') storeId: string,
        @Query('period') period?: 'week' | 'month' | 'year',
        @Query('limit') limit?: string,
    ) {
        return this.financialService.getTopProducts(
            storeId,
            period,
            limit ? parseInt(limit) : 10,
        );
    }
}
