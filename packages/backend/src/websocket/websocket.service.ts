import { Injectable, Logger } from '@nestjs/common';
import { Socket } from 'socket.io';
import { createClient } from 'redis';

interface SessionData {
  sessionId: string;
  restaurantId: string;
  clientIds: Set<string>;
  createdAt: Date;
  lastActivity: Date;
}

@Injectable()
export class WebSocketService {
  private readonly logger = new Logger(WebSocketService.name);
  private redisClient: ReturnType<typeof createClient>;
  private sessions = new Map<string, SessionData>();
  private clientSessions = new Map<string, string>(); // clientId -> sessionId
  private gateway: any; // Will be set by the gateway

  constructor() {
    this.initializeRedis();
  }

  setGateway(gateway: any) {
    this.gateway = gateway;
  }

  private async initializeRedis() {
    try {
      // Only initialize Redis if explicitly enabled
      if (process.env.ENABLE_REDIS === 'true') {
        this.redisClient = createClient({
          url: process.env.REDIS_URL || 'redis://localhost:6379',
        });

        this.redisClient.on('error', (err) => {
          this.logger.error('Redis Client Error:', err);
        });

        this.redisClient.on('connect', () => {
          this.logger.log('Connected to Redis');
        });

        await this.redisClient.connect();
        this.logger.log('Redis initialized successfully');
      } else {
        this.logger.log('Redis disabled - using in-memory session management');
      }
    } catch (error) {
      this.logger.warn('Redis not available - falling back to in-memory session management:', error.message);
      this.redisClient = null;
    }
  }

  async handleClientConnection(client: Socket): Promise<void> {
    try {
      // Store client connection info
      const connectionData = {
        clientId: client.id,
        connectedAt: new Date().toISOString(),
        userAgent: client.handshake.headers['user-agent'] || '',
        ip: client.handshake.address || '',
      };

      if (this.redisClient) {
        await this.redisClient.hSet(
          `client:${client.id}`,
          connectionData,
        );
        await this.redisClient.expire(`client:${client.id}`, 3600); // 1 hour TTL
      }

      this.logger.log(`Client ${client.id} connection data stored`);
    } catch (error) {
      this.logger.error(`Error handling client connection: ${error.message}`);
    }
  }

  async handleClientDisconnection(clientId: string): Promise<void> {
    try {
      // Remove client from any sessions
      const sessionId = this.clientSessions.get(clientId);
      if (sessionId) {
        await this.leaveSessionInternal(clientId, sessionId);
      }

      // Clean up Redis data
      if (this.redisClient) {
        await this.redisClient.del(`client:${clientId}`);
      }

      this.logger.log(`Client ${clientId} disconnection handled`);
    } catch (error) {
      this.logger.error(`Error handling client disconnection: ${error.message}`);
    }
  }

  async joinSession(client: Socket, sessionId: string, restaurantId: string): Promise<void> {
    try {
      // Join Socket.io room
      await client.join(`session:${sessionId}`);

      // Update local session tracking
      if (!this.sessions.has(sessionId)) {
        this.sessions.set(sessionId, {
          sessionId,
          restaurantId,
          clientIds: new Set(),
          createdAt: new Date(),
          lastActivity: new Date(),
        });
      }

      const session = this.sessions.get(sessionId);
      session.clientIds.add(client.id);
      session.lastActivity = new Date();

      // Update client-to-session mapping
      this.clientSessions.set(client.id, sessionId);

      // Store in Redis
      if (this.redisClient) {
        const sessionData = {
          sessionId,
          restaurantId,
          clientCount: session.clientIds.size.toString(),
          lastActivity: session.lastActivity.toISOString(),
        };

        await this.redisClient.hSet(`session:${sessionId}`, sessionData);
        await this.redisClient.sAdd(`session:${sessionId}:clients`, client.id);
        await this.redisClient.expire(`session:${sessionId}`, 7200); // 2 hours TTL
        await this.redisClient.expire(`session:${sessionId}:clients`, 7200);
      }

      this.logger.log(`Client ${client.id} joined session ${sessionId}`);
    } catch (error) {
      this.logger.error(`Error joining session: ${error.message}`);
      throw error;
    }
  }

  async leaveSession(client: Socket, sessionId: string): Promise<void> {
    await this.leaveSessionInternal(client.id, sessionId);
    await client.leave(`session:${sessionId}`);
  }

  private async leaveSessionInternal(clientId: string, sessionId: string): Promise<void> {
    try {
      // Update local session tracking
      const session = this.sessions.get(sessionId);
      if (session) {
        session.clientIds.delete(clientId);
        session.lastActivity = new Date();

        // Remove session if no clients left
        if (session.clientIds.size === 0) {
          this.sessions.delete(sessionId);
        }
      }

      // Update client-to-session mapping
      this.clientSessions.delete(clientId);

      // Update Redis
      if (this.redisClient) {
        await this.redisClient.sRem(`session:${sessionId}:clients`, clientId);
        
        const remainingClients = await this.redisClient.sCard(`session:${sessionId}:clients`);
        if (remainingClients === 0) {
          // Clean up empty session
          await this.redisClient.del(`session:${sessionId}`);
          await this.redisClient.del(`session:${sessionId}:clients`);
        } else {
          // Update client count
          await this.redisClient.hSet(`session:${sessionId}`, 'clientCount', remainingClients.toString());
        }
      }

      this.logger.log(`Client ${clientId} left session ${sessionId}`);
    } catch (error) {
      this.logger.error(`Error leaving session: ${error.message}`);
    }
  }

  async broadcastTranscription(
    sessionId: string,
    transcript: string,
    isPartial: boolean = false,
    excludeClientId?: string,
  ): Promise<void> {
    try {
      const data = {
        sessionId,
        transcript,
        isPartial,
        timestamp: new Date().toISOString(),
      };

      // Store in Redis for persistence
      if (this.redisClient) {
        const key = `transcription:${sessionId}:${Date.now()}`;
        await this.redisClient.hSet(key, {
          sessionId,
          transcript,
          isPartial: isPartial.toString(),
          timestamp: data.timestamp,
        });
        await this.redisClient.expire(key, 3600); // 1 hour TTL
      }

      // Update session activity
      const session = this.sessions.get(sessionId);
      if (session) {
        session.lastActivity = new Date();
      }

      // Broadcast to all clients in session
      if (this.gateway) {
        this.gateway.broadcastToSession(sessionId, 'transcription-update', data);
      }

      this.logger.log(`Broadcasting transcription to session ${sessionId}: ${transcript.substring(0, 50)}...`);
    } catch (error) {
      this.logger.error(`Error broadcasting transcription: ${error.message}`);
    }
  }

  async broadcastOrderUpdate(
    sessionId: string,
    order: any,
    excludeClientId?: string,
  ): Promise<void> {
    try {
      const data = {
        sessionId,
        order,
        timestamp: new Date().toISOString(),
      };

      // Store in Redis for persistence
      if (this.redisClient) {
        const key = `order:${sessionId}:latest`;
        await this.redisClient.hSet(key, {
          ...data,
          order: JSON.stringify(order),
        });
        await this.redisClient.expire(key, 3600); // 1 hour TTL
      }

      // Update session activity
      const session = this.sessions.get(sessionId);
      if (session) {
        session.lastActivity = new Date();
      }

      // Broadcast to all clients in session
      if (this.gateway) {
        this.gateway.broadcastToSession(sessionId, 'order-update', data);
      }

      this.logger.log(`Broadcasting order update to session ${sessionId}`);
    } catch (error) {
      this.logger.error(`Error broadcasting order update: ${error.message}`);
    }
  }

  async getSessionInfo(sessionId: string): Promise<any> {
    try {
      const localSession = this.sessions.get(sessionId);
      
      if (this.redisClient) {
        const redisData = await this.redisClient.hGetAll(`session:${sessionId}`);
        const clients = await this.redisClient.sMembers(`session:${sessionId}:clients`);
        
        return {
          ...redisData,
          clients,
          localClientCount: localSession?.clientIds.size || 0,
        };
      }

      return localSession ? {
        sessionId: localSession.sessionId,
        restaurantId: localSession.restaurantId,
        clientCount: localSession.clientIds.size,
        createdAt: localSession.createdAt,
        lastActivity: localSession.lastActivity,
      } : null;
    } catch (error) {
      this.logger.error(`Error getting session info: ${error.message}`);
      return null;
    }
  }

  async getActiveSessionsCount(): Promise<number> {
    return this.sessions.size;
  }

  async cleanupExpiredSessions(): Promise<void> {
    try {
      const now = new Date();
      const expiredSessions: string[] = [];

      // Check local sessions for expiration (2 hours of inactivity)
      for (const [sessionId, session] of this.sessions.entries()) {
        const inactiveTime = now.getTime() - session.lastActivity.getTime();
        if (inactiveTime > 2 * 60 * 60 * 1000) { // 2 hours
          expiredSessions.push(sessionId);
        }
      }

      // Clean up expired sessions
      for (const sessionId of expiredSessions) {
        this.sessions.delete(sessionId);
        if (this.redisClient) {
          await this.redisClient.del(`session:${sessionId}`);
          await this.redisClient.del(`session:${sessionId}:clients`);
        }
      }

      if (expiredSessions.length > 0) {
        this.logger.log(`Cleaned up ${expiredSessions.length} expired sessions`);
      }
    } catch (error) {
      this.logger.error(`Error cleaning up expired sessions: ${error.message}`);
    }
  }
}