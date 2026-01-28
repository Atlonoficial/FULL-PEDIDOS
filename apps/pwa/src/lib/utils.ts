import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { StoreSettings } from './api';

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export function formatCurrency(value: number): string {
    return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL',
    }).format(value);
}

// Generate CSS variables from store settings
export function generateThemeStyles(settings: StoreSettings | undefined): React.CSSProperties {
    if (!settings) return {};

    return {
        '--primary-500': settings.primaryColor,
        '--secondary-500': settings.secondaryColor,
        '--accent-500': settings.accentColor,
        '--font-family': settings.fontFamily || 'Inter',
    } as React.CSSProperties;
}

// Get theme classes based on store settings
export function getThemeClasses(settings: StoreSettings | undefined): string {
    if (!settings) return '';

    const classes: string[] = [];

    if (settings.theme === 'dark') {
        classes.push('theme-dark');
    }

    return classes.join(' ');
}

// Layout configurations
export const LAYOUTS = {
    grid: {
        container: 'grid grid-cols-2 gap-3',
        card: 'flex flex-col',
        image: 'aspect-square',
    },
    list: {
        container: 'flex flex-col gap-3',
        card: 'flex flex-row',
        image: 'w-24 h-24',
    },
    compact: {
        container: 'grid grid-cols-1 gap-2',
        card: 'flex flex-row items-center',
        image: 'w-16 h-16',
    },
};

// Card style configurations
export const CARD_STYLES = {
    rounded: 'rounded-2xl',
    square: 'rounded-lg',
    flat: 'rounded-none',
};
