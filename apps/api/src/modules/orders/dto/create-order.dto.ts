import {
    IsNotEmpty,
    IsString,
    IsOptional,
    IsNumber,
    IsArray,
    IsIn,
    ValidateNested,
    IsDateString,
    Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

// Tipos locais (SQLite não suporta enums Prisma)
const DELIVERY_TYPES = ['DELIVERY', 'PICKUP'] as const;
const PAYMENT_METHODS = ['CASH', 'CARD_ON_DELIVERY', 'DEBIT_ON_DELIVERY', 'PIX', 'CREDIT_CARD_ONLINE', 'DEBIT_CARD_ONLINE', 'VOUCHER'] as const;

type DeliveryType = typeof DELIVERY_TYPES[number];
type PaymentMethod = typeof PAYMENT_METHODS[number];

class CustomerDto {
    @ApiProperty()
    @IsString()
    @IsNotEmpty()
    name: string;

    @ApiProperty()
    @IsString()
    @IsNotEmpty()
    phone: string;

    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    email?: string;
}

class AddressDto {
    @ApiProperty()
    @IsString()
    @IsNotEmpty()
    street: string;

    @ApiProperty()
    @IsString()
    @IsNotEmpty()
    number: string;

    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    complement?: string;

    @ApiProperty()
    @IsString()
    @IsNotEmpty()
    neighborhood: string;

    @ApiProperty()
    @IsString()
    @IsNotEmpty()
    city: string;

    @ApiProperty()
    @IsString()
    @IsNotEmpty()
    state: string;

    @ApiProperty()
    @IsString()
    @IsNotEmpty()
    zipCode: string;

    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    reference?: string;
}

class OrderItemDto {
    @ApiProperty()
    @IsString()
    @IsNotEmpty()
    productId: string;

    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    variationId?: string;

    @ApiProperty()
    @IsNumber()
    @Min(1)
    quantity: number;

    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    notes?: string;

    @ApiPropertyOptional()
    @IsArray()
    @IsOptional()
    complements?: { complementId: string; quantity: number }[];
}

export class CreateOrderDto {
    @ApiProperty({ type: CustomerDto })
    @ValidateNested()
    @Type(() => CustomerDto)
    customer: CustomerDto;

    @ApiPropertyOptional({ type: AddressDto })
    @ValidateNested()
    @Type(() => AddressDto)
    @IsOptional()
    address?: AddressDto;

    @ApiProperty({ enum: DELIVERY_TYPES })
    @IsIn(DELIVERY_TYPES)
    deliveryType: DeliveryType;

    @ApiProperty({ enum: PAYMENT_METHODS })
    @IsIn(PAYMENT_METHODS)
    paymentMethod: PaymentMethod;

    @ApiPropertyOptional()
    @IsNumber()
    @IsOptional()
    changeFor?: number;

    @ApiProperty({ type: [OrderItemDto] })
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => OrderItemDto)
    items: OrderItemDto[];

    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    couponCode?: string;

    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    notes?: string;

    @ApiPropertyOptional()
    @IsDateString()
    @IsOptional()
    scheduledFor?: Date;
}
