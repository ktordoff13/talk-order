import { Test, TestingModule } from '@nestjs/testing';
import { OrderingGateway } from './websocket.gateway';
import { WebSocketService } from './websocket.service';

describe('WebSocket Infrastructure', () => {
  let gateway: OrderingGateway;
  let service: WebSocketService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [OrderingGateway, WebSocketService],
    }).compile();

    gateway = module.get<OrderingGateway>(OrderingGateway);
    service = module.get<WebSocketService>(WebSocketService);
  });

  it('should be defined', () => {
    expect(gateway).toBeDefined();
    expect(service).toBeDefined();
  });

  it('should have correct gateway configuration', () => {
    expect(gateway).toBeInstanceOf(OrderingGateway);
  });

  it('should initialize WebSocket service', () => {
    expect(service).toBeInstanceOf(WebSocketService);
  });

  it('should track active sessions', async () => {
    const sessionCount = await service.getActiveSessionsCount();
    expect(typeof sessionCount).toBe('number');
    expect(sessionCount).toBeGreaterThanOrEqual(0);
  });
});