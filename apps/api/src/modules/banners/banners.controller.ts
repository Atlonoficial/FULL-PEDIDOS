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
import { BannersService } from './banners.service';
import { CreateBannerDto, UpdateBannerDto, ReorderBannersDto } from './dto/banner.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@ApiTags('banners')
@Controller('stores/:storeId/banners')
export class BannersController {
    constructor(private readonly bannersService: BannersService) { }

    @Post()
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Criar banner' })
    async create(@Param('storeId') storeId: string, @Body() dto: CreateBannerDto) {
        return this.bannersService.create(storeId, dto);
    }

    @Get()
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Listar banners' })
    @ApiQuery({ name: 'includeInactive', required: false })
    async findAll(
        @Param('storeId') storeId: string,
        @Query('includeInactive') includeInactive?: string,
    ) {
        return this.bannersService.findAll(storeId, includeInactive === 'true');
    }

    @Get(':id')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Buscar banner por ID' })
    async findById(@Param('storeId') storeId: string, @Param('id') id: string) {
        return this.bannersService.findById(id, storeId);
    }

    @Put(':id')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Atualizar banner' })
    async update(
        @Param('storeId') storeId: string,
        @Param('id') id: string,
        @Body() dto: UpdateBannerDto,
    ) {
        return this.bannersService.update(id, storeId, dto);
    }

    @Patch(':id/toggle')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Ativar/desativar banner' })
    async toggleActive(@Param('storeId') storeId: string, @Param('id') id: string) {
        return this.bannersService.toggleActive(id, storeId);
    }

    @Patch('reorder')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Reordenar banners' })
    async reorder(@Param('storeId') storeId: string, @Body() dto: ReorderBannersDto) {
        return this.bannersService.reorder(storeId, dto.banners);
    }

    @Delete(':id')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Remover banner' })
    async delete(@Param('storeId') storeId: string, @Param('id') id: string) {
        return this.bannersService.delete(id, storeId);
    }
}

// Public controller for PWA
@ApiTags('public')
@Controller('public/stores/:slug/banners')
export class PublicBannersController {
    constructor(private readonly bannersService: BannersService) { }

    @Get()
    @ApiOperation({ summary: 'Listar banners ativos (público - PWA)' })
    async findPublic(@Param('slug') slug: string) {
        return this.bannersService.findPublicBanners(slug);
    }
}
