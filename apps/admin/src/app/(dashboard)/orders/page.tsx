'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useAuthStore } from '@/stores/auth-store';
import api from '@/lib/api';
import {
    formatCurrency,
    formatDate,
    formatPhone,
    getOrderStatusLabel,
    getOrderStatusColor,
} from '@/lib/utils';
import { cn } from '@/lib/utils';
import {
    Clock,
    MapPin,
    Phone,
    Package,
    ChevronRight,
    X,
    CheckCircle,
    XCircle,
    Truck,
    ChefHat,
} from 'lucide-react';
import toast from 'react-hot-toast';

const ORDER_STATUSES = [
    { value: 'PENDING', label: 'Pendentes', icon: Clock, color: 'text-amber-500' },
    { value: 'CONFIRMED', label: 'Confirmados', icon: CheckCircle, color: 'text-blue-500' },
    { value: 'PREPARING', label: 'Preparando', icon: ChefHat, color: 'text-purple-500' },
    { value: 'READY', label: 'Prontos', icon: Package, color: 'text-teal-500' },
    { value: 'OUT_FOR_DELIVERY', label: 'Em Entrega', icon: Truck, color: 'text-indigo-500' },
];

export default function OrdersPage() {
    const { currentStoreId } = useAuthStore();
    const queryClient = useQueryClient();
    const [selectedStatus, setSelectedStatus] = useState<string | null>(null);
    const [selectedOrder, setSelectedOrder] = useState<any>(null);

    // Fetch orders
    const { data: ordersData, isLoading } = useQuery({
        queryKey: ['orders', currentStoreId, selectedStatus],
        queryFn: async () => {
            if (!currentStoreId) return { data: [] };
            const params = selectedStatus ? `?status=${selectedStatus}` : '';
            const { data } = await api.get(`/stores/${currentStoreId}/orders${params}`);
            return data;
        },
        enabled: !!currentStoreId,
        refetchInterval: 30000, // Refresh every 30s
    });

    // Update status mutation
    const updateStatusMutation = useMutation({
        mutationFn: async ({ orderId, status, note }: { orderId: string; status: string; note?: string }) => {
            const { data } = await api.patch(`/stores/${currentStoreId}/orders/${orderId}/status`, {
                status,
                note,
            });
            return data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['orders'] });
            toast.success('Status atualizado!');
        },
        onError: () => {
            toast.error('Erro ao atualizar status');
        },
    });

    const getNextStatus = (currentStatus: string): string | null => {
        const flow: Record<string, string> = {
            PENDING: 'CONFIRMED',
            CONFIRMED: 'PREPARING',
            PREPARING: 'READY',
            READY: 'OUT_FOR_DELIVERY',
            OUT_FOR_DELIVERY: 'DELIVERED',
        };
        return flow[currentStatus] || null;
    };

    const orders = ordersData?.data || [];

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Pedidos</h1>
                    <p className="text-gray-500">Gerencie os pedidos do seu estabelecimento</p>
                </div>
            </div>

            {/* Status Filter Tabs */}
            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin">
                <button
                    onClick={() => setSelectedStatus(null)}
                    className={cn(
                        'px-4 py-2 rounded-lg font-medium text-sm whitespace-nowrap transition-colors',
                        !selectedStatus
                            ? 'bg-primary-500 text-white'
                            : 'bg-white text-gray-600 hover:bg-gray-100'
                    )}
                >
                    Todos ({orders.length})
                </button>
                {ORDER_STATUSES.map((status) => {
                    const count = orders.filter((o: any) => o.status === status.value).length;
                    return (
                        <button
                            key={status.value}
                            onClick={() => setSelectedStatus(status.value)}
                            className={cn(
                                'flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm whitespace-nowrap transition-colors',
                                selectedStatus === status.value
                                    ? 'bg-primary-500 text-white'
                                    : 'bg-white text-gray-600 hover:bg-gray-100'
                            )}
                        >
                            <status.icon size={16} />
                            {status.label} ({count})
                        </button>
                    );
                })}
            </div>

            {/* Orders Grid */}
            {isLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="card animate-pulse">
                            <div className="h-6 bg-gray-200 rounded w-1/3 mb-4" />
                            <div className="h-4 bg-gray-200 rounded w-2/3 mb-2" />
                            <div className="h-4 bg-gray-200 rounded w-1/2" />
                        </div>
                    ))}
                </div>
            ) : orders.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {orders.map((order: any) => (
                        <div
                            key={order.id}
                            onClick={() => setSelectedOrder(order)}
                            className="card-hover cursor-pointer"
                        >
                            {/* Header */}
                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-3">
                                    <span className="text-lg font-bold text-gray-900">
                                        #{order.orderNumber}
                                    </span>
                                    <span className={`badge ${getOrderStatusColor(order.status)}`}>
                                        {getOrderStatusLabel(order.status)}
                                    </span>
                                </div>
                                <ChevronRight size={20} className="text-gray-400" />
                            </div>

                            {/* Customer */}
                            <div className="space-y-2 mb-4">
                                <p className="font-medium text-gray-900">{order.customer?.name}</p>
                                <div className="flex items-center gap-2 text-sm text-gray-500">
                                    <Phone size={14} />
                                    {formatPhone(order.customer?.phone || '')}
                                </div>
                                {order.deliveryType === 'DELIVERY' && order.address && (
                                    <div className="flex items-start gap-2 text-sm text-gray-500">
                                        <MapPin size={14} className="mt-0.5 flex-shrink-0" />
                                        <span className="line-clamp-2">
                                            {order.address.street}, {order.address.number} - {order.address.neighborhood}
                                        </span>
                                    </div>
                                )}
                            </div>

                            {/* Items Summary */}
                            <div className="text-sm text-gray-500 mb-4">
                                {order.items?.slice(0, 2).map((item: any, i: number) => (
                                    <p key={i} className="truncate">
                                        {item.quantity}x {item.product?.name}
                                    </p>
                                ))}
                                {order.items?.length > 2 && (
                                    <p className="text-primary-500">+{order.items.length - 2} itens</p>
                                )}
                            </div>

                            {/* Footer */}
                            <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                                <span className="text-xl font-bold text-gray-900">
                                    {formatCurrency(order.total)}
                                </span>
                                <span className="text-sm text-gray-500">
                                    <Clock size={14} className="inline mr-1" />
                                    {new Date(order.createdAt).toLocaleTimeString('pt-BR', {
                                        hour: '2-digit',
                                        minute: '2-digit',
                                    })}
                                </span>
                            </div>

                            {/* Quick Actions */}
                            {order.status !== 'DELIVERED' && order.status !== 'CANCELLED' && (
                                <div className="flex gap-2 mt-4">
                                    {getNextStatus(order.status) && (
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                updateStatusMutation.mutate({
                                                    orderId: order.id,
                                                    status: getNextStatus(order.status)!,
                                                });
                                            }}
                                            className="btn-primary btn-sm flex-1"
                                        >
                                            {order.status === 'PENDING' && 'Confirmar'}
                                            {order.status === 'CONFIRMED' && 'Iniciar Preparo'}
                                            {order.status === 'PREPARING' && 'Pronto'}
                                            {order.status === 'READY' && 'Saiu para Entrega'}
                                            {order.status === 'OUT_FOR_DELIVERY' && 'Entregue'}
                                        </button>
                                    )}
                                    {order.status === 'PENDING' && (
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                updateStatusMutation.mutate({
                                                    orderId: order.id,
                                                    status: 'CANCELLED',
                                                    note: 'Cancelado pelo estabelecimento',
                                                });
                                            }}
                                            className="btn-danger btn-sm"
                                        >
                                            <XCircle size={16} />
                                        </button>
                                    )}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            ) : (
                <div className="card text-center py-16">
                    <Package className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                        Nenhum pedido encontrado
                    </h3>
                    <p className="text-gray-500">
                        {selectedStatus
                            ? 'Não há pedidos com esse status'
                            : 'Aguardando novos pedidos...'}
                    </p>
                </div>
            )}

            {/* Order Detail Modal */}
            {selectedOrder && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div
                        className="absolute inset-0 bg-black/50"
                        onClick={() => setSelectedOrder(null)}
                    />
                    <div className="relative bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
                        {/* Modal Header */}
                        <div className="sticky top-0 bg-white border-b border-gray-100 p-6 flex items-center justify-between">
                            <div>
                                <h2 className="text-xl font-bold text-gray-900">
                                    Pedido #{selectedOrder.orderNumber}
                                </h2>
                                <p className="text-sm text-gray-500">
                                    {formatDate(selectedOrder.createdAt)}
                                </p>
                            </div>
                            <button
                                onClick={() => setSelectedOrder(null)}
                                className="p-2 hover:bg-gray-100 rounded-lg"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {/* Modal Body */}
                        <div className="p-6 space-y-6">
                            {/* Status */}
                            <div className="flex items-center gap-2">
                                <span className={`badge ${getOrderStatusColor(selectedOrder.status)}`}>
                                    {getOrderStatusLabel(selectedOrder.status)}
                                </span>
                                <span className="text-sm text-gray-500">
                                    {selectedOrder.deliveryType === 'DELIVERY' ? '🛵 Entrega' : '🏃 Retirada'}
                                </span>
                            </div>

                            {/* Customer */}
                            <div className="card bg-gray-50">
                                <h3 className="font-semibold text-gray-900 mb-3">Cliente</h3>
                                <p className="font-medium">{selectedOrder.customer?.name}</p>
                                <p className="text-sm text-gray-500">{formatPhone(selectedOrder.customer?.phone || '')}</p>
                                {selectedOrder.address && (
                                    <p className="text-sm text-gray-500 mt-2">
                                        {selectedOrder.address.street}, {selectedOrder.address.number}
                                        {selectedOrder.address.complement && ` - ${selectedOrder.address.complement}`}
                                        <br />
                                        {selectedOrder.address.neighborhood} - {selectedOrder.address.city}
                                    </p>
                                )}
                            </div>

                            {/* Items */}
                            <div>
                                <h3 className="font-semibold text-gray-900 mb-3">Itens</h3>
                                <div className="space-y-3">
                                    {selectedOrder.items?.map((item: any) => (
                                        <div key={item.id} className="flex justify-between">
                                            <div>
                                                <p className="font-medium">
                                                    {item.quantity}x {item.product?.name}
                                                </p>
                                                {item.variation && (
                                                    <p className="text-sm text-gray-500">{item.variation.name}</p>
                                                )}
                                                {item.notes && (
                                                    <p className="text-sm text-gray-500 italic">{item.notes}</p>
                                                )}
                                            </div>
                                            <p className="font-medium">{formatCurrency(item.total)}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Totals */}
                            <div className="border-t border-gray-200 pt-4 space-y-2">
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-500">Subtotal</span>
                                    <span>{formatCurrency(selectedOrder.subtotal)}</span>
                                </div>
                                {selectedOrder.deliveryFee > 0 && (
                                    <div className="flex justify-between text-sm">
                                        <span className="text-gray-500">Taxa de entrega</span>
                                        <span>{formatCurrency(selectedOrder.deliveryFee)}</span>
                                    </div>
                                )}
                                {selectedOrder.discount > 0 && (
                                    <div className="flex justify-between text-sm text-success-500">
                                        <span>Desconto</span>
                                        <span>-{formatCurrency(selectedOrder.discount)}</span>
                                    </div>
                                )}
                                <div className="flex justify-between text-lg font-bold pt-2 border-t border-gray-200">
                                    <span>Total</span>
                                    <span>{formatCurrency(selectedOrder.total)}</span>
                                </div>
                            </div>

                            {/* Notes */}
                            {selectedOrder.notes && (
                                <div className="bg-amber-50 text-amber-800 p-4 rounded-lg text-sm">
                                    <strong>Observações:</strong> {selectedOrder.notes}
                                </div>
                            )}
                        </div>

                        {/* Modal Footer */}
                        {selectedOrder.status !== 'DELIVERED' && selectedOrder.status !== 'CANCELLED' && (
                            <div className="sticky bottom-0 bg-white border-t border-gray-100 p-6 flex gap-3">
                                {getNextStatus(selectedOrder.status) && (
                                    <button
                                        onClick={() => {
                                            updateStatusMutation.mutate({
                                                orderId: selectedOrder.id,
                                                status: getNextStatus(selectedOrder.status)!,
                                            });
                                            setSelectedOrder(null);
                                        }}
                                        className="btn-primary btn-lg flex-1"
                                    >
                                        Avançar Status
                                    </button>
                                )}
                                {selectedOrder.status === 'PENDING' && (
                                    <button
                                        onClick={() => {
                                            updateStatusMutation.mutate({
                                                orderId: selectedOrder.id,
                                                status: 'CANCELLED',
                                            });
                                            setSelectedOrder(null);
                                        }}
                                        className="btn-danger btn-lg"
                                    >
                                        Cancelar
                                    </button>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
