import { Module } from '@nestjs/common';
import { OrderingGateway } from './websocket.gateway';
import { WebSocketService } from './websocket.service';

@Module({
  providers: [OrderingGateway, WebSocketService],
  exports: [WebSocketService, OrderingGateway],
})
export class WebSocketModule {}