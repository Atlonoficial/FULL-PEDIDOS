import { Controller, Get, Post, Put, Patch, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { CategoriesService } from './categories.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@ApiTags('categories')
@Controller('stores/:storeId/categories')
export class CategoriesController {
    constructor(private readonly categoriesService: CategoriesService) { }

    @Post()
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Criar categoria' })
    async create(@Param('storeId') storeId: string, @Body() data: any) {
        return this.categoriesService.create(storeId, data);
    }

    @Get()
    @ApiOperation({ summary: 'Listar categorias' })
    async findAll(
        @Param('storeId') storeId: string,
        @Query('includeProducts') includeProducts?: string,
    ) {
        return this.categoriesService.findAll(storeId, includeProducts === 'true');
    }

    @Get(':id')
    @ApiOperation({ summary: 'Buscar categoria' })
    async findById(@Param('storeId') storeId: string, @Param('id') id: string) {
        return this.categoriesService.findById(id, storeId);
    }

    @Put(':id')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Atualizar categoria' })
    async update(@Param('storeId') storeId: string, @Param('id') id: string, @Body() data: any) {
        return this.categoriesService.update(id, storeId, data);
    }

    @Patch('reorder')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Reordenar categorias' })
    async reorder(@Param('storeId') storeId: string, @Body() body: { orderedIds: string[] }) {
        return this.categoriesService.reorder(storeId, body.orderedIds);
    }

    @Delete(':id')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Remover categoria' })
    async delete(@Param('storeId') storeId: string, @Param('id') id: string) {
        return this.categoriesService.delete(id, storeId);
    }
}
