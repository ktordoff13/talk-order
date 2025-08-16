import {
  WebSocketGateway as WSGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';
import { WebSocketService } from './websocket.service';

@WSGateway({
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
  },
  namespace: '/ordering',
})
export class OrderingGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(OrderingGateway.name);

  constructor(private readonly websocketService: WebSocketService) {
    // Register this gateway with the service so it can broadcast messages
    this.websocketService.setGateway(this);
  }

  async handleConnection(client: Socket) {
    this.logger.log(`Client connected: ${client.id}`);
    await this.websocketService.handleClientConnection(client);
  }

  async handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);
    await this.websocketService.handleClientDisconnection(client.id);
  }

  @SubscribeMessage('join-session')
  async handleJoinSession(
    @MessageBody() data: { sessionId: string; restaurantId: string },
    @ConnectedSocket() client: Socket,
  ) {
    this.logger.log(`Client ${client.id} joining session: ${data.sessionId}`);
    await this.websocketService.joinSession(client, data.sessionId, data.restaurantId);
    client.emit('session-joined', { sessionId: data.sessionId });
  }

  @SubscribeMessage('leave-session')
  async handleLeaveSession(
    @MessageBody() data: { sessionId: string },
    @ConnectedSocket() client: Socket,
  ) {
    this.logger.log(`Client ${client.id} leaving session: ${data.sessionId}`);
    await this.websocketService.leaveSession(client, data.sessionId);
    client.emit('session-left', { sessionId: data.sessionId });
  }

  @SubscribeMessage('transcription-update')
  async handleTranscriptionUpdate(
    @MessageBody() data: { sessionId: string; transcript: string; isPartial: boolean },
    @ConnectedSocket() client: Socket,
  ) {
    await this.websocketService.broadcastTranscription(
      data.sessionId,
      data.transcript,
      data.isPartial,
      client.id,
    );
  }

  @SubscribeMessage('order-update')
  async handleOrderUpdate(
    @MessageBody() data: { sessionId: string; order: any },
    @ConnectedSocket() client: Socket,
  ) {
    await this.websocketService.broadcastOrderUpdate(
      data.sessionId,
      data.order,
      client.id,
    );
  }

  // Method to broadcast from service layer
  broadcastToSession(sessionId: string, event: string, data: any) {
    this.server.to(`session:${sessionId}`).emit(event, data);
  }

  // Method to broadcast to specific client
  broadcastToClient(clientId: string, event: string, data: any) {
    this.server.to(clientId).emit(event, data);
  }
}