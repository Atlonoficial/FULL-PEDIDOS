'use client';

import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useAuthStore } from '@/stores/auth-store';
import api from '@/lib/api';
import { formatCurrency, formatPhone, formatDate } from '@/lib/utils';
import {
    Search,
    Users,
    ShoppingBag,
    DollarSign,
    Calendar,
    Phone,
    Mail,
    MapPin,
    ChevronRight,
    X,
} from 'lucide-react';

export default function CustomersPage() {
    const { currentStoreId } = useAuthStore();
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCustomer, setSelectedCustomer] = useState<any>(null);

    // Fetch customers
    const { data: customersData, isLoading } = useQuery({
        queryKey: ['customers', currentStoreId, searchTerm],
        queryFn: async () => {
            if (!currentStoreId) return { data: [], meta: {} };
            const params = searchTerm ? `?search=${searchTerm}` : '';
            const { data } = await api.get(`/stores/${currentStoreId}/customers${params}`);
            return data;
        },
        enabled: !!currentStoreId,
    });

    // Fetch stats
    const { data: stats } = useQuery({
        queryKey: ['customers-stats', currentStoreId],
        queryFn: async () => {
            if (!currentStoreId) return null;
            const { data } = await api.get(`/stores/${currentStoreId}/customers/stats`);
            return data;
        },
        enabled: !!currentStoreId,
    });

    // Fetch customer detail
    const { data: customerDetail } = useQuery({
        queryKey: ['customer-detail', selectedCustomer?.id],
        queryFn: async () => {
            if (!selectedCustomer) return null;
            const { data } = await api.get(`/stores/${currentStoreId}/customers/${selectedCustomer.id}`);
            return data;
        },
        enabled: !!selectedCustomer,
    });

    const customers = customersData?.data || [];

    const statCards = [
        {
            label: 'Total de Clientes',
            value: stats?.total || 0,
            icon: Users,
            color: 'bg-blue-100 text-blue-600',
        },
        {
            label: 'Novos este Mês',
            value: stats?.newThisMonth || 0,
            icon: Calendar,
            color: 'bg-green-100 text-green-600',
        },
        {
            label: 'Clientes Ativos',
            value: stats?.active || 0,
            icon: ShoppingBag,
            color: 'bg-purple-100 text-purple-600',
        },
    ];

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Clientes</h1>
                <p className="text-gray-500">Gerencie sua base de clientes</p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {statCards.map((stat, idx) => (
                    <div key={idx} className="card flex items-center gap-4">
                        <div className={`stat-icon ${stat.color}`}>
                            <stat.icon size={24} />
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">{stat.label}</p>
                            <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Search */}
            <div className="flex items-center gap-2 bg-white rounded-lg px-4 py-2 border border-gray-200 max-w-md">
                <Search size={18} className="text-gray-400" />
                <input
                    type="text"
                    placeholder="Buscar por nome, telefone ou email..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="bg-transparent border-none outline-none flex-1 text-sm"
                />
            </div>

            {/* Customers Table */}
            {isLoading ? (
                <div className="card">
                    <div className="space-y-4">
                        {[1, 2, 3, 4].map((i) => (
                            <div key={i} className="flex items-center gap-4 animate-pulse">
                                <div className="w-10 h-10 bg-gray-200 rounded-full" />
                                <div className="flex-1">
                                    <div className="h-4 bg-gray-200 rounded w-1/4 mb-2" />
                                    <div className="h-3 bg-gray-200 rounded w-1/3" />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            ) : customers.length > 0 ? (
                <div className="card overflow-hidden p-0">
                    <table className="w-full">
                        <thead className="bg-gray-50">
                            <tr className="text-left text-sm text-gray-500">
                                <th className="p-4 font-medium">Cliente</th>
                                <th className="p-4 font-medium">Contato</th>
                                <th className="p-4 font-medium">Pedidos</th>
                                <th className="p-4 font-medium">Total Gasto</th>
                                <th className="p-4 font-medium">Desde</th>
                                <th className="p-4"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {customers.map((customer: any) => (
                                <tr
                                    key={customer.id}
                                    onClick={() => setSelectedCustomer(customer)}
                                    className="hover:bg-gray-50 cursor-pointer"
                                >
                                    <td className="p-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center font-semibold">
                                                {customer.name?.charAt(0).toUpperCase()}
                                            </div>
                                            <span className="font-medium text-gray-900">{customer.name}</span>
                                        </div>
                                    </td>
                                    <td className="p-4">
                                        <div className="text-sm">
                                            <p className="text-gray-900">{formatPhone(customer.phone)}</p>
                                            {customer.email && (
                                                <p className="text-gray-500">{customer.email}</p>
                                            )}
                                        </div>
                                    </td>
                                    <td className="p-4">
                                        <span className="font-medium text-gray-900">{customer.ordersCount || 0}</span>
                                    </td>
                                    <td className="p-4">
                                        <span className="font-medium text-gray-900">
                                            {formatCurrency(customer.totalSpent || 0)}
                                        </span>
                                    </td>
                                    <td className="p-4 text-gray-500 text-sm">
                                        {new Date(customer.createdAt).toLocaleDateString('pt-BR')}
                                    </td>
                                    <td className="p-4">
                                        <ChevronRight size={18} className="text-gray-400" />
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            ) : (
                <div className="card text-center py-16">
                    <Users className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Nenhum cliente</h3>
                    <p className="text-gray-500">
                        {searchTerm ? 'Nenhum cliente encontrado' : 'Clientes serão listados aqui após os pedidos'}
                    </p>
                </div>
            )}

            {/* Customer Detail Modal */}
            {selectedCustomer && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/50" onClick={() => setSelectedCustomer(null)} />
                    <div className="relative bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
                        <div className="sticky top-0 bg-white border-b border-gray-100 p-6 flex items-center justify-between">
                            <h2 className="text-xl font-bold text-gray-900">Detalhes do Cliente</h2>
                            <button onClick={() => setSelectedCustomer(null)} className="p-2 hover:bg-gray-100 rounded-lg">
                                <X size={20} />
                            </button>
                        </div>

                        <div className="p-6 space-y-6">
                            {/* Profile */}
                            <div className="flex items-center gap-4">
                                <div className="w-16 h-16 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center font-bold text-2xl">
                                    {selectedCustomer.name?.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-900">{selectedCustomer.name}</h3>
                                    <p className="text-gray-500">Cliente desde {new Date(selectedCustomer.createdAt).toLocaleDateString('pt-BR')}</p>
                                </div>
                            </div>

                            {/* Contact */}
                            <div className="space-y-3">
                                <div className="flex items-center gap-3 text-gray-600">
                                    <Phone size={18} />
                                    <span>{formatPhone(selectedCustomer.phone)}</span>
                                </div>
                                {selectedCustomer.email && (
                                    <div className="flex items-center gap-3 text-gray-600">
                                        <Mail size={18} />
                                        <span>{selectedCustomer.email}</span>
                                    </div>
                                )}
                            </div>

                            {/* Stats */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="bg-gray-50 rounded-lg p-4 text-center">
                                    <p className="text-2xl font-bold text-gray-900">{selectedCustomer.ordersCount || 0}</p>
                                    <p className="text-sm text-gray-500">Pedidos</p>
                                </div>
                                <div className="bg-gray-50 rounded-lg p-4 text-center">
                                    <p className="text-2xl font-bold text-primary-500">
                                        {formatCurrency(selectedCustomer.totalSpent || 0)}
                                    </p>
                                    <p className="text-sm text-gray-500">Total Gasto</p>
                                </div>
                            </div>

                            {/* Addresses */}
                            {customerDetail?.addresses?.length > 0 && (
                                <div>
                                    <h4 className="font-semibold text-gray-900 mb-3">Endereços</h4>
                                    <div className="space-y-2">
                                        {customerDetail.addresses.map((addr: any) => (
                                            <div key={addr.id} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                                                <MapPin size={18} className="text-gray-400 mt-0.5" />
                                                <div className="text-sm">
                                                    <p className="text-gray-900">
                                                        {addr.street}, {addr.number}
                                                        {addr.complement && ` - ${addr.complement}`}
                                                    </p>
                                                    <p className="text-gray-500">
                                                        {addr.neighborhood} - {addr.city}
                                                    </p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Recent Orders */}
                            {customerDetail?.orders?.length > 0 && (
                                <div>
                                    <h4 className="font-semibold text-gray-900 mb-3">Pedidos Recentes</h4>
                                    <div className="space-y-2">
                                        {customerDetail.orders.slice(0, 5).map((order: any) => (
                                            <div key={order.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                                <div>
                                                    <p className="font-medium text-gray-900">#{order.orderNumber}</p>
                                                    <p className="text-sm text-gray-500">{formatDate(order.createdAt)}</p>
                                                </div>
                                                <p className="font-medium text-gray-900">{formatCurrency(order.total)}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
