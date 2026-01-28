import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import * as webpush from 'web-push';
import { CreateCampaignDto, UpdateCampaignDto, SubscribeDto } from './dto/notification.dto';

// VAPID keys - In production, these should be in environment variables
// Generate with: npx web-push generate-vapid-keys
const VAPID_PUBLIC_KEY = process.env.VAPID_PUBLIC_KEY || 'BEl62iUYgUivxIkv69yViEuiBIa-Ib9-SkvMeAtA3LFgDzkrxZJjSgSnfckjBJuBkr3qBUYIHBQFLXYp5Nksh8U';
const VAPID_PRIVATE_KEY = process.env.VAPID_PRIVATE_KEY || 'UUxI4O8-FbRouADVXc-hK3P-Yp7Ypbk3aKXSHbkUpnU';
const VAPID_SUBJECT = process.env.VAPID_SUBJECT || 'mailto:contato@fullpedidos.com';

@Injectable()
export class NotificationsService {
    private readonly logger = new Logger(NotificationsService.name);

    constructor(private prisma: PrismaService) {
        // Configure web-push with VAPID details
        webpush.setVapidDetails(VAPID_SUBJECT, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);
    }

    // ========================================
    // VAPID KEY (for PWA client)
    // ========================================

    getVapidPublicKey(): string {
        return VAPID_PUBLIC_KEY;
    }

    // ========================================
    // SUBSCRIPTIONS
    // ========================================

    async subscribe(storeId: string, dto: SubscribeDto) {
        // Upsert subscription (update if exists, create if not)
        return this.prisma.pushSubscription.upsert({
            where: {
                endpoint_storeId: {
                    endpoint: dto.endpoint,
                    storeId,
                },
            },
            update: {
                p256dh: dto.p256dh,
                auth: dto.auth,
                userAgent: dto.userAgent,
                customerId: dto.customerId,
                isActive: true,
                lastUsedAt: new Date(),
            },
            create: {
                endpoint: dto.endpoint,
                p256dh: dto.p256dh,
                auth: dto.auth,
                userAgent: dto.userAgent,
                customerId: dto.customerId,
                storeId,
            },
        });
    }

    async unsubscribe(storeId: string, endpoint: string) {
        return this.prisma.pushSubscription.updateMany({
            where: { storeId, endpoint },
            data: { isActive: false },
        });
    }

    async getSubscriptionStats(storeId: string) {
        const total = await this.prisma.pushSubscription.count({
            where: { storeId, isActive: true },
        });

        const withCustomer = await this.prisma.pushSubscription.count({
            where: { storeId, isActive: true, customerId: { not: null } },
        });

        return {
            total,
            withCustomer,
            anonymous: total - withCustomer,
        };
    }

    // ========================================
    // CAMPAIGNS
    // ========================================

    async createCampaign(storeId: string, dto: CreateCampaignDto) {
        return this.prisma.pushCampaign.create({
            data: {
                ...dto,
                scheduledAt: dto.scheduledAt ? new Date(dto.scheduledAt) : null,
                storeId,
            },
        });
    }

    async updateCampaign(storeId: string, id: string, dto: UpdateCampaignDto) {
        return this.prisma.pushCampaign.update({
            where: { id, storeId },
            data: {
                ...dto,
                scheduledAt: dto.scheduledAt ? new Date(dto.scheduledAt) : undefined,
            },
        });
    }

    async getCampaigns(storeId: string) {
        return this.prisma.pushCampaign.findMany({
            where: { storeId },
            orderBy: { createdAt: 'desc' },
        });
    }

    async getCampaign(storeId: string, id: string) {
        return this.prisma.pushCampaign.findFirst({
            where: { id, storeId },
        });
    }

    async deleteCampaign(storeId: string, id: string) {
        return this.prisma.pushCampaign.delete({
            where: { id, storeId },
        });
    }

    // ========================================
    // SEND NOTIFICATIONS
    // ========================================

    async sendCampaign(storeId: string, campaignId: string) {
        const campaign = await this.prisma.pushCampaign.findFirst({
            where: { id: campaignId, storeId },
        });

        if (!campaign) {
            throw new Error('Campaign not found');
        }

        // Get target subscriptions based on targetType
        let whereClause: any = { storeId, isActive: true };

        if (campaign.targetType === 'customers') {
            whereClause.customerId = { not: null };
        }

        const subscriptions = await this.prisma.pushSubscription.findMany({
            where: whereClause,
        });

        // Update campaign status
        await this.prisma.pushCampaign.update({
            where: { id: campaignId },
            data: { status: 'sending', sentAt: new Date() },
        });

        // Prepare notification payload
        const store = await this.prisma.store.findUnique({
            where: { id: storeId },
            select: { name: true, logo: true, slug: true },
        });

        const payload = JSON.stringify({
            title: campaign.title,
            body: campaign.body,
            icon: campaign.icon || store?.logo || '/icon-192x192.png',
            image: campaign.image,
            badge: '/icon-72x72.png',
            tag: `campaign-${campaignId}`,
            data: {
                url: campaign.url || `/${store?.slug}`,
                campaignId,
            },
        });

        // Send to all subscriptions
        let sent = 0;
        let failed = 0;

        const sendPromises = subscriptions.map(async (sub) => {
            try {
                await webpush.sendNotification(
                    {
                        endpoint: sub.endpoint,
                        keys: {
                            p256dh: sub.p256dh,
                            auth: sub.auth,
                        },
                    },
                    payload,
                );
                sent++;
            } catch (error: any) {
                this.logger.error(`Failed to send to ${sub.endpoint}: ${error.message}`);
                failed++;

                // If subscription is invalid, mark as inactive
                if (error.statusCode === 404 || error.statusCode === 410) {
                    await this.prisma.pushSubscription.update({
                        where: { id: sub.id },
                        data: { isActive: false },
                    });
                }
            }
        });

        await Promise.all(sendPromises);

        // Update campaign stats
        await this.prisma.pushCampaign.update({
            where: { id: campaignId },
            data: {
                status: 'sent',
                totalSent: sent + failed,
                totalDelivered: sent,
                totalFailed: failed,
            },
        });

        return { sent, failed, total: subscriptions.length };
    }

    // Send quick notification (without campaign)
    async sendQuickNotification(
        storeId: string,
        title: string,
        body: string,
        url?: string,
    ) {
        const subscriptions = await this.prisma.pushSubscription.findMany({
            where: { storeId, isActive: true },
        });

        const store = await this.prisma.store.findUnique({
            where: { id: storeId },
            select: { logo: true, slug: true },
        });

        const payload = JSON.stringify({
            title,
            body,
            icon: store?.logo || '/icon-192x192.png',
            data: { url: url || `/${store?.slug}` },
        });

        let sent = 0;
        let failed = 0;

        for (const sub of subscriptions) {
            try {
                await webpush.sendNotification(
                    {
                        endpoint: sub.endpoint,
                        keys: {
                            p256dh: sub.p256dh,
                            auth: sub.auth,
                        },
                    },
                    payload,
                );
                sent++;
            } catch (error) {
                failed++;
            }
        }

        return { sent, failed };
    }

    // Track click on notification
    async trackClick(campaignId: string) {
        return this.prisma.pushCampaign.update({
            where: { id: campaignId },
            data: { totalClicked: { increment: 1 } },
        });
    }
}
