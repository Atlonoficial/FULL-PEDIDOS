import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import api from '@/lib/api';

interface User {
    id: string;
    name: string;
    email: string;
}

interface Store {
    id: string;
    slug: string;
    name: string;
    logo?: string;
    isActive: boolean;
}

interface AuthState {
    user: User | null;
    stores: Store[];
    currentStoreId: string | null;
    isAuthenticated: boolean;
    isLoading: boolean;

    login: (email: string, password: string) => Promise<void>;
    register: (name: string, email: string, password: string) => Promise<void>;
    logout: () => void;
    setCurrentStore: (storeId: string) => void;
    refreshUser: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set, get) => ({
            user: null,
            stores: [],
            currentStoreId: null,
            isAuthenticated: false,
            isLoading: false,

            login: async (email: string, password: string) => {
                set({ isLoading: true });
                try {
                    const { data } = await api.post('/auth/login', { email, password });

                    localStorage.setItem('accessToken', data.accessToken);
                    localStorage.setItem('refreshToken', data.refreshToken);

                    // Busca stores do usuário
                    const storesRes = await api.get('/stores');

                    set({
                        user: data.user,
                        stores: storesRes.data,
                        currentStoreId: storesRes.data[0]?.id || null,
                        isAuthenticated: true,
                        isLoading: false,
                    });
                } catch (error) {
                    set({ isLoading: false });
                    throw error;
                }
            },

            register: async (name: string, email: string, password: string) => {
                set({ isLoading: true });
                try {
                    const { data } = await api.post('/auth/register', { name, email, password });

                    localStorage.setItem('accessToken', data.accessToken);
                    localStorage.setItem('refreshToken', data.refreshToken);

                    set({
                        user: data.user,
                        stores: [],
                        currentStoreId: null,
                        isAuthenticated: true,
                        isLoading: false,
                    });
                } catch (error) {
                    set({ isLoading: false });
                    throw error;
                }
            },

            logout: () => {
                localStorage.removeItem('accessToken');
                localStorage.removeItem('refreshToken');
                set({
                    user: null,
                    stores: [],
                    currentStoreId: null,
                    isAuthenticated: false,
                });
            },

            setCurrentStore: (storeId: string) => {
                set({ currentStoreId: storeId });
            },

            refreshUser: async () => {
                try {
                    const { data } = await api.get('/auth/me');
                    const storesRes = await api.get('/stores');

                    set({
                        user: data,
                        stores: storesRes.data,
                        isAuthenticated: true,
                    });
                } catch {
                    get().logout();
                }
            },
        }),
        {
            name: 'auth-storage',
            partialize: (state) => ({
                user: state.user,
                currentStoreId: state.currentStoreId,
                isAuthenticated: state.isAuthenticated,
            }),
        }
    )
);
