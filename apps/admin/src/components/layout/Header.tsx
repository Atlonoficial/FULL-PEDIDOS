'use client';

import { useAuthStore } from '@/stores/auth-store';
import { Bell, Search, Menu } from 'lucide-react';
import { useState } from 'react';

interface HeaderProps {
    onMenuClick?: () => void;
}

export function Header({ onMenuClick }: HeaderProps) {
    const { user, stores, currentStoreId } = useAuthStore();
    const [notificationsOpen, setNotificationsOpen] = useState(false);

    const currentStore = stores.find((s) => s.id === currentStoreId);

    return (
        <header className="h-16 bg-white border-b border-gray-200 px-6 flex items-center justify-between sticky top-0 z-40">
            {/* Left */}
            <div className="flex items-center gap-4">
                <button
                    onClick={onMenuClick}
                    className="lg:hidden p-2 rounded-lg hover:bg-gray-100"
                >
                    <Menu size={20} />
                </button>

                {/* Search */}
                <div className="hidden md:flex items-center gap-2 bg-gray-100 rounded-lg px-4 py-2 w-80">
                    <Search size={18} className="text-gray-400" />
                    <input
                        type="text"
                        placeholder="Buscar pedidos, produtos..."
                        className="bg-transparent border-none outline-none flex-1 text-sm placeholder-gray-400"
                    />
                </div>
            </div>

            {/* Right */}
            <div className="flex items-center gap-4">
                {/* Store Status */}
                {currentStore && (
                    <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-gray-100">
                        <span
                            className={`w-2 h-2 rounded-full ${currentStore.isActive ? 'bg-success-500' : 'bg-error-500'
                                }`}
                        />
                        <span className="text-sm font-medium text-gray-600">
                            {currentStore.isActive ? 'Aberto' : 'Fechado'}
                        </span>
                    </div>
                )}

                {/* Notifications */}
                <div className="relative">
                    <button
                        onClick={() => setNotificationsOpen(!notificationsOpen)}
                        className="relative p-2 rounded-lg hover:bg-gray-100 transition-colors"
                    >
                        <Bell size={20} className="text-gray-600" />
                        <span className="absolute top-1 right-1 w-2 h-2 bg-error-500 rounded-full" />
                    </button>

                    {notificationsOpen && (
                        <div className="absolute right-0 top-full mt-2 w-80 bg-white border border-gray-200 rounded-xl shadow-lg z-50">
                            <div className="p-4 border-b border-gray-100">
                                <h3 className="font-semibold text-gray-900">Notificações</h3>
                            </div>
                            <div className="p-4 text-center text-gray-500 text-sm">
                                Nenhuma notificação
                            </div>
                        </div>
                    )}
                </div>

                {/* User */}
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center font-semibold text-sm">
                        {user?.name?.charAt(0).toUpperCase() || 'U'}
                    </div>
                    <div className="hidden lg:block">
                        <p className="text-sm font-medium text-gray-900">{user?.name}</p>
                        <p className="text-xs text-gray-500">{user?.email}</p>
                    </div>
                </div>
            </div>
        </header>
    );
}
