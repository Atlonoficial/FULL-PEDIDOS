'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useAuthStore } from '@/stores/auth-store';
import api from '@/lib/api';
import { cn } from '@/lib/utils';
import {
    Store,
    MapPin,
    Clock,
    Palette,
    Plus,
    Settings as SettingsIcon,
    Loader2,
    Save,
    ExternalLink,
    Layout,
    Type,
    Image as ImageIcon,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

// =============================================
// APPEARANCE TAB COMPONENT
// =============================================

const THEMES = [
    { value: 'modern', label: 'Moderno', desc: 'Design clean com cantos arredondados' },
    { value: 'classic', label: 'Clássico', desc: 'Layout tradicional em lista' },
    { value: 'minimal', label: 'Minimalista', desc: 'Leve e compacto' },
    { value: 'dark', label: 'Escuro', desc: 'Tema dark mode' },
];

const LAYOUTS = [
    { value: 'grid', label: 'Grid', desc: '2 colunas' },
    { value: 'list', label: 'Lista', desc: '1 coluna' },
    { value: 'compact', label: 'Compacto', desc: 'Miniaturas' },
];

function AppearanceTab({ storeData, currentStoreId }: { storeData: any; currentStoreId: string | null }) {
    const queryClient = useQueryClient();
    const [settings, setSettings] = useState(() => storeData?.settings || {
        primaryColor: '#FF6B35',
        secondaryColor: '#004E89',
        accentColor: '#F7931E',
        theme: 'modern',
        layout: 'grid',
        fontFamily: 'Inter',
        showBanners: true,
        showCategories: true,
        showSearch: true,
    });

    const updateSettingsMutation = useMutation({
        mutationFn: async (newSettings: any) => {
            return api.patch(`/stores/${currentStoreId}/settings`, newSettings);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['store-details'] });
            toast.success('Aparência atualizada!');
        },
        onError: () => {
            toast.error('Erro ao salvar');
        },
    });

    const handleSave = () => {
        updateSettingsMutation.mutate(settings);
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h3 className="font-semibold text-gray-900">Personalização do Cardápio (PWA)</h3>
                <a
                    href={`http://localhost:3002/${storeData?.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-ghost btn-sm text-primary-500"
                >
                    <ExternalLink size={16} />
                    Ver Cardápio
                </a>
            </div>

            {/* Colors */}
            <div className="space-y-4">
                <h4 className="font-medium text-gray-700 flex items-center gap-2">
                    <Palette size={18} />
                    Cores
                </h4>
                <div className="grid grid-cols-3 gap-4">
                    <div>
                        <label className="label">Cor Primária</label>
                        <div className="flex items-center gap-2">
                            <input
                                type="color"
                                value={settings.primaryColor}
                                onChange={(e) => setSettings({ ...settings, primaryColor: e.target.value })}
                                className="w-10 h-10 rounded-lg border-2 border-gray-200 cursor-pointer"
                            />
                            <input
                                type="text"
                                value={settings.primaryColor}
                                onChange={(e) => setSettings({ ...settings, primaryColor: e.target.value })}
                                className="input flex-1"
                            />
                        </div>
                    </div>
                    <div>
                        <label className="label">Cor Secundária</label>
                        <div className="flex items-center gap-2">
                            <input
                                type="color"
                                value={settings.secondaryColor}
                                onChange={(e) => setSettings({ ...settings, secondaryColor: e.target.value })}
                                className="w-10 h-10 rounded-lg border-2 border-gray-200 cursor-pointer"
                            />
                            <input
                                type="text"
                                value={settings.secondaryColor}
                                onChange={(e) => setSettings({ ...settings, secondaryColor: e.target.value })}
                                className="input flex-1"
                            />
                        </div>
                    </div>
                    <div>
                        <label className="label">Cor de Destaque</label>
                        <div className="flex items-center gap-2">
                            <input
                                type="color"
                                value={settings.accentColor}
                                onChange={(e) => setSettings({ ...settings, accentColor: e.target.value })}
                                className="w-10 h-10 rounded-lg border-2 border-gray-200 cursor-pointer"
                            />
                            <input
                                type="text"
                                value={settings.accentColor}
                                onChange={(e) => setSettings({ ...settings, accentColor: e.target.value })}
                                className="input flex-1"
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Theme */}
            <div className="space-y-4">
                <h4 className="font-medium text-gray-700 flex items-center gap-2">
                    <Layout size={18} />
                    Tema
                </h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {THEMES.map((theme) => (
                        <button
                            key={theme.value}
                            onClick={() => setSettings({ ...settings, theme: theme.value })}
                            className={cn(
                                'p-4 rounded-xl border-2 text-left transition-all',
                                settings.theme === theme.value
                                    ? 'border-primary-500 bg-primary-50'
                                    : 'border-gray-200 hover:border-gray-300'
                            )}
                        >
                            <p className="font-medium text-gray-900">{theme.label}</p>
                            <p className="text-xs text-gray-500">{theme.desc}</p>
                        </button>
                    ))}
                </div>
            </div>

            {/* Layout */}
            <div className="space-y-4">
                <h4 className="font-medium text-gray-700 flex items-center gap-2">
                    <ImageIcon size={18} />
                    Layout do Catálogo
                </h4>
                <div className="grid grid-cols-3 gap-3">
                    {LAYOUTS.map((layout) => (
                        <button
                            key={layout.value}
                            onClick={() => setSettings({ ...settings, layout: layout.value })}
                            className={cn(
                                'p-4 rounded-xl border-2 text-left transition-all',
                                settings.layout === layout.value
                                    ? 'border-primary-500 bg-primary-50'
                                    : 'border-gray-200 hover:border-gray-300'
                            )}
                        >
                            <p className="font-medium text-gray-900">{layout.label}</p>
                            <p className="text-xs text-gray-500">{layout.desc}</p>
                        </button>
                    ))}
                </div>
            </div>

            {/* Toggles */}
            <div className="space-y-4">
                <h4 className="font-medium text-gray-700">Exibição</h4>
                <div className="space-y-3">
                    <label className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <span className="text-gray-700">Mostrar banners</span>
                        <input
                            type="checkbox"
                            checked={settings.showBanners}
                            onChange={(e) => setSettings({ ...settings, showBanners: e.target.checked })}
                            className="w-5 h-5 rounded border-gray-300 text-primary-500"
                        />
                    </label>
                    <label className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <span className="text-gray-700">Mostrar categorias</span>
                        <input
                            type="checkbox"
                            checked={settings.showCategories}
                            onChange={(e) => setSettings({ ...settings, showCategories: e.target.checked })}
                            className="w-5 h-5 rounded border-gray-300 text-primary-500"
                        />
                    </label>
                    <label className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <span className="text-gray-700">Mostrar busca</span>
                        <input
                            type="checkbox"
                            checked={settings.showSearch}
                            onChange={(e) => setSettings({ ...settings, showSearch: e.target.checked })}
                            className="w-5 h-5 rounded border-gray-300 text-primary-500"
                        />
                    </label>
                </div>
            </div>

            {/* Preview */}
            <div className="p-4 bg-gradient-to-br from-gray-100 to-gray-200 rounded-xl">
                <p className="text-sm text-gray-500 mb-2">Preview das cores:</p>
                <div className="flex gap-2">
                    <div
                        className="flex-1 h-12 rounded-lg flex items-center justify-center text-white font-medium"
                        style={{ backgroundColor: settings.primaryColor }}
                    >
                        Primária
                    </div>
                    <div
                        className="flex-1 h-12 rounded-lg flex items-center justify-center text-white font-medium"
                        style={{ backgroundColor: settings.secondaryColor }}
                    >
                        Secundária
                    </div>
                    <div
                        className="flex-1 h-12 rounded-lg flex items-center justify-center text-white font-medium"
                        style={{ backgroundColor: settings.accentColor }}
                    >
                        Destaque
                    </div>
                </div>
            </div>

            {/* Save Button */}
            <button
                onClick={handleSave}
                disabled={updateSettingsMutation.isPending}
                className="btn-primary btn-lg w-full"
            >
                {updateSettingsMutation.isPending ? (
                    <Loader2 className="animate-spin" size={18} />
                ) : (
                    <Save size={18} />
                )}
                Salvar Aparência
            </button>
        </div>
    );
}


const storeSchema = z.object({
    name: z.string().min(2, 'Nome é obrigatório'),
    slug: z.string().min(2, 'Slug é obrigatório').regex(/^[a-z0-9-]+$/, 'Apenas letras, números e hífen'),
    description: z.string().optional(),
    phone: z.string().min(10, 'Telefone é obrigatório'),
    whatsapp: z.string().optional(),
    email: z.string().email('Email inválido').optional().or(z.literal('')),
    address: z.string().min(5, 'Endereço é obrigatório'),
    addressNumber: z.string().optional(),
    neighborhood: z.string().min(2, 'Bairro é obrigatório'),
    city: z.string().min(2, 'Cidade é obrigatória'),
    state: z.string().length(2, 'Estado deve ter 2 letras'),
    zipCode: z.string().min(8, 'CEP é obrigatório'),
    minOrderValue: z.number().min(0).default(0),
    deliveryFee: z.number().min(0).default(0),
    deliveryRadius: z.number().min(1).default(5),
    avgPrepTime: z.number().min(1).default(30),
});

type StoreForm = z.infer<typeof storeSchema>;

const TABS = [
    { id: 'general', label: 'Geral', icon: Store },
    { id: 'address', label: 'Endereço', icon: MapPin },
    { id: 'delivery', label: 'Entrega', icon: Clock },
    { id: 'appearance', label: 'Aparência', icon: Palette },
];

export default function SettingsPage() {
    const { currentStoreId, stores, refreshUser } = useAuthStore();
    const queryClient = useQueryClient();
    const [activeTab, setActiveTab] = useState('general');
    const [isCreating, setIsCreating] = useState(false);

    const currentStore = stores.find((s) => s.id === currentStoreId);

    // Fetch store details
    const { data: storeData, isLoading } = useQuery({
        queryKey: ['store-details', currentStoreId],
        queryFn: async () => {
            if (!currentStoreId) return null;
            const { data } = await api.get(`/stores/${currentStoreId}`);
            return data;
        },
        enabled: !!currentStoreId,
    });

    const form = useForm<StoreForm>({
        resolver: zodResolver(storeSchema),
    });

    // Populate form when data loads
    useState(() => {
        if (storeData) {
            form.reset({
                name: storeData.name,
                slug: storeData.slug,
                description: storeData.description || '',
                phone: storeData.phone,
                whatsapp: storeData.whatsapp || '',
                email: storeData.email || '',
                address: storeData.address,
                addressNumber: storeData.addressNumber || '',
                neighborhood: storeData.neighborhood,
                city: storeData.city,
                state: storeData.state,
                zipCode: storeData.zipCode,
                minOrderValue: storeData.minOrderValue || 0,
                deliveryFee: storeData.deliveryFee || 0,
                deliveryRadius: storeData.deliveryRadius || 5,
                avgPrepTime: storeData.avgPrepTime || 30,
            });
        }
    });

    // Update store mutation
    const updateMutation = useMutation({
        mutationFn: async (data: StoreForm) => {
            if (isCreating) {
                return api.post('/stores', data);
            }
            return api.put(`/stores/${currentStoreId}`, data);
        },
        onSuccess: async () => {
            queryClient.invalidateQueries({ queryKey: ['store-details'] });
            await refreshUser();
            toast.success(isCreating ? 'Estabelecimento criado!' : 'Configurações salvas!');
            setIsCreating(false);
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || 'Erro ao salvar');
        },
    });

    // Toggle status mutation
    const toggleStatusMutation = useMutation({
        mutationFn: async () => {
            return api.patch(`/stores/${currentStoreId}/toggle-status`);
        },
        onSuccess: async () => {
            queryClient.invalidateQueries({ queryKey: ['store-details'] });
            await refreshUser();
            toast.success('Status atualizado!');
        },
    });

    const onSubmit = (data: StoreForm) => {
        updateMutation.mutate(data);
    };

    // Show create form if no store
    if (!currentStoreId || isCreating) {
        return (
            <div className="max-w-2xl mx-auto">
                <div className="card">
                    <div className="flex items-center gap-4 mb-6">
                        <div className="w-12 h-12 rounded-xl bg-primary-100 text-primary-600 flex items-center justify-center">
                            <Store size={24} />
                        </div>
                        <div>
                            <h1 className="text-xl font-bold text-gray-900">Criar Estabelecimento</h1>
                            <p className="text-gray-500">Configure seu primeiro estabelecimento</p>
                        </div>
                    </div>

                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                        {/* Basic Info */}
                        <div className="space-y-4">
                            <h3 className="font-semibold text-gray-900">Informações Básicas</h3>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="label">Nome *</label>
                                    <input {...form.register('name')} className="input" placeholder="Pizzaria do Zé" />
                                </div>
                                <div>
                                    <label className="label">Slug *</label>
                                    <input {...form.register('slug')} className="input" placeholder="pizzaria-do-ze" />
                                    <p className="text-xs text-gray-500 mt-1">URL: meupedido.com/pizzaria-do-ze</p>
                                </div>
                            </div>
                            <div>
                                <label className="label">Descrição</label>
                                <textarea {...form.register('description')} className="input min-h-[80px]" />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="label">Telefone *</label>
                                    <input {...form.register('phone')} className="input" placeholder="(11) 99999-9999" />
                                </div>
                                <div>
                                    <label className="label">WhatsApp</label>
                                    <input {...form.register('whatsapp')} className="input" placeholder="(11) 99999-9999" />
                                </div>
                            </div>
                        </div>

                        {/* Address */}
                        <div className="space-y-4 pt-4 border-t border-gray-100">
                            <h3 className="font-semibold text-gray-900">Endereço</h3>
                            <div className="grid grid-cols-3 gap-4">
                                <div className="col-span-2">
                                    <label className="label">Rua *</label>
                                    <input {...form.register('address')} className="input" placeholder="Av. Brasil" />
                                </div>
                                <div>
                                    <label className="label">Número</label>
                                    <input {...form.register('addressNumber')} className="input" placeholder="1234" />
                                </div>
                            </div>
                            <div className="grid grid-cols-3 gap-4">
                                <div>
                                    <label className="label">Bairro *</label>
                                    <input {...form.register('neighborhood')} className="input" />
                                </div>
                                <div>
                                    <label className="label">Cidade *</label>
                                    <input {...form.register('city')} className="input" />
                                </div>
                                <div>
                                    <label className="label">Estado *</label>
                                    <input {...form.register('state')} className="input" placeholder="SP" maxLength={2} />
                                </div>
                            </div>
                            <div className="w-1/3">
                                <label className="label">CEP *</label>
                                <input {...form.register('zipCode')} className="input" placeholder="00000-000" />
                            </div>
                        </div>

                        {/* Delivery */}
                        <div className="space-y-4 pt-4 border-t border-gray-100">
                            <h3 className="font-semibold text-gray-900">Configurações de Entrega</h3>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="label">Pedido Mínimo (R$)</label>
                                    <input type="number" step="0.01" {...form.register('minOrderValue', { valueAsNumber: true })} className="input" />
                                </div>
                                <div>
                                    <label className="label">Taxa de Entrega (R$)</label>
                                    <input type="number" step="0.01" {...form.register('deliveryFee', { valueAsNumber: true })} className="input" />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="label">Raio de Entrega (km)</label>
                                    <input type="number" {...form.register('deliveryRadius', { valueAsNumber: true })} className="input" />
                                </div>
                                <div>
                                    <label className="label">Tempo Médio (min)</label>
                                    <input type="number" {...form.register('avgPrepTime', { valueAsNumber: true })} className="input" />
                                </div>
                            </div>
                        </div>

                        <div className="flex gap-3 pt-4">
                            {isCreating && currentStoreId && (
                                <button type="button" onClick={() => setIsCreating(false)} className="btn-outline btn-lg">
                                    Cancelar
                                </button>
                            )}
                            <button type="submit" disabled={updateMutation.isPending} className="btn-primary btn-lg flex-1">
                                {updateMutation.isPending ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}
                                Salvar
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        );
    }

    if (isLoading) {
        return (
            <div className="animate-pulse space-y-6">
                <div className="h-8 bg-gray-200 rounded w-1/4" />
                <div className="card">
                    <div className="h-64 bg-gray-100 rounded" />
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Configurações</h1>
                    <p className="text-gray-500">Gerencie as configurações do seu estabelecimento</p>
                </div>
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => toggleStatusMutation.mutate()}
                        disabled={toggleStatusMutation.isPending}
                        className={cn(
                            'btn btn-lg',
                            storeData?.isOpen
                                ? 'bg-success-500 text-white hover:bg-success-600'
                                : 'bg-error-500 text-white hover:bg-error-600'
                        )}
                    >
                        {storeData?.isOpen ? '🟢 Aberto' : '🔴 Fechado'}
                    </button>
                    <button onClick={() => setIsCreating(true)} className="btn-outline btn-md">
                        <Plus size={18} />
                        Nova Loja
                    </button>
                </div>
            </div>

            {/* Store Preview */}
            <div className="card flex items-center gap-6">
                <div className="w-20 h-20 rounded-xl bg-primary-100 text-primary-600 flex items-center justify-center text-3xl">
                    🍕
                </div>
                <div className="flex-1">
                    <h2 className="text-xl font-bold text-gray-900">{storeData?.name}</h2>
                    <p className="text-gray-500">{storeData?.address}, {storeData?.addressNumber} - {storeData?.city}</p>
                    <p className="text-sm text-primary-500 mt-1">meupedido.com/{storeData?.slug}</p>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 overflow-x-auto pb-2">
                {TABS.map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={cn(
                            'flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm whitespace-nowrap transition-colors',
                            activeTab === tab.id
                                ? 'bg-primary-500 text-white'
                                : 'bg-white text-gray-600 hover:bg-gray-100'
                        )}
                    >
                        <tab.icon size={18} />
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Content */}
            <div className="card">
                {activeTab === 'general' && (
                    <div className="space-y-4">
                        <h3 className="font-semibold text-gray-900">Informações Gerais</h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="label">Nome</label>
                                <p className="text-gray-900">{storeData?.name}</p>
                            </div>
                            <div>
                                <label className="label">Slug</label>
                                <p className="text-primary-500">{storeData?.slug}</p>
                            </div>
                            <div>
                                <label className="label">Telefone</label>
                                <p className="text-gray-900">{storeData?.phone}</p>
                            </div>
                            <div>
                                <label className="label">WhatsApp</label>
                                <p className="text-gray-900">{storeData?.whatsapp || '-'}</p>
                            </div>
                        </div>
                        <p className="text-gray-500 mt-4">{storeData?.description || 'Sem descrição'}</p>
                    </div>
                )}

                {activeTab === 'address' && (
                    <div className="space-y-4">
                        <h3 className="font-semibold text-gray-900">Endereço</h3>
                        <div className="bg-gray-50 p-4 rounded-lg flex items-start gap-3">
                            <MapPin className="text-gray-400 mt-0.5" size={20} />
                            <div>
                                <p className="font-medium text-gray-900">
                                    {storeData?.address}, {storeData?.addressNumber}
                                </p>
                                <p className="text-gray-500">
                                    {storeData?.neighborhood} - {storeData?.city}/{storeData?.state}
                                </p>
                                <p className="text-gray-500">CEP: {storeData?.zipCode}</p>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'delivery' && (
                    <div className="space-y-4">
                        <h3 className="font-semibold text-gray-900">Configurações de Entrega</h3>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div className="bg-gray-50 p-4 rounded-lg text-center">
                                <p className="text-2xl font-bold text-gray-900">R$ {storeData?.minOrderValue || 0}</p>
                                <p className="text-sm text-gray-500">Pedido Mínimo</p>
                            </div>
                            <div className="bg-gray-50 p-4 rounded-lg text-center">
                                <p className="text-2xl font-bold text-gray-900">R$ {storeData?.deliveryFee || 0}</p>
                                <p className="text-sm text-gray-500">Taxa de Entrega</p>
                            </div>
                            <div className="bg-gray-50 p-4 rounded-lg text-center">
                                <p className="text-2xl font-bold text-gray-900">{storeData?.deliveryRadius || 5} km</p>
                                <p className="text-sm text-gray-500">Raio de Entrega</p>
                            </div>
                            <div className="bg-gray-50 p-4 rounded-lg text-center">
                                <p className="text-2xl font-bold text-gray-900">{storeData?.avgPrepTime || 30} min</p>
                                <p className="text-sm text-gray-500">Tempo Médio</p>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'appearance' && (
                    <AppearanceTab storeData={storeData} currentStoreId={currentStoreId} />
                )}
            </div>
        </div>
    );
}
