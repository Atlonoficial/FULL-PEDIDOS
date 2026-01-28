'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useAuthStore } from '@/stores/auth-store';
import api from '@/lib/api';
import { formatCurrency, formatDate } from '@/lib/utils';
import { cn } from '@/lib/utils';
import {
    Plus,
    Ticket,
    Edit,
    Trash2,
    X,
    Loader2,
    ToggleLeft,
    ToggleRight,
    Percent,
    DollarSign,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const couponSchema = z.object({
    code: z.string().min(3, 'Código deve ter no mínimo 3 caracteres').toUpperCase(),
    type: z.enum(['PERCENTAGE', 'FIXED_VALUE']),
    value: z.number().min(0.01, 'Valor é obrigatório'),
    minOrderValue: z.number().optional(),
    maxDiscount: z.number().optional(),
    maxUses: z.number().optional(),
    maxUsesPerCustomer: z.number().default(1),
    validFrom: z.string(),
    validUntil: z.string(),
    firstOrderOnly: z.boolean().default(false),
    deliveryOnly: z.boolean().default(false),
});

type CouponForm = z.infer<typeof couponSchema>;

export default function CouponsPage() {
    const { currentStoreId } = useAuthStore();
    const queryClient = useQueryClient();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingCoupon, setEditingCoupon] = useState<any>(null);

    const form = useForm<CouponForm>({
        resolver: zodResolver(couponSchema),
        defaultValues: {
            type: 'PERCENTAGE',
            maxUsesPerCustomer: 1,
            firstOrderOnly: false,
            deliveryOnly: false,
        },
    });

    // Fetch coupons
    const { data: coupons = [], isLoading } = useQuery({
        queryKey: ['coupons', currentStoreId],
        queryFn: async () => {
            if (!currentStoreId) return [];
            const { data } = await api.get(`/stores/${currentStoreId}/coupons`);
            return data;
        },
        enabled: !!currentStoreId,
    });

    // Save mutation
    const saveMutation = useMutation({
        mutationFn: async (data: CouponForm) => {
            const payload = {
                ...data,
                validFrom: new Date(data.validFrom).toISOString(),
                validUntil: new Date(data.validUntil).toISOString(),
            };
            if (editingCoupon) {
                return api.put(`/stores/${currentStoreId}/coupons/${editingCoupon.id}`, payload);
            }
            return api.post(`/stores/${currentStoreId}/coupons`, payload);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['coupons'] });
            toast.success(editingCoupon ? 'Cupom atualizado!' : 'Cupom criado!');
            closeModal();
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || 'Erro ao salvar cupom');
        },
    });

    // Toggle mutation
    const toggleMutation = useMutation({
        mutationFn: async (id: string) => {
            return api.patch(`/stores/${currentStoreId}/coupons/${id}/toggle`);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['coupons'] });
        },
    });

    // Delete mutation
    const deleteMutation = useMutation({
        mutationFn: async (id: string) => {
            return api.delete(`/stores/${currentStoreId}/coupons/${id}`);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['coupons'] });
            toast.success('Cupom removido!');
        },
    });

    const openModal = (coupon?: any) => {
        if (coupon) {
            setEditingCoupon(coupon);
            form.reset({
                code: coupon.code,
                type: coupon.type,
                value: coupon.value,
                minOrderValue: coupon.minOrderValue || undefined,
                maxDiscount: coupon.maxDiscount || undefined,
                maxUses: coupon.maxUses || undefined,
                maxUsesPerCustomer: coupon.maxUsesPerCustomer,
                validFrom: new Date(coupon.validFrom).toISOString().slice(0, 16),
                validUntil: new Date(coupon.validUntil).toISOString().slice(0, 16),
                firstOrderOnly: coupon.firstOrderOnly,
                deliveryOnly: coupon.deliveryOnly,
            });
        } else {
            setEditingCoupon(null);
            const now = new Date();
            const nextMonth = new Date(now.setMonth(now.getMonth() + 1));
            form.reset({
                code: '',
                type: 'PERCENTAGE',
                value: 10,
                maxUsesPerCustomer: 1,
                validFrom: new Date().toISOString().slice(0, 16),
                validUntil: nextMonth.toISOString().slice(0, 16),
                firstOrderOnly: false,
                deliveryOnly: false,
            });
        }
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingCoupon(null);
        form.reset();
    };

    const onSubmit = (data: CouponForm) => {
        saveMutation.mutate(data);
    };

    const isExpired = (date: string) => new Date(date) < new Date();
    const isActive = (coupon: any) => coupon.isActive && !isExpired(coupon.validUntil);

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Cupons</h1>
                    <p className="text-gray-500">Gerencie cupons de desconto</p>
                </div>
                <button onClick={() => openModal()} className="btn-primary btn-md">
                    <Plus size={18} />
                    Novo Cupom
                </button>
            </div>

            {/* Coupons Grid */}
            {isLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="card animate-pulse">
                            <div className="h-8 bg-gray-200 rounded w-1/2 mb-4" />
                            <div className="h-4 bg-gray-200 rounded w-3/4 mb-2" />
                            <div className="h-4 bg-gray-200 rounded w-1/2" />
                        </div>
                    ))}
                </div>
            ) : coupons.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {coupons.map((coupon: any) => (
                        <div
                            key={coupon.id}
                            className={cn(
                                'card relative',
                                !isActive(coupon) && 'opacity-60 bg-gray-50'
                            )}
                        >
                            {/* Badge */}
                            <div className="absolute top-4 right-4">
                                {isExpired(coupon.validUntil) ? (
                                    <span className="badge bg-gray-100 text-gray-600">Expirado</span>
                                ) : !coupon.isActive ? (
                                    <span className="badge bg-gray-100 text-gray-600">Inativo</span>
                                ) : (
                                    <span className="badge bg-green-100 text-green-700">Ativo</span>
                                )}
                            </div>

                            {/* Code */}
                            <div className="flex items-center gap-3 mb-4">
                                <div className="w-12 h-12 rounded-lg bg-accent-100 text-accent-600 flex items-center justify-center">
                                    {coupon.type === 'PERCENTAGE' ? (
                                        <Percent size={24} />
                                    ) : (
                                        <DollarSign size={24} />
                                    )}
                                </div>
                                <div>
                                    <p className="text-xl font-bold text-gray-900">{coupon.code}</p>
                                    <p className="text-sm text-gray-500">
                                        {coupon.type === 'PERCENTAGE'
                                            ? `${coupon.value}% de desconto`
                                            : formatCurrency(coupon.value) + ' de desconto'}
                                    </p>
                                </div>
                            </div>

                            {/* Info */}
                            <div className="space-y-2 text-sm text-gray-500 mb-4">
                                {coupon.minOrderValue && (
                                    <p>Pedido mínimo: {formatCurrency(coupon.minOrderValue)}</p>
                                )}
                                {coupon.maxDiscount && (
                                    <p>Desconto máximo: {formatCurrency(coupon.maxDiscount)}</p>
                                )}
                                <p>
                                    Usos: {coupon.usesCount}/{coupon.maxUses || '∞'}
                                </p>
                                <p>
                                    Válido de {new Date(coupon.validFrom).toLocaleDateString('pt-BR')} até{' '}
                                    {new Date(coupon.validUntil).toLocaleDateString('pt-BR')}
                                </p>
                            </div>

                            {/* Tags */}
                            <div className="flex flex-wrap gap-2 mb-4">
                                {coupon.firstOrderOnly && (
                                    <span className="badge bg-purple-100 text-purple-700">1º Pedido</span>
                                )}
                                {coupon.deliveryOnly && (
                                    <span className="badge bg-blue-100 text-blue-700">Só Delivery</span>
                                )}
                            </div>

                            {/* Actions */}
                            <div className="flex gap-2 pt-4 border-t border-gray-100">
                                <button
                                    onClick={() => toggleMutation.mutate(coupon.id)}
                                    className={cn(
                                        'btn-ghost btn-sm flex-1',
                                        coupon.isActive ? 'text-gray-600' : 'text-success-500'
                                    )}
                                >
                                    {coupon.isActive ? (
                                        <>
                                            <ToggleLeft size={18} /> Desativar
                                        </>
                                    ) : (
                                        <>
                                            <ToggleRight size={18} /> Ativar
                                        </>
                                    )}
                                </button>
                                <button onClick={() => openModal(coupon)} className="btn-ghost btn-sm">
                                    <Edit size={18} />
                                </button>
                                <button
                                    onClick={() => {
                                        if (confirm('Remover este cupom?')) {
                                            deleteMutation.mutate(coupon.id);
                                        }
                                    }}
                                    className="btn-ghost btn-sm text-error-500"
                                >
                                    <Trash2 size={18} />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="card text-center py-16">
                    <Ticket className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Nenhum cupom</h3>
                    <p className="text-gray-500 mb-6">Crie seu primeiro cupom de desconto</p>
                    <button onClick={() => openModal()} className="btn-primary btn-md">
                        <Plus size={18} />
                        Criar Cupom
                    </button>
                </div>
            )}

            {/* Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/50" onClick={closeModal} />
                    <div className="relative bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
                        <div className="sticky top-0 bg-white border-b border-gray-100 p-6 flex items-center justify-between">
                            <h2 className="text-xl font-bold text-gray-900">
                                {editingCoupon ? 'Editar Cupom' : 'Novo Cupom'}
                            </h2>
                            <button onClick={closeModal} className="p-2 hover:bg-gray-100 rounded-lg">
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={form.handleSubmit(onSubmit)} className="p-6 space-y-5">
                            <div>
                                <label className="label">Código *</label>
                                <input
                                    {...form.register('code')}
                                    className={cn('input uppercase', form.formState.errors.code && 'input-error')}
                                    placeholder="Ex: PROMO10"
                                />
                                {form.formState.errors.code && (
                                    <p className="text-error-500 text-sm mt-1">
                                        {form.formState.errors.code.message}
                                    </p>
                                )}
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="label">Tipo *</label>
                                    <select {...form.register('type')} className="input">
                                        <option value="PERCENTAGE">Porcentagem (%)</option>
                                        <option value="FIXED_VALUE">Valor Fixo (R$)</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="label">Valor *</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        {...form.register('value', { valueAsNumber: true })}
                                        className={cn('input', form.formState.errors.value && 'input-error')}
                                        placeholder="10"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="label">Pedido Mínimo</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        {...form.register('minOrderValue', { valueAsNumber: true })}
                                        className="input"
                                        placeholder="0.00"
                                    />
                                </div>
                                <div>
                                    <label className="label">Desconto Máximo</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        {...form.register('maxDiscount', { valueAsNumber: true })}
                                        className="input"
                                        placeholder="0.00"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="label">Válido de *</label>
                                    <input
                                        type="datetime-local"
                                        {...form.register('validFrom')}
                                        className="input"
                                    />
                                </div>
                                <div>
                                    <label className="label">Válido até *</label>
                                    <input
                                        type="datetime-local"
                                        {...form.register('validUntil')}
                                        className="input"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="label">Usos Totais</label>
                                    <input
                                        type="number"
                                        {...form.register('maxUses', { valueAsNumber: true })}
                                        className="input"
                                        placeholder="Ilimitado"
                                    />
                                </div>
                                <div>
                                    <label className="label">Por Cliente</label>
                                    <input
                                        type="number"
                                        {...form.register('maxUsesPerCustomer', { valueAsNumber: true })}
                                        className="input"
                                        placeholder="1"
                                    />
                                </div>
                            </div>

                            <div className="flex gap-6">
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        {...form.register('firstOrderOnly')}
                                        className="w-4 h-4 rounded border-gray-300 text-primary-500"
                                    />
                                    <span className="text-sm text-gray-700">Apenas 1º pedido</span>
                                </label>
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        {...form.register('deliveryOnly')}
                                        className="w-4 h-4 rounded border-gray-300 text-primary-500"
                                    />
                                    <span className="text-sm text-gray-700">Só delivery</span>
                                </label>
                            </div>

                            <div className="flex gap-3 pt-4">
                                <button type="button" onClick={closeModal} className="btn-outline btn-md flex-1">
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={saveMutation.isPending}
                                    className="btn-primary btn-md flex-1"
                                >
                                    {saveMutation.isPending ? <Loader2 className="animate-spin" size={18} /> : 'Salvar'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
