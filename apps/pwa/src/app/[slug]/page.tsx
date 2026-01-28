'use client';

import { useQuery } from '@tanstack/react-query';
import { useParams } from 'next/navigation';
import { useState, useEffect } from 'react';
import {
    fetchStoreBySlug,
    fetchCategories,
    fetchProducts,
    fetchBanners,
    Store,
    Category,
    Product,
    Banner,
} from '@/lib/api';
import {
    formatCurrency,
    generateThemeStyles,
    getThemeClasses,
    LAYOUTS,
    CARD_STYLES,
    cn,
} from '@/lib/utils';
import { useCartStore } from '@/stores/cart-store';
import {
    Search,
    ShoppingBag,
    Phone,
    MapPin,
    Clock,
    Star,
    Plus,
    Minus,
    X,
    ChevronRight,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const queryClient = new QueryClient();

function StorePageContent() {
    const params = useParams();
    const slug = params.slug as string;
    const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
    const [quantity, setQuantity] = useState(1);
    const [cartOpen, setCartOpen] = useState(false);

    const { items, addItem, removeItem, updateQuantity, getTotalItems, getTotalPrice, setStoreSlug } =
        useCartStore();

    // Set store slug on mount
    useEffect(() => {
        setStoreSlug(slug);
    }, [slug, setStoreSlug]);

    // Fetch store data
    const { data: store, isLoading: storeLoading } = useQuery({
        queryKey: ['store', slug],
        queryFn: () => fetchStoreBySlug(slug),
    });

    // Fetch categories
    const { data: categories = [] } = useQuery({
        queryKey: ['categories', slug],
        queryFn: () => fetchCategories(slug),
        enabled: !!store,
    });

    // Fetch products
    const { data: products = [] } = useQuery({
        queryKey: ['products', slug, selectedCategory],
        queryFn: () => fetchProducts(slug, selectedCategory || undefined),
        enabled: !!store,
    });

    // Fetch banners
    const { data: banners = [] } = useQuery({
        queryKey: ['banners', slug],
        queryFn: () => fetchBanners(slug),
        enabled: !!store,
    });

    // Filter products by search
    const filteredProducts = products.filter((p) =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Loading state
    if (storeLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full" />
            </div>
        );
    }

    // Store not found
    if (!store) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center">
                <div className="text-6xl mb-4">😔</div>
                <h1 className="text-2xl font-bold text-gray-900 mb-2">
                    Estabelecimento não encontrado
                </h1>
                <p className="text-gray-500">
                    Verifique se o endereço está correto
                </p>
            </div>
        );
    }

    const settings = store.settings;
    const layout = LAYOUTS[settings?.layout || 'grid'];
    const cardStyle = CARD_STYLES[settings?.cardStyle || 'rounded'];

    const handleAddToCart = () => {
        if (!selectedProduct) return;

        addItem({
            productId: selectedProduct.id,
            name: selectedProduct.name,
            price: selectedProduct.promoPrice || selectedProduct.price,
            quantity,
            image: selectedProduct.image,
        });

        setSelectedProduct(null);
        setQuantity(1);
    };

    return (
        <div
            className={cn('min-h-screen pb-24', getThemeClasses(settings))}
            style={generateThemeStyles(settings)}
        >
            {/* Header */}
            <header
                className={cn(
                    'bg-white shadow-sm',
                    settings?.headerStyle === 'sticky' && 'sticky top-0 z-40',
                    settings?.headerStyle === 'fixed' && 'fixed top-0 left-0 right-0 z-40'
                )}
            >
                {/* Cover Image */}
                {settings?.coverImage || store.banner ? (
                    <div className="h-32 bg-gradient-to-br from-primary-500 to-primary-700 overflow-hidden">
                        <img
                            src={settings?.coverImage || store.banner}
                            alt={store.name}
                            className="w-full h-full object-cover opacity-50"
                        />
                    </div>
                ) : (
                    <div className="h-32 bg-gradient-to-br from-primary-500 to-primary-700" />
                )}

                {/* Store Info */}
                <div className="px-4 pb-4 -mt-8 relative">
                    <div className="flex items-end gap-4">
                        {/* Logo */}
                        <div className="w-20 h-20 rounded-2xl bg-white shadow-lg flex items-center justify-center text-3xl border-4 border-white overflow-hidden">
                            {store.logo ? (
                                <img src={store.logo} alt={store.name} className="w-full h-full object-cover" />
                            ) : (
                                '🍕'
                            )}
                        </div>

                        <div className="flex-1 pb-2">
                            <h1 className="text-xl font-bold text-gray-900">{store.name}</h1>
                            <div className="flex items-center gap-3 text-sm text-gray-500">
                                <span className={store.isOpen ? 'text-green-600' : 'text-red-500'}>
                                    {store.isOpen ? '🟢 Aberto' : '🔴 Fechado'}
                                </span>
                                <span>•</span>
                                <span className="flex items-center gap-1">
                                    <Clock size={14} />
                                    {store.avgPrepTime} min
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Delivery Info */}
                    <div className="mt-4 flex gap-3 text-sm text-gray-600">
                        <div className="flex items-center gap-1">
                            <MapPin size={14} />
                            {store.neighborhood}
                        </div>
                        {store.deliveryFee > 0 && (
                            <div className="text-primary-500 font-medium">
                                Entrega: {formatCurrency(store.deliveryFee)}
                            </div>
                        )}
                        {store.minOrderValue > 0 && (
                            <div className="text-gray-500">
                                Mín: {formatCurrency(store.minOrderValue)}
                            </div>
                        )}
                    </div>
                </div>
            </header>

            {/* Banners Carousel */}
            {settings?.showBanners !== false && banners.length > 0 && (
                <div className="px-4 py-4 overflow-x-auto scrollbar-hide">
                    <div className="flex gap-3">
                        {banners.map((banner) => (
                            <div
                                key={banner.id}
                                className="flex-shrink-0 w-80 h-32 rounded-2xl overflow-hidden bg-gray-100"
                            >
                                <img
                                    src={banner.imageUrl}
                                    alt={banner.title}
                                    className="w-full h-full object-cover"
                                />
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Search */}
            {settings?.showSearch !== false && (
                <div className="px-4 pb-3">
                    <div className="flex items-center gap-2 bg-gray-100 rounded-xl px-4 py-3">
                        <Search size={18} className="text-gray-400" />
                        <input
                            type="text"
                            placeholder="Buscar no cardápio..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="bg-transparent flex-1 outline-none text-sm"
                        />
                    </div>
                </div>
            )}

            {/* Categories */}
            {settings?.showCategories !== false && categories.length > 0 && (
                <div className="px-4 pb-4 overflow-x-auto scrollbar-hide">
                    <div className="flex gap-2">
                        <button
                            onClick={() => setSelectedCategory(null)}
                            className={cn(
                                'px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors',
                                !selectedCategory
                                    ? 'bg-primary-500 text-white'
                                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            )}
                        >
                            Todos
                        </button>
                        {categories.map((cat) => (
                            <button
                                key={cat.id}
                                onClick={() => setSelectedCategory(cat.id)}
                                className={cn(
                                    'px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors flex items-center gap-1',
                                    selectedCategory === cat.id
                                        ? 'bg-primary-500 text-white'
                                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                )}
                            >
                                {cat.icon && <span>{cat.icon}</span>}
                                {cat.name}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* Products */}
            <main className={cn('px-4', layout.container)}>
                {filteredProducts.map((product) => (
                    <motion.div
                        key={product.id}
                        layoutId={product.id}
                        onClick={() => setSelectedProduct(product)}
                        className={cn('card cursor-pointer', cardStyle, layout.card)}
                    >
                        {/* Image */}
                        <div
                            className={cn(
                                'bg-gray-100 overflow-hidden flex-shrink-0',
                                layout.image,
                                cardStyle
                            )}
                        >
                            {product.image ? (
                                <img
                                    src={product.image}
                                    alt={product.name}
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-3xl">
                                    🍽️
                                </div>
                            )}
                        </div>

                        {/* Info */}
                        <div className="flex-1 p-2">
                            <h3 className="font-semibold text-gray-900 line-clamp-2 text-sm">
                                {product.name}
                            </h3>
                            {product.description && (
                                <p className="text-xs text-gray-500 line-clamp-2 mt-1">
                                    {product.description}
                                </p>
                            )}
                            <div className="mt-2 flex items-center gap-2">
                                {product.promoPrice ? (
                                    <>
                                        <span className="font-bold text-primary-500">
                                            {formatCurrency(product.promoPrice)}
                                        </span>
                                        <span className="text-xs text-gray-400 line-through">
                                            {formatCurrency(product.price)}
                                        </span>
                                    </>
                                ) : (
                                    <span className="font-bold text-gray-900">
                                        {formatCurrency(product.price)}
                                    </span>
                                )}
                            </div>
                        </div>

                        {/* Add Button */}
                        <button className="absolute bottom-2 right-2 w-8 h-8 bg-primary-500 text-white rounded-full flex items-center justify-center shadow-lg">
                            <Plus size={18} />
                        </button>
                    </motion.div>
                ))}
            </main>

            {/* Product Modal */}
            <AnimatePresence>
                {selectedProduct && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-end justify-center bg-black/50"
                        onClick={() => setSelectedProduct(null)}
                    >
                        <motion.div
                            initial={{ y: '100%' }}
                            animate={{ y: 0 }}
                            exit={{ y: '100%' }}
                            transition={{ type: 'spring', damping: 25 }}
                            onClick={(e) => e.stopPropagation()}
                            className="bg-white w-full max-w-lg rounded-t-3xl max-h-[85vh] overflow-y-auto"
                        >
                            {/* Image */}
                            <div className="h-56 bg-gray-100 relative">
                                {selectedProduct.image ? (
                                    <img
                                        src={selectedProduct.image}
                                        alt={selectedProduct.name}
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-6xl">
                                        🍽️
                                    </div>
                                )}
                                <button
                                    onClick={() => setSelectedProduct(null)}
                                    className="absolute top-4 right-4 w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-lg"
                                >
                                    <X size={20} />
                                </button>
                            </div>

                            {/* Content */}
                            <div className="p-6">
                                <h2 className="text-2xl font-bold text-gray-900 mb-2">
                                    {selectedProduct.name}
                                </h2>
                                {selectedProduct.description && (
                                    <p className="text-gray-500 mb-4">{selectedProduct.description}</p>
                                )}

                                {/* Price */}
                                <div className="flex items-center gap-3 mb-6">
                                    {selectedProduct.promoPrice ? (
                                        <>
                                            <span className="text-2xl font-bold text-primary-500">
                                                {formatCurrency(selectedProduct.promoPrice)}
                                            </span>
                                            <span className="text-lg text-gray-400 line-through">
                                                {formatCurrency(selectedProduct.price)}
                                            </span>
                                        </>
                                    ) : (
                                        <span className="text-2xl font-bold text-gray-900">
                                            {formatCurrency(selectedProduct.price)}
                                        </span>
                                    )}
                                </div>

                                {/* Quantity */}
                                <div className="flex items-center justify-between mb-6">
                                    <span className="font-medium text-gray-700">Quantidade</span>
                                    <div className="flex items-center gap-4">
                                        <button
                                            onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                            className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center"
                                        >
                                            <Minus size={18} />
                                        </button>
                                        <span className="text-xl font-bold w-8 text-center">{quantity}</span>
                                        <button
                                            onClick={() => setQuantity(quantity + 1)}
                                            className="w-10 h-10 rounded-full bg-primary-500 text-white flex items-center justify-center"
                                        >
                                            <Plus size={18} />
                                        </button>
                                    </div>
                                </div>

                                {/* Add Button */}
                                <button
                                    onClick={handleAddToCart}
                                    className="w-full btn-primary btn-lg"
                                >
                                    Adicionar{' '}
                                    {formatCurrency(
                                        (selectedProduct.promoPrice || selectedProduct.price) * quantity
                                    )}
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Cart FAB */}
            {getTotalItems() > 0 && (
                <motion.button
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    onClick={() => setCartOpen(true)}
                    className="fixed bottom-6 right-6 bg-primary-500 text-white px-6 py-4 rounded-full shadow-xl flex items-center gap-3 z-40"
                >
                    <ShoppingBag size={20} />
                    <span className="font-bold">{getTotalItems()} itens</span>
                    <span>•</span>
                    <span className="font-bold">{formatCurrency(getTotalPrice())}</span>
                </motion.button>
            )}

            {/* Cart Drawer */}
            <AnimatePresence>
                {cartOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 bg-black/50"
                        onClick={() => setCartOpen(false)}
                    >
                        <motion.div
                            initial={{ x: '100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '100%' }}
                            transition={{ type: 'spring', damping: 25 }}
                            onClick={(e) => e.stopPropagation()}
                            className="absolute right-0 top-0 bottom-0 w-full max-w-md bg-white"
                        >
                            {/* Header */}
                            <div className="p-4 border-b border-gray-100 flex items-center justify-between">
                                <h2 className="text-xl font-bold">Seu Pedido</h2>
                                <button
                                    onClick={() => setCartOpen(false)}
                                    className="p-2 hover:bg-gray-100 rounded-lg"
                                >
                                    <X size={20} />
                                </button>
                            </div>

                            {/* Items */}
                            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                                {items.map((item) => (
                                    <div key={item.id} className="flex gap-3 items-center">
                                        <div className="w-16 h-16 rounded-lg bg-gray-100 overflow-hidden">
                                            {item.image ? (
                                                <img
                                                    src={item.image}
                                                    alt={item.name}
                                                    className="w-full h-full object-cover"
                                                />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center">🍽️</div>
                                            )}
                                        </div>
                                        <div className="flex-1">
                                            <h3 className="font-medium">{item.name}</h3>
                                            <p className="text-primary-500 font-bold">
                                                {formatCurrency(item.price * item.quantity)}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <button
                                                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                                className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center"
                                            >
                                                <Minus size={14} />
                                            </button>
                                            <span className="w-6 text-center">{item.quantity}</span>
                                            <button
                                                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                                className="w-8 h-8 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center"
                                            >
                                                <Plus size={14} />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Footer */}
                            <div className="p-4 border-t border-gray-100 space-y-4">
                                <div className="flex justify-between text-lg font-bold">
                                    <span>Total</span>
                                    <span className="text-primary-500">{formatCurrency(getTotalPrice())}</span>
                                </div>
                                <button className="w-full btn-primary btn-lg">
                                    Finalizar Pedido
                                    <ChevronRight size={20} />
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

export default function StorePage() {
    return (
        <QueryClientProvider client={queryClient}>
            <StorePageContent />
        </QueryClientProvider>
    );
}
