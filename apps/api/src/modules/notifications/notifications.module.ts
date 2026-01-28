import { Module } from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import { NotificationsController, PublicNotificationsController } from './notifications.controller';
import { PrismaModule } from '../../prisma/prisma.module';

@Module({
    imports: [PrismaModule],
    controllers: [NotificationsController, PublicNotificationsController],
    providers: [NotificationsService],
    exports: [NotificationsService],
})
export class NotificationsModule { }
