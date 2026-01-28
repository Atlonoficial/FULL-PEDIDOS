import {
    Controller,
    Get,
    Post,
    Put,
    Patch,
    Delete,
    Body,
    Param,
    UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { StoresService } from './stores.service';
import { CreateStoreDto } from './dto/create-store.dto';
import { UpdateStoreDto } from './dto/update-store.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('stores')
@Controller('stores')
export class StoresController {
    constructor(private readonly storesService: StoresService) { }

    @Post()
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Criar novo estabelecimento' })
    @ApiResponse({ status: 201, description: 'Estabelecimento criado' })
    async create(@CurrentUser() user: any, @Body() dto: CreateStoreDto) {
        return this.storesService.create(user.id, dto);
    }

    @Get()
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Listar estabelecimentos do usuário' })
    async findAll(@CurrentUser() user: any) {
        return this.storesService.findAll(user.id);
    }

    @Get(':id')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Buscar estabelecimento por ID' })
    async findById(@Param('id') id: string) {
        return this.storesService.findById(id);
    }

    @Get('slug/:slug')
    @ApiOperation({ summary: 'Buscar estabelecimento por slug (público)' })
    async findBySlug(@Param('slug') slug: string) {
        return this.storesService.findBySlug(slug);
    }

    @Put(':id')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Atualizar estabelecimento' })
    async update(
        @Param('id') id: string,
        @CurrentUser() user: any,
        @Body() dto: UpdateStoreDto,
    ) {
        return this.storesService.update(id, user.id, dto);
    }

    @Patch(':id/settings')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Atualizar configurações white-label' })
    async updateSettings(
        @Param('id') id: string,
        @CurrentUser() user: any,
        @Body() settings: any,
    ) {
        return this.storesService.updateSettings(id, user.id, settings);
    }

    @Patch(':id/toggle-status')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Abrir/Fechar estabelecimento' })
    async toggleStatus(@Param('id') id: string, @CurrentUser() user: any) {
        return this.storesService.toggleStatus(id, user.id);
    }

    @Delete(':id')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Remover estabelecimento' })
    async delete(@Param('id') id: string, @CurrentUser() user: any) {
        return this.storesService.delete(id, user.id);
    }
}
