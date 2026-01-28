import {
    Controller,
    Get,
    Post,
    Put,
    Delete,
    Body,
    Param,
    UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { NotificationsService } from './notifications.service';
import { CreateCampaignDto, UpdateCampaignDto, SubscribeDto } from './dto/notification.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

// ======================================
// ADMIN CONTROLLER (Protected)
// ======================================

@ApiTags('notifications')
@Controller('stores/:storeId/notifications')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class NotificationsController {
    constructor(private readonly notificationsService: NotificationsService) { }

    // ---- Stats ----

    @Get('stats')
    @ApiOperation({ summary: 'Estatísticas de subscriptions' })
    async getStats(@Param('storeId') storeId: string) {
        return this.notificationsService.getSubscriptionStats(storeId);
    }

    // ---- Campaigns ----

    @Post('campaigns')
    @ApiOperation({ summary: 'Criar nova campanha' })
    async createCampaign(
        @Param('storeId') storeId: string,
        @Body() dto: CreateCampaignDto,
    ) {
        return this.notificationsService.createCampaign(storeId, dto);
    }

    @Get('campaigns')
    @ApiOperation({ summary: 'Listar campanhas' })
    async getCampaigns(@Param('storeId') storeId: string) {
        return this.notificationsService.getCampaigns(storeId);
    }

    @Get('campaigns/:id')
    @ApiOperation({ summary: 'Buscar campanha por ID' })
    async getCampaign(
        @Param('storeId') storeId: string,
        @Param('id') id: string,
    ) {
        return this.notificationsService.getCampaign(storeId, id);
    }

    @Put('campaigns/:id')
    @ApiOperation({ summary: 'Atualizar campanha' })
    async updateCampaign(
        @Param('storeId') storeId: string,
        @Param('id') id: string,
        @Body() dto: UpdateCampaignDto,
    ) {
        return this.notificationsService.updateCampaign(storeId, id, dto);
    }

    @Delete('campaigns/:id')
    @ApiOperation({ summary: 'Excluir campanha' })
    async deleteCampaign(
        @Param('storeId') storeId: string,
        @Param('id') id: string,
    ) {
        return this.notificationsService.deleteCampaign(storeId, id);
    }

    @Post('campaigns/:id/send')
    @ApiOperation({ summary: 'Enviar campanha agora' })
    async sendCampaign(
        @Param('storeId') storeId: string,
        @Param('id') id: string,
    ) {
        return this.notificationsService.sendCampaign(storeId, id);
    }

    // ---- Quick Send ----

    @Post('quick-send')
    @ApiOperation({ summary: 'Enviar notificação rápida' })
    async quickSend(
        @Param('storeId') storeId: string,
        @Body() body: { title: string; body: string; url?: string },
    ) {
        return this.notificationsService.sendQuickNotification(
            storeId,
            body.title,
            body.body,
            body.url,
        );
    }
}

// ======================================
// PUBLIC CONTROLLER (For PWA)
// ======================================

@ApiTags('public-notifications')
@Controller('public/stores/:slug/notifications')
export class PublicNotificationsController {
    constructor(private readonly notificationsService: NotificationsService) { }

    @Get('vapid-key')
    @ApiOperation({ summary: 'Obter VAPID public key para subscription' })
    getVapidKey() {
        return { publicKey: this.notificationsService.getVapidPublicKey() };
    }

    @Post('subscribe')
    @ApiOperation({ summary: 'Registrar subscription de push' })
    async subscribe(
        @Param('slug') slug: string,
        @Body() dto: SubscribeDto,
    ) {
        // Need to get storeId from slug
        const { PrismaService } = require('../../prisma/prisma.service');
        // This is a workaround - in production, inject PrismaService properly
        const prisma = new PrismaService();
        const store = await prisma.store.findUnique({
            where: { slug },
            select: { id: true },
        });

        if (!store) {
            return { success: false, error: 'Store not found' };
        }

        await this.notificationsService.subscribe(store.id, dto);
        return { success: true };
    }

    @Post('unsubscribe')
    @ApiOperation({ summary: 'Cancelar subscription' })
    async unsubscribe(
        @Param('slug') slug: string,
        @Body() body: { endpoint: string },
    ) {
        const { PrismaService } = require('../../prisma/prisma.service');
        const prisma = new PrismaService();
        const store = await prisma.store.findUnique({
            where: { slug },
            select: { id: true },
        });

        if (!store) {
            return { success: false };
        }

        await this.notificationsService.unsubscribe(store.id, body.endpoint);
        return { success: true };
    }

    @Post('track-click/:campaignId')
    @ApiOperation({ summary: 'Rastrear clique em notificação' })
    async trackClick(@Param('campaignId') campaignId: string) {
        await this.notificationsService.trackClick(campaignId);
        return { success: true };
    }
}
