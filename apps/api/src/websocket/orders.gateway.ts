import {
    WebSocketGateway,
    WebSocketServer,
    SubscribeMessage,
    OnGatewayConnection,
    OnGatewayDisconnect,
    ConnectedSocket,
    MessageBody,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({
    cors: {
        origin: '*',
    },
    namespace: '/orders',
})
export class OrdersGateway implements OnGatewayConnection, OnGatewayDisconnect {
    @WebSocketServer()
    server: Server;

    private storeConnections = new Map<string, Set<string>>();

    handleConnection(client: Socket) {
        console.log(`Client connected: ${client.id}`);
    }

    handleDisconnect(client: Socket) {
        console.log(`Client disconnected: ${client.id}`);
        // Remove client from all store rooms
        this.storeConnections.forEach((clients, storeId) => {
            if (clients.has(client.id)) {
                clients.delete(client.id);
                client.leave(`store:${storeId}`);
            }
        });
    }

    @SubscribeMessage('join-store')
    handleJoinStore(
        @ConnectedSocket() client: Socket,
        @MessageBody() data: { storeId: string },
    ) {
        const { storeId } = data;

        // Add client to store room
        client.join(`store:${storeId}`);

        if (!this.storeConnections.has(storeId)) {
            this.storeConnections.set(storeId, new Set());
        }
        this.storeConnections.get(storeId)?.add(client.id);

        console.log(`Client ${client.id} joined store:${storeId}`);

        return { success: true, message: `Joined store ${storeId}` };
    }

    @SubscribeMessage('leave-store')
    handleLeaveStore(
        @ConnectedSocket() client: Socket,
        @MessageBody() data: { storeId: string },
    ) {
        const { storeId } = data;

        client.leave(`store:${storeId}`);
        this.storeConnections.get(storeId)?.delete(client.id);

        console.log(`Client ${client.id} left store:${storeId}`);

        return { success: true, message: `Left store ${storeId}` };
    }

    // Notifica novo pedido para o dashboard
    notifyNewOrder(storeId: string, order: any) {
        console.log(`🔔 New order notification for store:${storeId}`);
        this.server.to(`store:${storeId}`).emit('new-order', {
            type: 'NEW_ORDER',
            order,
            timestamp: new Date().toISOString(),
        });
    }

    // Notifica atualização de status
    notifyOrderStatusUpdate(storeId: string, order: any) {
        console.log(`📋 Order status update for store:${storeId}`);
        this.server.to(`store:${storeId}`).emit('order-updated', {
            type: 'ORDER_UPDATED',
            order,
            timestamp: new Date().toISOString(),
        });
    }

    // Notifica cliente sobre seu pedido (para PWA)
    @SubscribeMessage('track-order')
    handleTrackOrder(
        @ConnectedSocket() client: Socket,
        @MessageBody() data: { orderId: string },
    ) {
        const { orderId } = data;
        client.join(`order:${orderId}`);
        return { success: true, message: `Tracking order ${orderId}` };
    }

    // Envia atualização para cliente específico
    notifyCustomerOrderUpdate(orderId: string, order: any) {
        this.server.to(`order:${orderId}`).emit('order-status', {
            type: 'ORDER_STATUS',
            order,
            timestamp: new Date().toISOString(),
        });
    }
}
