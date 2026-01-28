'use client';

import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useAuthStore } from '@/stores/auth-store';
import api from '@/lib/api';
import { formatCurrency } from '@/lib/utils';
import { cn } from '@/lib/utils';
import {
    DollarSign,
    TrendingUp,
    ShoppingBag,
    Percent,
    Calendar,
    Download,
    CreditCard,
    BarChart3,
    PieChart,
} from 'lucide-react';
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    PieChart as RechartPie,
    Pie,
    Cell,
} from 'recharts';

const PERIODS = [
    { value: 'today', label: 'Hoje' },
    { value: 'week', label: 'Semana' },
    { value: 'month', label: 'Mês' },
    { value: 'year', label: 'Ano' },
];

const COLORS = ['#FF6B35', '#004E89', '#F7931E', '#00C896', '#9B59B6', '#3498DB'];

export default function FinancialPage() {
    const { currentStoreId } = useAuthStore();
    const [period, setPeriod] = useState<'today' | 'week' | 'month' | 'year'>('month');

    // Fetch dashboard
    const { data: dashboard, isLoading } = useQuery({
        queryKey: ['financial-dashboard', currentStoreId, period],
        queryFn: async () => {
            if (!currentStoreId) return null;
            const { data } = await api.get(`/stores/${currentStoreId}/financial/dashboard?period=${period}`);
            return data;
        },
        enabled: !!currentStoreId,
    });

    // Fetch top products
    const { data: topProducts = [] } = useQuery({
        queryKey: ['top-products', currentStoreId, period],
        queryFn: async () => {
            if (!currentStoreId) return [];
            const { data } = await api.get(`/stores/${currentStoreId}/financial/top-products?period=${period}`);
            return data;
        },
        enabled: !!currentStoreId,
    });

    if (isLoading) {
        return (
            <div className="space-y-6">
                <div className="h-8 bg-gray-200 rounded w-1/4 animate-pulse" />
                <div className="grid grid-cols-4 gap-4">
                    {[1, 2, 3, 4].map((i) => (
                        <div key={i} className="card animate-pulse">
                            <div className="h-16 bg-gray-200 rounded" />
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    const summary = dashboard?.summary || {
        totalOrders: 0,
        totalRevenue: 0,
        totalDeliveryFees: 0,
        totalDiscounts: 0,
        averageTicket: 0,
    };

    const statCards = [
        {
            label: 'Faturamento',
            value: formatCurrency(summary.totalRevenue),
            icon: DollarSign,
            color: 'bg-green-100 text-green-600',
        },
        {
            label: 'Pedidos',
            value: summary.totalOrders,
            icon: ShoppingBag,
            color: 'bg-blue-100 text-blue-600',
        },
        {
            label: 'Ticket Médio',
            value: formatCurrency(summary.averageTicket),
            icon: TrendingUp,
            color: 'bg-purple-100 text-purple-600',
        },
        {
            label: 'Taxa de Entrega',
            value: formatCurrency(summary.totalDeliveryFees),
            icon: CreditCard,
            color: 'bg-orange-100 text-orange-600',
        },
    ];

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Financeiro</h1>
                    <p className="text-gray-500">Acompanhe o desempenho do seu estabelecimento</p>
                </div>
                <div className="flex items-center gap-3">
                    {/* Period Selector */}
                    <div className="flex bg-white rounded-lg border border-gray-200 p-1">
                        {PERIODS.map((p) => (
                            <button
                                key={p.value}
                                onClick={() => setPeriod(p.value as any)}
                                className={cn(
                                    'px-4 py-1.5 rounded-md text-sm font-medium transition-colors',
                                    period === p.value
                                        ? 'bg-primary-500 text-white'
                                        : 'text-gray-600 hover:bg-gray-100'
                                )}
                            >
                                {p.label}
                            </button>
                        ))}
                    </div>
                    <button className="btn-outline btn-md">
                        <Download size={18} />
                        Exportar
                    </button>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {statCards.map((stat, idx) => (
                    <div key={idx} className="card">
                        <div className="flex items-center gap-4">
                            <div className={`stat-icon ${stat.color}`}>
                                <stat.icon size={24} />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">{stat.label}</p>
                                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Revenue Chart */}
                <div className="lg:col-span-2 card">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                            <BarChart3 size={20} className="text-primary-500" />
                            Faturamento por Dia
                        </h2>
                    </div>
                    <div className="h-64">
                        {dashboard?.dailyRevenue?.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={dashboard.dailyRevenue}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                                    <XAxis
                                        dataKey="date"
                                        tick={{ fontSize: 12 }}
                                        tickFormatter={(v) => new Date(v).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}
                                    />
                                    <YAxis
                                        tick={{ fontSize: 12 }}
                                        tickFormatter={(v) => `R$ ${v}`}
                                    />
                                    <Tooltip
                                        formatter={(value: number) => [formatCurrency(value), 'Faturamento']}
                                        labelFormatter={(label) => new Date(label).toLocaleDateString('pt-BR')}
                                    />
                                    <Line
                                        type="monotone"
                                        dataKey="revenue"
                                        stroke="#FF6B35"
                                        strokeWidth={2}
                                        dot={{ fill: '#FF6B35', r: 4 }}
                                        activeDot={{ r: 6 }}
                                    />
                                </LineChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="h-full flex items-center justify-center text-gray-500">
                                Sem dados para o período
                            </div>
                        )}
                    </div>
                </div>

                {/* Payment Methods */}
                <div className="card">
                    <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2 mb-6">
                        <PieChart size={20} className="text-primary-500" />
                        Formas de Pagamento
                    </h2>
                    <div className="h-48">
                        {dashboard?.paymentMethods?.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <RechartPie>
                                    <Pie
                                        data={dashboard.paymentMethods}
                                        dataKey="total"
                                        nameKey="method"
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={40}
                                        outerRadius={70}
                                        paddingAngle={2}
                                    >
                                        {dashboard.paymentMethods.map((_: any, index: number) => (
                                            <Cell key={index} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip formatter={(value: number) => formatCurrency(value)} />
                                </RechartPie>
                            </ResponsiveContainer>
                        ) : (
                            <div className="h-full flex items-center justify-center text-gray-500">
                                Sem dados
                            </div>
                        )}
                    </div>
                    {/* Legend */}
                    <div className="mt-4 space-y-2">
                        {dashboard?.paymentMethods?.map((pm: any, idx: number) => (
                            <div key={pm.method} className="flex items-center justify-between text-sm">
                                <div className="flex items-center gap-2">
                                    <div
                                        className="w-3 h-3 rounded-full"
                                        style={{ backgroundColor: COLORS[idx % COLORS.length] }}
                                    />
                                    <span className="text-gray-600">{pm.method}</span>
                                </div>
                                <span className="font-medium">{pm.count} pedidos</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Top Products */}
            <div className="card">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-lg font-semibold text-gray-900">
                        🏆 Produtos Mais Vendidos
                    </h2>
                </div>
                {topProducts.length > 0 ? (
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="text-left text-sm text-gray-500 border-b border-gray-100">
                                    <th className="pb-3 font-medium">#</th>
                                    <th className="pb-3 font-medium">Produto</th>
                                    <th className="pb-3 font-medium text-right">Quantidade</th>
                                    <th className="pb-3 font-medium text-right">Faturamento</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {topProducts.map((item: any, idx: number) => (
                                    <tr key={item.product?.id || idx} className="hover:bg-gray-50">
                                        <td className="py-3 font-medium text-gray-400">{idx + 1}</td>
                                        <td className="py-3">
                                            <div className="flex items-center gap-3">
                                                {item.product?.image ? (
                                                    <img
                                                        src={item.product.image}
                                                        alt=""
                                                        className="w-10 h-10 rounded-lg object-cover"
                                                    />
                                                ) : (
                                                    <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center">
                                                        🍕
                                                    </div>
                                                )}
                                                <span className="font-medium text-gray-900">
                                                    {item.product?.name || 'Produto removido'}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="py-3 text-right font-medium">{item.quantity}</td>
                                        <td className="py-3 text-right font-medium text-primary-500">
                                            {formatCurrency(item.revenue)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="text-center py-12 text-gray-500">
                        Nenhum produto vendido no período
                    </div>
                )}
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="card bg-gradient-to-br from-green-50 to-green-100 border-green-200">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-green-500 text-white flex items-center justify-center">
                            <DollarSign size={24} />
                        </div>
                        <div>
                            <p className="text-sm text-green-700">Subtotal (Produtos)</p>
                            <p className="text-2xl font-bold text-green-900">
                                {formatCurrency(summary.totalSubtotal || 0)}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="card bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-blue-500 text-white flex items-center justify-center">
                            <CreditCard size={24} />
                        </div>
                        <div>
                            <p className="text-sm text-blue-700">Taxas de Entrega</p>
                            <p className="text-2xl font-bold text-blue-900">
                                {formatCurrency(summary.totalDeliveryFees || 0)}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="card bg-gradient-to-br from-red-50 to-red-100 border-red-200">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-red-500 text-white flex items-center justify-center">
                            <Percent size={24} />
                        </div>
                        <div>
                            <p className="text-sm text-red-700">Descontos Aplicados</p>
                            <p className="text-2xl font-bold text-red-900">
                                {formatCurrency(summary.totalDiscounts || 0)}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
