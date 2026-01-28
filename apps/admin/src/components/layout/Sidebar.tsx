'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/stores/auth-store';
import {
    LayoutDashboard,
    ShoppingBag,
    Package,
    FolderOpen,
    Users,
    Ticket,
    Megaphone,
    Bell,
    DollarSign,
    Settings,
    LogOut,
    Store,
    ChevronDown,
} from 'lucide-react';
import { useState } from 'react';

const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', href: '/' },
    { icon: ShoppingBag, label: 'Pedidos', href: '/orders' },
    { icon: Package, label: 'Produtos', href: '/products' },
    { icon: FolderOpen, label: 'Categorias', href: '/categories' },
    { icon: Users, label: 'Clientes', href: '/customers' },
    { icon: Ticket, label: 'Cupons', href: '/coupons' },
    { icon: Megaphone, label: 'Marketing', href: '/marketing' },
    { icon: Bell, label: 'Notificações', href: '/notifications' },
    { icon: DollarSign, label: 'Financeiro', href: '/financial' },
    { icon: Settings, label: 'Configurações', href: '/settings' },
];


export function Sidebar() {
    const pathname = usePathname();
    const { stores, currentStoreId, setCurrentStore, logout } = useAuthStore();
    const [storeMenuOpen, setStoreMenuOpen] = useState(false);

    const currentStore = stores.find((s) => s.id === currentStoreId);

    return (
        <aside className="w-64 bg-white border-r border-gray-200 flex flex-col h-screen sticky top-0">
            {/* Logo */}
            <div className="p-6 border-b border-gray-100">
                <h1 className="text-xl font-bold text-primary-500 font-heading flex items-center gap-2">
                    🍕 Full Pedidos
                </h1>
            </div>

            {/* Store Selector */}
            {stores.length > 0 && (
                <div className="p-4 border-b border-gray-100">
                    <div className="relative">
                        <button
                            onClick={() => setStoreMenuOpen(!storeMenuOpen)}
                            className="w-full flex items-center gap-3 p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors"
                        >
                            <div className="w-10 h-10 rounded-lg bg-primary-100 text-primary-600 flex items-center justify-center">
                                <Store size={20} />
                            </div>
                            <div className="flex-1 text-left">
                                <p className="font-medium text-gray-900 truncate text-sm">
                                    {currentStore?.name || 'Selecionar loja'}
                                </p>
                                <p className="text-xs text-gray-500">
                                    {currentStore?.isActive ? '🟢 Aberto' : '🔴 Fechado'}
                                </p>
                            </div>
                            <ChevronDown
                                size={16}
                                className={cn(
                                    'text-gray-400 transition-transform',
                                    storeMenuOpen && 'rotate-180'
                                )}
                            />
                        </button>

                        {storeMenuOpen && stores.length > 1 && (
                            <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-50">
                                {stores.map((store) => (
                                    <button
                                        key={store.id}
                                        onClick={() => {
                                            setCurrentStore(store.id);
                                            setStoreMenuOpen(false);
                                        }}
                                        className={cn(
                                            'w-full flex items-center gap-3 p-3 hover:bg-gray-50 transition-colors first:rounded-t-lg last:rounded-b-lg',
                                            store.id === currentStoreId && 'bg-primary-50'
                                        )}
                                    >
                                        <div className="w-8 h-8 rounded bg-gray-100 flex items-center justify-center">
                                            <Store size={16} />
                                        </div>
                                        <span className="text-sm font-medium">{store.name}</span>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Navigation */}
            <nav className="flex-1 p-4 space-y-1 overflow-y-auto scrollbar-thin">
                {menuItems.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={cn(
                                'sidebar-link',
                                isActive && 'sidebar-link-active'
                            )}
                        >
                            <item.icon size={20} />
                            {item.label}
                        </Link>
                    );
                })}
            </nav>

            {/* Logout */}
            <div className="p-4 border-t border-gray-100">
                <button
                    onClick={logout}
                    className="sidebar-link w-full text-error-500 hover:bg-red-50 hover:text-error-600"
                >
                    <LogOut size={20} />
                    Sair
                </button>
            </div>
        </aside>
    );
}
