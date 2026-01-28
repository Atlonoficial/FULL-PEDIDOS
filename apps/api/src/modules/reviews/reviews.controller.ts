import { Controller, Get, Post, Patch, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ReviewsService } from './reviews.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@ApiTags('reviews')
@Controller('stores/:storeId/reviews')
export class ReviewsController {
    constructor(private readonly reviewsService: ReviewsService) { }

    @Post()
    @ApiOperation({ summary: 'Criar avaliação (público)' })
    async create(@Param('storeId') storeId: string, @Body() data: any) {
        return this.reviewsService.create(storeId, data);
    }

    @Get()
    @ApiOperation({ summary: 'Listar avaliações (público)' })
    async findAll(
        @Param('storeId') storeId: string,
        @Query('rating') rating?: string,
        @Query('page') page?: string,
        @Query('limit') limit?: string,
    ) {
        return this.reviewsService.findAll(storeId, {
            rating: rating ? parseInt(rating) : undefined,
            page: page ? parseInt(page) : 1,
            limit: limit ? parseInt(limit) : 20,
        });
    }

    @Get('stats')
    @ApiOperation({ summary: 'Estatísticas de avaliações' })
    async getStats(@Param('storeId') storeId: string) {
        return this.reviewsService.getStats(storeId);
    }

    @Patch(':id/respond')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Responder avaliação' })
    async respond(
        @Param('storeId') storeId: string,
        @Param('id') id: string,
        @Body() body: { response: string },
    ) {
        return this.reviewsService.respond(id, storeId, body.response);
    }

    @Patch(':id/toggle-visibility')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Mostrar/Ocultar avaliação' })
    async toggleVisibility(@Param('storeId') storeId: string, @Param('id') id: string) {
        return this.reviewsService.toggleVisibility(id, storeId);
    }
}
