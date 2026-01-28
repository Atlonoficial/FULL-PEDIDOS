import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
    const app = await NestFactory.create(AppModule);

    // Prefixo global /api
    app.setGlobalPrefix(process.env.API_PREFIX || 'api');

    // Validação global
    app.useGlobalPipes(
        new ValidationPipe({
            whitelist: true,
            forbidNonWhitelisted: true,
            transform: true,
            transformOptions: {
                enableImplicitConversion: true,
            },
        }),
    );

    // CORS
    app.enableCors({
        origin: [
            process.env.ADMIN_URL || 'http://localhost:3000',
            process.env.PWA_URL || 'http://localhost:3002',
        ],
        methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
        credentials: true,
    });

    // Swagger/OpenAPI
    if (process.env.NODE_ENV !== 'production') {
        const config = new DocumentBuilder()
            .setTitle('Full Pedidos API')
            .setDescription('API completa da plataforma Full Pedidos')
            .setVersion('1.0')
            .addBearerAuth()
            .addTag('auth', 'Autenticação')
            .addTag('stores', 'Estabelecimentos')
            .addTag('products', 'Produtos')
            .addTag('categories', 'Categorias')
            .addTag('orders', 'Pedidos')
            .addTag('customers', 'Clientes')
            .addTag('coupons', 'Cupons')
            .build();

        const document = SwaggerModule.createDocument(app, config);
        SwaggerModule.setup('docs', app, document);
    }

    const port = process.env.API_PORT || 3001;
    await app.listen(port);

    console.log(`🚀 Full Pedidos API rodando em: http://localhost:${port}`);
    console.log(`📚 Swagger disponível em: http://localhost:${port}/docs`);
}

bootstrap();
