import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export function formatCurrency(value: number): string {
    return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL',
    }).format(value);
}

export function formatDate(date: string | Date): string {
    return new Intl.DateTimeFormat('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    }).format(new Date(date));
}

export function formatPhone(phone: string): string {
    const cleaned = phone.replace(/\D/g, '');
    if (cleaned.length === 11) {
        return `(${cleaned.slice(0, 2)}) ${cleaned.slice(2, 7)}-${cleaned.slice(7)}`;
    }
    return phone;
}

export function getOrderStatusLabel(status: string): string {
    const labels: Record<string, string> = {
        PENDING: 'Pendente',
        CONFIRMED: 'Confirmado',
        PREPARING: 'Preparando',
        READY: 'Pronto',
        OUT_FOR_DELIVERY: 'Saiu para Entrega',
        DELIVERED: 'Entregue',
        CANCELLED: 'Cancelado',
    };
    return labels[status] || status;
}

export function getOrderStatusColor(status: string): string {
    const colors: Record<string, string> = {
        PENDING: 'badge-pending',
        CONFIRMED: 'badge-confirmed',
        PREPARING: 'badge-preparing',
        READY: 'badge-ready',
        OUT_FOR_DELIVERY: 'badge-ready',
        DELIVERED: 'badge-delivered',
        CANCELLED: 'badge-cancelled',
    };
    return colors[status] || 'badge-pending';
}
