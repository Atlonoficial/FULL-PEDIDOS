import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { StoresModule } from './modules/stores/stores.module';
import { ProductsModule } from './modules/products/products.module';
import { CategoriesModule } from './modules/categories/categories.module';
import { OrdersModule } from './modules/orders/orders.module';
import { CustomersModule } from './modules/customers/customers.module';
import { CouponsModule } from './modules/coupons/coupons.module';
import { ReviewsModule } from './modules/reviews/reviews.module';
import { BannersModule } from './modules/banners/banners.module';
import { FinancialModule } from './modules/financial/financial.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { WebsocketModule } from './websocket/websocket.module';

@Module({
    imports: [
        // Configuração global
        ConfigModule.forRoot({
            isGlobal: true,
            envFilePath: '.env',
        }),

        // Módulos da aplicação
        PrismaModule,
        AuthModule,
        UsersModule,
        StoresModule,
        ProductsModule,
        CategoriesModule,
        OrdersModule,
        CustomersModule,
        CouponsModule,
        ReviewsModule,
        BannersModule,
        FinancialModule,
        NotificationsModule,
        WebsocketModule,
    ],
})
export class AppModule { }

