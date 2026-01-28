import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

const api = axios.create({
    baseURL: API_URL,
});

export default api;

// Types
export interface Store {
    id: string;
    slug: string;
    name: string;
    description?: string;
    logo?: string;
    banner?: string;
    phone: string;
    whatsapp?: string;
    address: string;
    addressNumber?: string;
    neighborhood: string;
    city: string;
    state: string;
    isOpen: boolean;
    minOrderValue: number;
    deliveryFee: number;
    avgPrepTime: number;
    settings?: StoreSettings;
}

export interface StoreSettings {
    primaryColor: string;
    secondaryColor: string;
    accentColor: string;
    theme: 'modern' | 'classic' | 'minimal' | 'dark';
    layout: 'grid' | 'list' | 'compact';
    fontFamily: string;
    headerStyle: 'sticky' | 'fixed' | 'floating';
    cardStyle: 'rounded' | 'square' | 'flat';
    showBanners: boolean;
    showCategories: boolean;
    showSearch: boolean;
    coverImage?: string;
}

export interface Category {
    id: string;
    name: string;
    icon?: string;
    position: number;
    products?: Product[];
}

export interface Product {
    id: string;
    name: string;
    description?: string;
    image?: string;
    price: number;
    promoPrice?: number;
    isActive: boolean;
    isFeatured: boolean;
    categoryId: string;
}

export interface Banner {
    id: string;
    title: string;
    imageUrl: string;
    linkUrl?: string;
    linkType: string;
    linkValue?: string;
}

// API Functions
export async function fetchStoreBySlug(slug: string): Promise<Store | null> {
    try {
        const { data } = await api.get(`/public/stores/${slug}`);
        return data;
    } catch {
        return null;
    }
}

export async function fetchCategories(slug: string): Promise<Category[]> {
    try {
        const { data } = await api.get(`/public/stores/${slug}/categories`);
        return data;
    } catch {
        return [];
    }
}

export async function fetchProducts(slug: string, categoryId?: string): Promise<Product[]> {
    try {
        const params = categoryId ? `?categoryId=${categoryId}` : '';
        const { data } = await api.get(`/public/stores/${slug}/products${params}`);
        return data;
    } catch {
        return [];
    }
}

export async function fetchBanners(slug: string): Promise<Banner[]> {
    try {
        const { data } = await api.get(`/public/stores/${slug}/banners`);
        return data;
    } catch {
        return [];
    }
}
