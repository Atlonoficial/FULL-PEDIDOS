'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useAuthStore } from '@/stores/auth-store';
import api from '@/lib/api';
import { formatCurrency } from '@/lib/utils';
import { cn } from '@/lib/utils';
import {
    Plus,
    Search,
    Edit,
    Trash2,
    MoreVertical,
    Package,
    X,
    Image as ImageIcon,
    Loader2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const productSchema = z.object({
    name: z.string().min(2, 'Nome é obrigatório'),
    description: z.string().optional(),
    price: z.number().min(0.01, 'Preço é obrigatório'),
    promoPrice: z.number().optional(),
    categoryId: z.string().min(1, 'Categoria é obrigatória'),
    isActive: z.boolean().default(true),
    isFeatured: z.boolean().default(false),
});

type ProductForm = z.infer<typeof productSchema>;

export default function ProductsPage() {
    const { currentStoreId } = useAuthStore();
    const queryClient = useQueryClient();
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState<any>(null);

    const form = useForm<ProductForm>({
        resolver: zodResolver(productSchema),
        defaultValues: {
            isActive: true,
            isFeatured: false,
        },
    });

    // Fetch products
    const { data: products = [], isLoading } = useQuery({
        queryKey: ['products', currentStoreId],
        queryFn: async () => {
            if (!currentStoreId) return [];
            const { data } = await api.get(`/stores/${currentStoreId}/products`);
            return data;
        },
        enabled: !!currentStoreId,
    });

    // Fetch categories for dropdown
    const { data: categories = [] } = useQuery({
        queryKey: ['categories', currentStoreId],
        queryFn: async () => {
            if (!currentStoreId) return [];
            const { data } = await api.get(`/stores/${currentStoreId}/categories`);
            return data;
        },
        enabled: !!currentStoreId,
    });

    // Create/Update mutation
    const saveMutation = useMutation({
        mutationFn: async (data: ProductForm) => {
            if (editingProduct) {
                return api.put(`/stores/${currentStoreId}/products/${editingProduct.id}`, data);
            }
            return api.post(`/stores/${currentStoreId}/products`, data);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['products'] });
            toast.success(editingProduct ? 'Produto atualizado!' : 'Produto criado!');
            closeModal();
        },
        onError: () => {
            toast.error('Erro ao salvar produto');
        },
    });

    // Delete mutation
    const deleteMutation = useMutation({
        mutationFn: async (id: string) => {
            return api.delete(`/stores/${currentStoreId}/products/${id}`);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['products'] });
            toast.success('Produto removido!');
        },
        onError: () => {
            toast.error('Erro ao remover produto');
        },
    });

    // Toggle status mutation
    const toggleStatusMutation = useMutation({
        mutationFn: async (id: string) => {
            return api.patch(`/stores/${currentStoreId}/products/${id}/toggle-status`);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['products'] });
        },
    });

    const openModal = (product?: any) => {
        if (product) {
            setEditingProduct(product);
            form.reset({
                name: product.name,
                description: product.description || '',
                price: product.price,
                promoPrice: product.promoPrice || undefined,
                categoryId: product.categoryId,
                isActive: product.isActive,
                isFeatured: product.isFeatured,
            });
        } else {
            setEditingProduct(null);
            form.reset({
                name: '',
                description: '',
                price: 0,
                promoPrice: undefined,
                categoryId: '',
                isActive: true,
                isFeatured: false,
            });
        }
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingProduct(null);
        form.reset();
    };

    const onSubmit = (data: ProductForm) => {
        saveMutation.mutate(data);
    };

    const filteredProducts = products.filter((p: any) =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Produtos</h1>
                    <p className="text-gray-500">Gerencie o cardápio do seu estabelecimento</p>
                </div>
                <button onClick={() => openModal()} className="btn-primary btn-md">
                    <Plus size={18} />
                    Novo Produto
                </button>
            </div>

            {/* Search */}
            <div className="flex items-center gap-2 bg-white rounded-lg px-4 py-2 border border-gray-200 max-w-md">
                <Search size={18} className="text-gray-400" />
                <input
                    type="text"
                    placeholder="Buscar produtos..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="bg-transparent border-none outline-none flex-1 text-sm"
                />
            </div>

            {/* Products Grid */}
            {isLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {[1, 2, 3, 4].map((i) => (
                        <div key={i} className="card animate-pulse">
                            <div className="h-40 bg-gray-200 rounded-lg mb-4" />
                            <div className="h-4 bg-gray-200 rounded w-3/4 mb-2" />
                            <div className="h-4 bg-gray-200 rounded w-1/2" />
                        </div>
                    ))}
                </div>
            ) : filteredProducts.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {filteredProducts.map((product: any) => (
                        <div
                            key={product.id}
                            className={cn('card-hover relative group', !product.isActive && 'opacity-60')}
                        >
                            {/* Image */}
                            <div className="h-40 bg-gray-100 rounded-lg mb-4 flex items-center justify-center overflow-hidden">
                                {product.image ? (
                                    <img
                                        src={product.image}
                                        alt={product.name}
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <ImageIcon size={48} className="text-gray-300" />
                                )}
                            </div>

                            {/* Badges */}
                            <div className="absolute top-3 left-3 flex gap-2">
                                {product.isFeatured && (
                                    <span className="badge bg-accent-100 text-accent-700">⭐ Destaque</span>
                                )}
                                {!product.isActive && (
                                    <span className="badge bg-gray-100 text-gray-600">Inativo</span>
                                )}
                            </div>

                            {/* Actions */}
                            <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                                <button
                                    onClick={() => openModal(product)}
                                    className="p-2 bg-white rounded-lg shadow-md hover:bg-gray-50"
                                >
                                    <Edit size={16} className="text-gray-600" />
                                </button>
                                <button
                                    onClick={() => {
                                        if (confirm('Remover este produto?')) {
                                            deleteMutation.mutate(product.id);
                                        }
                                    }}
                                    className="p-2 bg-white rounded-lg shadow-md hover:bg-red-50"
                                >
                                    <Trash2 size={16} className="text-error-500" />
                                </button>
                            </div>

                            {/* Info */}
                            <div>
                                <p className="text-xs text-gray-500 mb-1">{product.category?.name}</p>
                                <h3 className="font-semibold text-gray-900 mb-2 line-clamp-1">
                                    {product.name}
                                </h3>
                                <div className="flex items-center gap-2">
                                    {product.promoPrice ? (
                                        <>
                                            <span className="text-lg font-bold text-primary-500">
                                                {formatCurrency(product.promoPrice)}
                                            </span>
                                            <span className="text-sm text-gray-400 line-through">
                                                {formatCurrency(product.price)}
                                            </span>
                                        </>
                                    ) : (
                                        <span className="text-lg font-bold text-gray-900">
                                            {formatCurrency(product.price)}
                                        </span>
                                    )}
                                </div>
                            </div>

                            {/* Toggle */}
                            <button
                                onClick={() => toggleStatusMutation.mutate(product.id)}
                                className={cn(
                                    'mt-4 w-full py-2 rounded-lg text-sm font-medium transition-colors',
                                    product.isActive
                                        ? 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                        : 'bg-primary-100 text-primary-600 hover:bg-primary-200'
                                )}
                            >
                                {product.isActive ? 'Desativar' : 'Ativar'}
                            </button>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="card text-center py-16">
                    <Package className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Nenhum produto</h3>
                    <p className="text-gray-500 mb-6">Comece adicionando seu primeiro produto</p>
                    <button onClick={() => openModal()} className="btn-primary btn-md">
                        <Plus size={18} />
                        Adicionar Produto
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
                                {editingProduct ? 'Editar Produto' : 'Novo Produto'}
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
                                    placeholder="Ex: Pizza Margherita"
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
                                    className="input min-h-[100px]"
                                    placeholder="Descrição do produto..."
                                />
                            </div>

                            <div>
                                <label className="label">Categoria *</label>
                                <select
                                    {...form.register('categoryId')}
                                    className={cn('input', form.formState.errors.categoryId && 'input-error')}
                                >
                                    <option value="">Selecione...</option>
                                    {categories.map((cat: any) => (
                                        <option key={cat.id} value={cat.id}>
                                            {cat.name}
                                        </option>
                                    ))}
                                </select>
                                {form.formState.errors.categoryId && (
                                    <p className="text-error-500 text-sm mt-1">
                                        {form.formState.errors.categoryId.message}
                                    </p>
                                )}
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="label">Preço *</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        {...form.register('price', { valueAsNumber: true })}
                                        className={cn('input', form.formState.errors.price && 'input-error')}
                                        placeholder="0.00"
                                    />
                                </div>
                                <div>
                                    <label className="label">Preço Promocional</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        {...form.register('promoPrice', { valueAsNumber: true })}
                                        className="input"
                                        placeholder="0.00"
                                    />
                                </div>
                            </div>

                            <div className="flex gap-6">
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        {...form.register('isActive')}
                                        className="w-4 h-4 rounded border-gray-300 text-primary-500 focus:ring-primary-500"
                                    />
                                    <span className="text-sm text-gray-700">Ativo</span>
                                </label>
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        {...form.register('isFeatured')}
                                        className="w-4 h-4 rounded border-gray-300 text-primary-500 focus:ring-primary-500"
                                    />
                                    <span className="text-sm text-gray-700">Destaque</span>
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
