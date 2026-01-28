import { Module } from '@nestjs/common';
import { BannersController, PublicBannersController } from './banners.controller';
import { BannersService } from './banners.service';
import { PrismaModule } from '../../prisma/prisma.module';

@Module({
    imports: [PrismaModule],
    controllers: [BannersController, PublicBannersController],
    providers: [BannersService],
    exports: [BannersService],
})
export class BannersModule { }
