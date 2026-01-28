'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useAuthStore } from '@/stores/auth-store';
import api from '@/lib/api';
import { cn } from '@/lib/utils';
import {
    Plus,
    Image as ImageIcon,
    Edit,
    Trash2,
    GripVertical,
    X,
    Loader2,
    ToggleLeft,
    ToggleRight,
    ExternalLink,
    Calendar,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const bannerSchema = z.object({
    title: z.string().min(2, 'Título é obrigatório'),
    imageUrl: z.string().url('URL inválida'),
    linkType: z.enum(['none', 'product', 'category', 'external']),
    linkUrl: z.string().optional(),
    linkValue: z.string().optional(),
    startDate: z.string().optional(),
    endDate: z.string().optional(),
    isActive: z.boolean().default(true),
});

type BannerForm = z.infer<typeof bannerSchema>;

export default function MarketingPage() {
    const { currentStoreId } = useAuthStore();
    const queryClient = useQueryClient();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingBanner, setEditingBanner] = useState<any>(null);

    const form = useForm<BannerForm>({
        resolver: zodResolver(bannerSchema),
        defaultValues: {
            linkType: 'none',
            isActive: true,
        },
    });

    // Fetch banners
    const { data: banners = [], isLoading } = useQuery({
        queryKey: ['banners', currentStoreId],
        queryFn: async () => {
            if (!currentStoreId) return [];
            const { data } = await api.get(`/stores/${currentStoreId}/banners?includeInactive=true`);
            return data;
        },
        enabled: !!currentStoreId,
    });

    // Save mutation
    const saveMutation = useMutation({
        mutationFn: async (data: BannerForm) => {
            if (editingBanner) {
                return api.put(`/stores/${currentStoreId}/banners/${editingBanner.id}`, data);
            }
            return api.post(`/stores/${currentStoreId}/banners`, data);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['banners'] });
            toast.success(editingBanner ? 'Banner atualizado!' : 'Banner criado!');
            closeModal();
        },
        onError: () => {
            toast.error('Erro ao salvar banner');
        },
    });

    // Toggle mutation
    const toggleMutation = useMutation({
        mutationFn: async (id: string) => {
            return api.patch(`/stores/${currentStoreId}/banners/${id}/toggle`);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['banners'] });
        },
    });

    // Delete mutation
    const deleteMutation = useMutation({
        mutationFn: async (id: string) => {
            return api.delete(`/stores/${currentStoreId}/banners/${id}`);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['banners'] });
            toast.success('Banner removido!');
        },
    });

    const openModal = (banner?: any) => {
        if (banner) {
            setEditingBanner(banner);
            form.reset({
                title: banner.title,
                imageUrl: banner.imageUrl,
                linkType: banner.linkType || 'none',
                linkUrl: banner.linkUrl || '',
                linkValue: banner.linkValue || '',
                startDate: banner.startDate ? new Date(banner.startDate).toISOString().slice(0, 16) : '',
                endDate: banner.endDate ? new Date(banner.endDate).toISOString().slice(0, 16) : '',
                isActive: banner.isActive,
            });
        } else {
            setEditingBanner(null);
            form.reset({
                title: '',
                imageUrl: '',
                linkType: 'none',
                linkUrl: '',
                linkValue: '',
                startDate: '',
                endDate: '',
                isActive: true,
            });
        }
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingBanner(null);
        form.reset();
    };

    const onSubmit = (data: BannerForm) => {
        saveMutation.mutate(data);
    };

    const isExpired = (endDate: string | null) => {
        if (!endDate) return false;
        return new Date(endDate) < new Date();
    };

    const isScheduled = (startDate: string | null) => {
        if (!startDate) return false;
        return new Date(startDate) > new Date();
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Marketing</h1>
                    <p className="text-gray-500">Gerencie banners e promoções do seu cardápio</p>
                </div>
                <button onClick={() => openModal()} className="btn-primary btn-md">
                    <Plus size={18} />
                    Novo Banner
                </button>
            </div>

            {/* Info Card */}
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex items-start gap-3">
                <div className="w-10 h-10 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center flex-shrink-0">
                    <ImageIcon size={20} />
                </div>
                <div>
                    <h3 className="font-medium text-blue-900">Banners do Cardápio</h3>
                    <p className="text-sm text-blue-700">
                        Os banners aparecem no topo do seu cardápio digital (PWA). Use para destacar promoções,
                        novos produtos ou informações importantes.
                    </p>
                </div>
            </div>

            {/* Banners List */}
            {isLoading ? (
                <div className="space-y-4">
                    {[1, 2].map((i) => (
                        <div key={i} className="card animate-pulse flex gap-4">
                            <div className="w-48 h-24 bg-gray-200 rounded-lg" />
                            <div className="flex-1">
                                <div className="h-5 bg-gray-200 rounded w-1/3 mb-2" />
                                <div className="h-4 bg-gray-200 rounded w-1/2" />
                            </div>
                        </div>
                    ))}
                </div>
            ) : banners.length > 0 ? (
                <div className="space-y-4">
                    {banners.map((banner: any, index: number) => (
                        <div
                            key={banner.id}
                            className={cn(
                                'card flex gap-4 group',
                                !banner.isActive && 'opacity-60',
                                isExpired(banner.endDate) && 'bg-gray-50'
                            )}
                        >
                            {/* Drag Handle */}
                            <button className="cursor-grab text-gray-400 hover:text-gray-600 self-center">
                                <GripVertical size={20} />
                            </button>

                            {/* Image Preview */}
                            <div className="w-48 h-24 rounded-lg bg-gray-100 overflow-hidden flex-shrink-0">
                                {banner.imageUrl ? (
                                    <img
                                        src={banner.imageUrl}
                                        alt={banner.title}
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center">
                                        <ImageIcon size={32} className="text-gray-300" />
                                    </div>
                                )}
                            </div>

                            {/* Info */}
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-1">
                                    <h3 className="font-semibold text-gray-900">{banner.title}</h3>
                                    {!banner.isActive && (
                                        <span className="badge bg-gray-100 text-gray-600">Inativo</span>
                                    )}
                                    {isExpired(banner.endDate) && (
                                        <span className="badge bg-red-100 text-red-600">Expirado</span>
                                    )}
                                    {isScheduled(banner.startDate) && (
                                        <span className="badge bg-blue-100 text-blue-600">Agendado</span>
                                    )}
                                </div>

                                {banner.linkType !== 'none' && (
                                    <div className="flex items-center gap-1 text-sm text-gray-500 mb-2">
                                        <ExternalLink size={14} />
                                        <span>
                                            {banner.linkType === 'external' && 'Link externo'}
                                            {banner.linkType === 'product' && 'Produto'}
                                            {banner.linkType === 'category' && 'Categoria'}
                                        </span>
                                    </div>
                                )}

                                {(banner.startDate || banner.endDate) && (
                                    <div className="flex items-center gap-1 text-sm text-gray-500">
                                        <Calendar size={14} />
                                        <span>
                                            {banner.startDate && new Date(banner.startDate).toLocaleDateString('pt-BR')}
                                            {banner.startDate && banner.endDate && ' - '}
                                            {banner.endDate && new Date(banner.endDate).toLocaleDateString('pt-BR')}
                                        </span>
                                    </div>
                                )}
                            </div>

                            {/* Actions */}
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => toggleMutation.mutate(banner.id)}
                                    className={cn(
                                        'btn-ghost btn-sm',
                                        banner.isActive ? 'text-gray-600' : 'text-success-500'
                                    )}
                                >
                                    {banner.isActive ? <ToggleLeft size={20} /> : <ToggleRight size={20} />}
                                </button>
                                <button onClick={() => openModal(banner)} className="btn-ghost btn-sm">
                                    <Edit size={18} />
                                </button>
                                <button
                                    onClick={() => {
                                        if (confirm('Remover este banner?')) {
                                            deleteMutation.mutate(banner.id);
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
                    <ImageIcon className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Nenhum banner</h3>
                    <p className="text-gray-500 mb-6">Crie seu primeiro banner promocional</p>
                    <button onClick={() => openModal()} className="btn-primary btn-md">
                        <Plus size={18} />
                        Criar Banner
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
                                {editingBanner ? 'Editar Banner' : 'Novo Banner'}
                            </h2>
                            <button onClick={closeModal} className="p-2 hover:bg-gray-100 rounded-lg">
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={form.handleSubmit(onSubmit)} className="p-6 space-y-5">
                            <div>
                                <label className="label">Título *</label>
                                <input
                                    {...form.register('title')}
                                    className={cn('input', form.formState.errors.title && 'input-error')}
                                    placeholder="Ex: Promoção de Verão"
                                />
                            </div>

                            <div>
                                <label className="label">URL da Imagem *</label>
                                <input
                                    {...form.register('imageUrl')}
                                    className={cn('input', form.formState.errors.imageUrl && 'input-error')}
                                    placeholder="https://exemplo.com/banner.jpg"
                                />
                                <p className="text-xs text-gray-500 mt-1">
                                    Recomendado: 1200x400px
                                </p>
                            </div>

                            {/* Preview */}
                            {form.watch('imageUrl') && (
                                <div className="rounded-lg overflow-hidden bg-gray-100 h-32">
                                    <img
                                        src={form.watch('imageUrl')}
                                        alt="Preview"
                                        className="w-full h-full object-cover"
                                        onError={(e) => {
                                            e.currentTarget.style.display = 'none';
                                        }}
                                    />
                                </div>
                            )}

                            <div>
                                <label className="label">Tipo de Link</label>
                                <select {...form.register('linkType')} className="input">
                                    <option value="none">Sem link</option>
                                    <option value="external">Link externo</option>
                                    <option value="product">Produto</option>
                                    <option value="category">Categoria</option>
                                </select>
                            </div>

                            {form.watch('linkType') === 'external' && (
                                <div>
                                    <label className="label">URL do Link</label>
                                    <input
                                        {...form.register('linkUrl')}
                                        className="input"
                                        placeholder="https://exemplo.com/promo"
                                    />
                                </div>
                            )}

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="label">Início (opcional)</label>
                                    <input
                                        type="datetime-local"
                                        {...form.register('startDate')}
                                        className="input"
                                    />
                                </div>
                                <div>
                                    <label className="label">Fim (opcional)</label>
                                    <input
                                        type="datetime-local"
                                        {...form.register('endDate')}
                                        className="input"
                                    />
                                </div>
                            </div>

                            <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    {...form.register('isActive')}
                                    className="w-4 h-4 rounded border-gray-300 text-primary-500"
                                />
                                <span className="text-sm text-gray-700">Banner ativo</span>
                            </label>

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
