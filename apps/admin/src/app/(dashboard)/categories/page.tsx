'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useAuthStore } from '@/stores/auth-store';
import api from '@/lib/api';
import { cn } from '@/lib/utils';
import {
    Plus,
    Edit,
    Trash2,
    GripVertical,
    FolderOpen,
    X,
    Loader2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const categorySchema = z.object({
    name: z.string().min(2, 'Nome é obrigatório'),
    description: z.string().optional(),
    icon: z.string().optional(),
});

type CategoryForm = z.infer<typeof categorySchema>;

export default function CategoriesPage() {
    const { currentStoreId } = useAuthStore();
    const queryClient = useQueryClient();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingCategory, setEditingCategory] = useState<any>(null);

    const form = useForm<CategoryForm>({
        resolver: zodResolver(categorySchema),
    });

    // Fetch categories
    const { data: categories = [], isLoading } = useQuery({
        queryKey: ['categories', currentStoreId],
        queryFn: async () => {
            if (!currentStoreId) return [];
            const { data } = await api.get(`/stores/${currentStoreId}/categories`);
            return data;
        },
        enabled: !!currentStoreId,
    });

    // Save mutation
    const saveMutation = useMutation({
        mutationFn: async (data: CategoryForm) => {
            if (editingCategory) {
                return api.put(`/stores/${currentStoreId}/categories/${editingCategory.id}`, data);
            }
            return api.post(`/stores/${currentStoreId}/categories`, data);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['categories'] });
            toast.success(editingCategory ? 'Categoria atualizada!' : 'Categoria criada!');
            closeModal();
        },
        onError: () => {
            toast.error('Erro ao salvar categoria');
        },
    });

    // Delete mutation
    const deleteMutation = useMutation({
        mutationFn: async (id: string) => {
            return api.delete(`/stores/${currentStoreId}/categories/${id}`);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['categories'] });
            toast.success('Categoria removida!');
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || 'Erro ao remover categoria');
        },
    });

    const openModal = (category?: any) => {
        if (category) {
            setEditingCategory(category);
            form.reset({
                name: category.name,
                description: category.description || '',
                icon: category.icon || '',
            });
        } else {
            setEditingCategory(null);
            form.reset({ name: '', description: '', icon: '' });
        }
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingCategory(null);
        form.reset();
    };

    const onSubmit = (data: CategoryForm) => {
        saveMutation.mutate(data);
    };

    const ICONS = ['🍕', '🍔', '🍟', '🌭', '🍿', '🥤', '🍦', '🧁', '🍩', '🥗', '🍱', '🍣', '🍜', '🍝', '🌮', '🌯'];

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Categorias</h1>
                    <p className="text-gray-500">Organize seus produtos em categorias</p>
                </div>
                <button onClick={() => openModal()} className="btn-primary btn-md">
                    <Plus size={18} />
                    Nova Categoria
                </button>
            </div>

            {/* Categories List */}
            {isLoading ? (
                <div className="space-y-3">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="card animate-pulse flex items-center gap-4">
                            <div className="w-12 h-12 bg-gray-200 rounded-lg" />
                            <div className="flex-1">
                                <div className="h-4 bg-gray-200 rounded w-1/4 mb-2" />
                                <div className="h-3 bg-gray-200 rounded w-1/3" />
                            </div>
                        </div>
                    ))}
                </div>
            ) : categories.length > 0 ? (
                <div className="space-y-3">
                    {categories.map((category: any, index: number) => (
                        <div
                            key={category.id}
                            className="card flex items-center gap-4 group hover:shadow-soft transition-all"
                        >
                            {/* Drag Handle */}
                            <button className="cursor-grab text-gray-400 hover:text-gray-600 opacity-0 group-hover:opacity-100 transition-opacity">
                                <GripVertical size={20} />
                            </button>

                            {/* Icon */}
                            <div className="w-12 h-12 rounded-lg bg-primary-100 flex items-center justify-center text-2xl">
                                {category.icon || '📁'}
                            </div>

                            {/* Info */}
                            <div className="flex-1">
                                <h3 className="font-semibold text-gray-900">{category.name}</h3>
                                <p className="text-sm text-gray-500">
                                    {category._count?.products || 0} produtos
                                </p>
                            </div>

                            {/* Actions */}
                            <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button
                                    onClick={() => openModal(category)}
                                    className="p-2 rounded-lg hover:bg-gray-100"
                                >
                                    <Edit size={18} className="text-gray-600" />
                                </button>
                                <button
                                    onClick={() => {
                                        if (confirm('Remover esta categoria?')) {
                                            deleteMutation.mutate(category.id);
                                        }
                                    }}
                                    className="p-2 rounded-lg hover:bg-red-50"
                                >
                                    <Trash2 size={18} className="text-error-500" />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="card text-center py-16">
                    <FolderOpen className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Nenhuma categoria</h3>
                    <p className="text-gray-500 mb-6">Comece criando sua primeira categoria</p>
                    <button onClick={() => openModal()} className="btn-primary btn-md">
                        <Plus size={18} />
                        Criar Categoria
                    </button>
                </div>
            )}

            {/* Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/50" onClick={closeModal} />
                    <div className="relative bg-white rounded-2xl w-full max-w-md">
                        <div className="border-b border-gray-100 p-6 flex items-center justify-between">
                            <h2 className="text-xl font-bold text-gray-900">
                                {editingCategory ? 'Editar Categoria' : 'Nova Categoria'}
                            </h2>
                            <button onClick={closeModal} className="p-2 hover:bg-gray-100 rounded-lg">
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={form.handleSubmit(onSubmit)} className="p-6 space-y-5">
                            <div>
                                <label className="label">Nome *</label>
                                <input
                                    {...form.register('name')}
                                    className={cn('input', form.formState.errors.name && 'input-error')}
                                    placeholder="Ex: Pizzas"
                                />
                                {form.formState.errors.name && (
                                    <p className="text-error-500 text-sm mt-1">
                                        {form.formState.errors.name.message}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="label">Descrição</label>
                                <textarea
                                    {...form.register('description')}
                                    className="input min-h-[80px]"
                                    placeholder="Descrição da categoria..."
                                />
                            </div>

                            <div>
                                <label className="label">Ícone</label>
                                <div className="flex flex-wrap gap-2">
                                    {ICONS.map((icon) => (
                                        <button
                                            key={icon}
                                            type="button"
                                            onClick={() => form.setValue('icon', icon)}
                                            className={cn(
                                                'w-10 h-10 rounded-lg text-xl flex items-center justify-center transition-all',
                                                form.watch('icon') === icon
                                                    ? 'bg-primary-100 ring-2 ring-primary-500'
                                                    : 'bg-gray-100 hover:bg-gray-200'
                                            )}
                                        >
                                            {icon}
                                        </button>
                                    ))}
                                </div>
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
                                    {saveMutation.isPending ? (
                                        <Loader2 className="animate-spin" size={18} />
                                    ) : (
                                        'Salvar'
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
