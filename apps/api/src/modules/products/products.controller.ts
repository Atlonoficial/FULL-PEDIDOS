import {
    Controller,
    Get,
    Post,
    Put,
    Patch,
    Delete,
    Body,
    Param,
    Query,
    UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@ApiTags('products')
@Controller('stores/:storeId/products')
export class ProductsController {
    constructor(private readonly productsService: ProductsService) { }

    @Post()
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Criar produto' })
    async create(
        @Param('storeId') storeId: string,
        @Body() dto: CreateProductDto,
    ) {
        return this.productsService.create(storeId, dto);
    }

    @Get()
    @ApiOperation({ summary: 'Listar produtos do estabelecimento' })
    @ApiQuery({ name: 'categoryId', required: false })
    @ApiQuery({ name: 'isActive', required: false })
    @ApiQuery({ name: 'isFeatured', required: false })
    @ApiQuery({ name: 'search', required: false })
    async findAll(
        @Param('storeId') storeId: string,
        @Query('categoryId') categoryId?: string,
        @Query('isActive') isActive?: string,
        @Query('isFeatured') isFeatured?: string,
        @Query('search') search?: string,
    ) {
        return this.productsService.findAll(storeId, {
            categoryId,
            isActive: isActive === 'true' ? true : isActive === 'false' ? false : undefined,
            isFeatured: isFeatured === 'true' ? true : undefined,
            search,
        });
    }

    @Get(':id')
    @ApiOperation({ summary: 'Buscar produto por ID' })
    async findById(
        @Param('storeId') storeId: string,
        @Param('id') id: string,
    ) {
        return this.productsService.findById(id, storeId);
    }

    @Put(':id')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Atualizar produto' })
    async update(
        @Param('storeId') storeId: string,
        @Param('id') id: string,
        @Body() dto: UpdateProductDto,
    ) {
        return this.productsService.update(id, storeId, dto);
    }

    @Patch(':id/toggle-status')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Ativar/Desativar produto' })
    async toggleStatus(
        @Param('storeId') storeId: string,
        @Param('id') id: string,
    ) {
        return this.productsService.toggleStatus(id, storeId);
    }

    @Delete(':id')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Remover produto' })
    async delete(
        @Param('storeId') storeId: string,
        @Param('id') id: string,
    ) {
        return this.productsService.delete(id, storeId);
    }

    @Post(':id/variations')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Adicionar variação ao produto' })
    async addVariation(
        @Param('storeId') storeId: string,
        @Param('id') productId: string,
        @Body() data: any,
    ) {
        return this.productsService.addVariation(productId, storeId, data);
    }

    @Post(':id/complement-groups')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Adicionar grupo de complementos' })
    async addComplementGroup(
        @Param('storeId') storeId: string,
        @Param('id') productId: string,
        @Body() data: any,
    ) {
        return this.productsService.addComplementGroup(productId, storeId, data);
    }
}
