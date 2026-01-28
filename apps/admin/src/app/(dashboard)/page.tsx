'use client';

import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/stores/auth-store';
import api from '@/lib/api';
import { formatCurrency, getOrderStatusLabel, getOrderStatusColor } from '@/lib/utils';
import {
    ShoppingBag,
    DollarSign,
    Users,
    TrendingUp,
    Clock,
    ArrowUpRight,
    ArrowDownRight,
} from 'lucide-react';
import Link from 'next/link';

export default function DashboardPage() {
    const { currentStoreId, stores } = useAuthStore();
    const currentStore = stores.find((s) => s.id === currentStoreId);

    // Stats
    const { data: stats } = useQuery({
        queryKey: ['dashboard-stats', currentStoreId],
        queryFn: async () => {
            if (!currentStoreId) return null;
            const { data } = await api.get(`/stores/${currentStoreId}/orders/stats?period=today`);
            return data;
        },
        enabled: !!currentStoreId,
    });

    // Recent Orders
    const { data: ordersData } = useQuery({
        queryKey: ['recent-orders', currentStoreId],
        queryFn: async () => {
            if (!currentStoreId) return null;
            const { data } = await api.get(`/stores/${currentStoreId}/orders?limit=5`);
            return data;
        },
        enabled: !!currentStoreId,
    });

    if (!currentStoreId) {
        return (
            <div className="flex flex-col items-center justify-center h-[60vh] text-center">
                <div className="w-20 h-20 bg-primary-100 rounded-full flex items-center justify-center mb-6">
                    <ShoppingBag className="w-10 h-10 text-primary-500" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">
                    Bem-vindo ao Full Pedidos!
                </h2>
                <p className="text-gray-500 max-w-md mb-6">
                    Você ainda não tem nenhum estabelecimento cadastrado. Crie seu primeiro
                    estabelecimento para começar a receber pedidos.
                </p>
                <Link href="/settings" className="btn-primary btn-lg">
                    Criar Estabelecimento
                </Link>
            </div>
        );
    }

    const statCards = [
        {
            label: 'Pedidos Hoje',
            value: stats?.ordersCount || 0,
            icon: ShoppingBag,
            color: 'bg-blue-100 text-blue-600',
            change: '+12%',
            positive: true,
        },
        {
            label: 'Faturamento',
            value: formatCurrency(stats?.revenue || 0),
            icon: DollarSign,
            color: 'bg-green-100 text-green-600',
            change: '+8%',
            positive: true,
        },
        {
            label: 'Ticket Médio',
            value: formatCurrency(stats?.averageTicket || 0),
            icon: TrendingUp,
            color: 'bg-purple-100 text-purple-600',
            change: '-3%',
            positive: false,
        },
        {
            label: 'Tempo Médio',
            value: `${currentStore?.avgPrepTime || 30} min`,
            icon: Clock,
            color: 'bg-orange-100 text-orange-600',
            change: '-5 min',
            positive: true,
        },
    ];

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
                    <p className="text-gray-500">
                        Visão geral de <span className="font-medium">{currentStore?.name}</span>
                    </p>
                </div>
                <Link href="/orders" className="btn-primary btn-md">
                    Ver Pedidos
                </Link>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {statCards.map((stat, idx) => (
                    <div key={idx} className="card">
                        <div className="flex items-center gap-4">
                            <div className={`stat-icon ${stat.color}`}>
                                <stat.icon size={24} />
                            </div>
                            <div className="flex-1">
                                <p className="text-sm text-gray-500">{stat.label}</p>
                                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                            </div>
                        </div>
                        <div className="mt-4 flex items-center gap-1 text-sm">
                            {stat.positive ? (
                                <ArrowUpRight className="text-success-500" size={16} />
                            ) : (
                                <ArrowDownRight className="text-error-500" size={16} />
                            )}
                            <span
                                className={stat.positive ? 'text-success-500' : 'text-error-500'}
                            >
                                {stat.change}
                            </span>
                            <span className="text-gray-400">vs ontem</span>
                        </div>
                    </div>
                ))}
            </div>

            {/* Recent Orders */}
            <div className="card">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-lg font-semibold text-gray-900">Pedidos Recentes</h2>
                    <Link href="/orders" className="text-primary-500 text-sm font-medium hover:underline">
                        Ver todos
                    </Link>
                </div>

                {ordersData?.data?.length > 0 ? (
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="text-left text-sm text-gray-500 border-b border-gray-100">
                                    <th className="pb-3 font-medium">#</th>
                                    <th className="pb-3 font-medium">Cliente</th>
                                    <th className="pb-3 font-medium">Total</th>
                                    <th className="pb-3 font-medium">Status</th>
                                    <th className="pb-3 font-medium">Horário</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {ordersData.data.map((order: any) => (
                                    <tr key={order.id} className="hover:bg-gray-50">
                                        <td className="py-4 font-medium text-gray-900">
                                            #{order.orderNumber}
                                        </td>
                                        <td className="py-4 text-gray-600">{order.customer?.name}</td>
                                        <td className="py-4 font-medium text-gray-900">
                                            {formatCurrency(order.total)}
                                        </td>
                                        <td className="py-4">
                                            <span className={`badge ${getOrderStatusColor(order.status)}`}>
                                                {getOrderStatusLabel(order.status)}
                                            </span>
                                        </td>
                                        <td className="py-4 text-gray-500 text-sm">
                                            {new Date(order.createdAt).toLocaleTimeString('pt-BR', {
                                                hour: '2-digit',
                                                minute: '2-digit',
                                            })}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="text-center py-12 text-gray-500">
                        <ShoppingBag className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                        <p>Nenhum pedido ainda hoje</p>
                    </div>
                )}
            </div>
        </div>
    );
}
