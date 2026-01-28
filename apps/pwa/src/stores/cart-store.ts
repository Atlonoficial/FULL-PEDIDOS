import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface CartItem {
    id: string;
    productId: string;
    name: string;
    price: number;
    quantity: number;
    notes?: string;
    image?: string;
}

interface CartStore {
    items: CartItem[];
    storeSlug: string | null;

    // Actions
    addItem: (item: Omit<CartItem, 'id'>) => void;
    removeItem: (id: string) => void;
    updateQuantity: (id: string, quantity: number) => void;
    updateNotes: (id: string, notes: string) => void;
    clearCart: () => void;
    setStoreSlug: (slug: string) => void;

    // Computed
    getTotalItems: () => number;
    getTotalPrice: () => number;
}

export const useCartStore = create<CartStore>()(
    persist(
        (set, get) => ({
            items: [],
            storeSlug: null,

            addItem: (item) => {
                const id = `${item.productId}-${Date.now()}`;
                set((state) => ({
                    items: [...state.items, { ...item, id }],
                }));
            },

            removeItem: (id) => {
                set((state) => ({
                    items: state.items.filter((i) => i.id !== id),
                }));
            },

            updateQuantity: (id, quantity) => {
                if (quantity <= 0) {
                    get().removeItem(id);
                    return;
                }
                set((state) => ({
                    items: state.items.map((i) =>
                        i.id === id ? { ...i, quantity } : i
                    ),
                }));
            },

            updateNotes: (id, notes) => {
                set((state) => ({
                    items: state.items.map((i) =>
                        i.id === id ? { ...i, notes } : i
                    ),
                }));
            },

            clearCart: () => {
                set({ items: [] });
            },

            setStoreSlug: (slug) => {
                const currentSlug = get().storeSlug;
                if (currentSlug && currentSlug !== slug) {
                    // Clear cart when switching stores
                    set({ items: [], storeSlug: slug });
                } else {
                    set({ storeSlug: slug });
                }
            },

            getTotalItems: () => {
                return get().items.reduce((sum, item) => sum + item.quantity, 0);
            },

            getTotalPrice: () => {
                return get().items.reduce(
                    (sum, item) => sum + item.price * item.quantity,
                    0
                );
            },
        }),
        {
            name: 'cart-storage',
        }
    )
);
