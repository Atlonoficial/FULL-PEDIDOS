'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useAuthStore } from '@/stores/auth-store';
import api from '@/lib/api';
import { cn } from '@/lib/utils';
import {
    Bell,
    Plus,
    Send,
    Clock,
    Users,
    Eye,
    MousePointer,
    AlertTriangle,
    Trash2,
    Calendar,
    CheckCircle,
    XCircle,
    Loader2,
    Image as ImageIcon,
    Link as LinkIcon,
    X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useForm } from 'react-hook-form';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface Campaign {
    id: string;
    title: string;
    body: string;
    icon?: string;
    image?: string;
    url?: string;
    targetType: string;
    scheduledAt?: string;
    sentAt?: string;
    status: string;
    totalSent: number;
    totalDelivered: number;
    totalClicked: number;
    totalFailed: number;
    createdAt: string;
}

interface Stats {
    total: number;
    withCustomer: number;
    anonymous: number;
}

const STATUS_BADGES: Record<string, { label: string; color: string; icon: any }> = {
    draft: { label: 'Rascunho', color: 'bg-gray-100 text-gray-600', icon: Clock },
    scheduled: { label: 'Agendado', color: 'bg-blue-100 text-blue-600', icon: Calendar },
    sending: { label: 'Enviando', color: 'bg-yellow-100 text-yellow-600', icon: Loader2 },
    sent: { label: 'Enviado', color: 'bg-green-100 text-green-600', icon: CheckCircle },
    failed: { label: 'Falhou', color: 'bg-red-100 text-red-600', icon: XCircle },
};

export default function NotificationsPage() {
    const { currentStoreId } = useAuthStore();
    const queryClient = useQueryClient();
    const [showModal, setShowModal] = useState(false);
    const [showQuickSend, setShowQuickSend] = useState(false);

    // Form for campaign
    const form = useForm({
        defaultValues: {
            title: '',
            body: '',
            icon: '',
            image: '',
            url: '',
            targetType: 'all',
            scheduledAt: '',
        },
    });

    // Fetch stats
    const { data: stats } = useQuery<Stats>({
        queryKey: ['notification-stats', currentStoreId],
        queryFn: async () => {
            const { data } = await api.get(`/stores/${currentStoreId}/notifications/stats`);
            return data;
        },
        enabled: !!currentStoreId,
    });

    // Fetch campaigns
    const { data: campaigns = [], isLoading } = useQuery<Campaign[]>({
        queryKey: ['campaigns', currentStoreId],
        queryFn: async () => {
            const { data } = await api.get(`/stores/${currentStoreId}/notifications/campaigns`);
            return data;
        },
        enabled: !!currentStoreId,
    });

    // Create campaign
    const createMutation = useMutation({
        mutationFn: async (data: any) => {
            return api.post(`/stores/${currentStoreId}/notifications/campaigns`, data);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['campaigns'] });
            toast.success('Campanha criada!');
            setShowModal(false);
            form.reset();
        },
        onError: () => toast.error('Erro ao criar campanha'),
    });

    // Send campaign
    const sendMutation = useMutation({
        mutationFn: async (id: string) => {
            return api.post(`/stores/${currentStoreId}/notifications/campaigns/${id}/send`);
        },
        onSuccess: (response) => {
            queryClient.invalidateQueries({ queryKey: ['campaigns'] });
            const { sent, failed } = response.data;
            toast.success(`Enviado! ${sent} sucesso, ${failed} falhas`);
        },
        onError: () => toast.error('Erro ao enviar'),
    });

    // Delete campaign
    const deleteMutation = useMutation({
        mutationFn: async (id: string) => {
            return api.delete(`/stores/${currentStoreId}/notifications/campaigns/${id}`);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['campaigns'] });
            toast.success('Campanha excluída');
        },
    });

    // Quick send
    const quickSendMutation = useMutation({
        mutationFn: async (data: { title: string; body: string }) => {
            return api.post(`/stores/${currentStoreId}/notifications/quick-send`, data);
        },
        onSuccess: (response) => {
            const { sent, failed } = response.data;
            toast.success(`Enviado! ${sent} sucesso, ${failed} falhas`);
            setShowQuickSend(false);
        },
        onError: () => toast.error('Erro ao enviar'),
    });

    const onSubmit = (data: any) => {
        createMutation.mutate(data);
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Notificações Push</h1>
                    <p className="text-gray-500">Envie campanhas de marketing para clientes do PWA</p>
                </div>
                <div className="flex gap-3">
                    <button
                        onClick={() => setShowQuickSend(true)}
                        className="btn-outline btn-md"
                    >
                        <Send size={18} />
                        Envio Rápido
                    </button>
                    <button
                        onClick={() => setShowModal(true)}
                        className="btn-primary btn-md"
                    >
                        <Plus size={18} />
                        Nova Campanha
                    </button>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="card flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-primary-100 text-primary-600 flex items-center justify-center">
                        <Users size={24} />
                    </div>
                    <div>
                        <p className="text-2xl font-bold text-gray-900">{stats?.total || 0}</p>
                        <p className="text-sm text-gray-500">Dispositivos Inscritos</p>
                    </div>
                </div>
                <div className="card flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-success-100 text-success-600 flex items-center justify-center">
                        <CheckCircle size={24} />
                    </div>
                    <div>
                        <p className="text-2xl font-bold text-gray-900">{stats?.withCustomer || 0}</p>
                        <p className="text-sm text-gray-500">Clientes Identificados</p>
                    </div>
                </div>
                <div className="card flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-warning-100 text-warning-600 flex items-center justify-center">
                        <Bell size={24} />
                    </div>
                    <div>
                        <p className="text-2xl font-bold text-gray-900">{stats?.anonymous || 0}</p>
                        <p className="text-sm text-gray-500">Visitantes Anônimos</p>
                    </div>
                </div>
            </div>

            {/* Info Box */}
            <div className="card bg-gradient-to-r from-primary-50 to-orange-50 border border-primary-200">
                <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-lg bg-primary-500 text-white flex items-center justify-center flex-shrink-0">
                        <Bell size={20} />
                    </div>
                    <div>
                        <h3 className="font-semibold text-gray-900">Como funciona?</h3>
                        <p className="text-sm text-gray-600 mt-1">
                            As notificações push aparecem no celular do cliente <strong>como notificações nativas</strong>,
                            mesmo quando o PWA não está aberto. Clientes que instalarem seu cardápio e aceitarem notificações
                            receberão suas campanhas automaticamente.
                        </p>
                    </div>
                </div>
            </div>

            {/* Campaigns List */}
            <div className="card">
                <h2 className="font-semibold text-gray-900 mb-4">Campanhas</h2>

                {isLoading ? (
                    <div className="flex justify-center py-12">
                        <Loader2 className="animate-spin text-primary-500" size={32} />
                    </div>
                ) : campaigns.length === 0 ? (
                    <div className="text-center py-12">
                        <div className="w-16 h-16 rounded-full bg-gray-100 mx-auto mb-4 flex items-center justify-center">
                            <Bell size={32} className="text-gray-400" />
                        </div>
                        <p className="text-gray-500">Nenhuma campanha criada</p>
                        <button
                            onClick={() => setShowModal(true)}
                            className="btn-primary btn-sm mt-4"
                        >
                            <Plus size={16} />
                            Criar Primeira Campanha
                        </button>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {campaigns.map((campaign) => {
                            const statusInfo = STATUS_BADGES[campaign.status] || STATUS_BADGES.draft;
                            const StatusIcon = statusInfo.icon;

                            return (
                                <div
                                    key={campaign.id}
                                    className="border border-gray-100 rounded-xl p-4 hover:border-gray-200 transition-colors"
                                >
                                    <div className="flex items-start justify-between">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-3 mb-2">
                                                <h3 className="font-semibold text-gray-900">{campaign.title}</h3>
                                                <span className={cn(
                                                    'px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1',
                                                    statusInfo.color
                                                )}>
                                                    <StatusIcon size={12} />
                                                    {statusInfo.label}
                                                </span>
                                            </div>
                                            <p className="text-gray-600 text-sm">{campaign.body}</p>
                                            <div className="flex items-center gap-4 mt-3 text-xs text-gray-400">
                                                <span>
                                                    Criado: {format(new Date(campaign.createdAt), "dd/MM/yyyy HH:mm", { locale: ptBR })}
                                                </span>
                                                {campaign.sentAt && (
                                                    <span>
                                                        Enviado: {format(new Date(campaign.sentAt), "dd/MM/yyyy HH:mm", { locale: ptBR })}
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        {/* Stats */}
                                        {campaign.status === 'sent' && (
                                            <div className="flex items-center gap-4 text-sm">
                                                <div className="text-center">
                                                    <p className="font-bold text-gray-900">{campaign.totalDelivered}</p>
                                                    <p className="text-xs text-gray-500">Enviados</p>
                                                </div>
                                                <div className="text-center">
                                                    <p className="font-bold text-primary-500">{campaign.totalClicked}</p>
                                                    <p className="text-xs text-gray-500">Cliques</p>
                                                </div>
                                                {campaign.totalFailed > 0 && (
                                                    <div className="text-center">
                                                        <p className="font-bold text-red-500">{campaign.totalFailed}</p>
                                                        <p className="text-xs text-gray-500">Falhas</p>
                                                    </div>
                                                )}
                                            </div>
                                        )}

                                        {/* Actions */}
                                        <div className="flex items-center gap-2 ml-4">
                                            {campaign.status === 'draft' && (
                                                <button
                                                    onClick={() => sendMutation.mutate(campaign.id)}
                                                    disabled={sendMutation.isPending}
                                                    className="btn-primary btn-sm"
                                                >
                                                    {sendMutation.isPending ? (
                                                        <Loader2 className="animate-spin" size={14} />
                                                    ) : (
                                                        <Send size={14} />
                                                    )}
                                                    Enviar
                                                </button>
                                            )}
                                            <button
                                                onClick={() => deleteMutation.mutate(campaign.id)}
                                                className="btn-ghost btn-sm text-red-500"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Create Campaign Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
                    <div className="bg-white rounded-2xl w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto">
                        <div className="p-6 border-b border-gray-100">
                            <div className="flex items-center justify-between">
                                <h2 className="text-xl font-bold">Nova Campanha</h2>
                                <button onClick={() => setShowModal(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                                    <X size={20} />
                                </button>
                            </div>
                        </div>

                        <form onSubmit={form.handleSubmit(onSubmit)} className="p-6 space-y-4">
                            <div>
                                <label className="label">Título *</label>
                                <input
                                    {...form.register('title')}
                                    className="input"
                                    placeholder="🔥 Promoção Especial!"
                                />
                            </div>

                            <div>
                                <label className="label">Mensagem *</label>
                                <textarea
                                    {...form.register('body')}
                                    className="input min-h-[80px]"
                                    placeholder="Todas as pizzas com 20% de desconto hoje!"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="label flex items-center gap-1">
                                        <ImageIcon size={14} />
                                        Imagem (URL)
                                    </label>
                                    <input
                                        {...form.register('image')}
                                        className="input"
                                        placeholder="https://..."
                                    />
                                </div>
                                <div>
                                    <label className="label flex items-center gap-1">
                                        <LinkIcon size={14} />
                                        Link ao Clicar
                                    </label>
                                    <input
                                        {...form.register('url')}
                                        className="input"
                                        placeholder="/promocoes"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="label">Público-alvo</label>
                                <select {...form.register('targetType')} className="input">
                                    <option value="all">Todos os dispositivos</option>
                                    <option value="customers">Apenas clientes identificados</option>
                                </select>
                            </div>

                            <div className="flex gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="btn-outline btn-lg flex-1"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={createMutation.isPending}
                                    className="btn-primary btn-lg flex-1"
                                >
                                    {createMutation.isPending ? (
                                        <Loader2 className="animate-spin" size={18} />
                                    ) : (
                                        <Plus size={18} />
                                    )}
                                    Criar Campanha
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Quick Send Modal */}
            {showQuickSend && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
                    <div className="bg-white rounded-2xl w-full max-w-md mx-4">
                        <div className="p-6 border-b border-gray-100">
                            <div className="flex items-center justify-between">
                                <h2 className="text-xl font-bold">Envio Rápido</h2>
                                <button onClick={() => setShowQuickSend(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                                    <X size={20} />
                                </button>
                            </div>
                        </div>

                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                const formData = new FormData(e.currentTarget);
                                quickSendMutation.mutate({
                                    title: formData.get('title') as string,
                                    body: formData.get('body') as string,
                                });
                            }}
                            className="p-6 space-y-4"
                        >
                            <div>
                                <label className="label">Título</label>
                                <input name="title" className="input" placeholder="Novidade!" required />
                            </div>
                            <div>
                                <label className="label">Mensagem</label>
                                <textarea name="body" className="input min-h-[80px]" placeholder="Sua mensagem..." required />
                            </div>
                            <button
                                type="submit"
                                disabled={quickSendMutation.isPending}
                                className="btn-primary btn-lg w-full"
                            >
                                {quickSendMutation.isPending ? (
                                    <Loader2 className="animate-spin" size={18} />
                                ) : (
                                    <Send size={18} />
                                )}
                                Enviar para Todos
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
