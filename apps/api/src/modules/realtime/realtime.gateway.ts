import {
  WebSocketGateway, WebSocketServer, OnGatewayConnection, OnGatewayDisconnect, ConnectedSocket,
} from '@nestjs/websockets';
import { Injectable, Logger } from '@nestjs/common';
import { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';
import type { JwtPayload } from '../../common/decorators/current-user.decorator';

interface AuthedSocket extends Socket {
  user?: JwtPayload;
}

/**
 * TZ §11.7 — Coin berilishi bilanoq real-time bildirishnoma.
 * TZ §15.5 — Leaderboard real-time yangilanish.
 * Room'lar: center:{id}, group:{id}, student:{id}, parent:{id}, user:{id}
 */
@Injectable()
@WebSocketGateway({
  cors: { origin: '*', credentials: true },
  namespace: '/',
  transports: ['websocket', 'polling'],
})
export class RealtimeGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer() server!: Server;
  private readonly logger = new Logger('Realtime');

  constructor(private readonly jwt: JwtService) {}

  handleConnection(@ConnectedSocket() socket: AuthedSocket): void {
    const token = (socket.handshake.auth?.token as string | undefined) ?? (socket.handshake.query?.token as string | undefined);
    if (!token) {
      this.logger.warn(`Anonymous WS connection ${socket.id} — disconnecting`);
      socket.disconnect(true);
      return;
    }
    try {
      const payload = this.jwt.verify<JwtPayload>(token);
      socket.user = payload;
      socket.join(`user:${payload.sub}`);
      if (payload.centerId) socket.join(`center:${payload.centerId}`);
      this.logger.log(`WS connected: ${payload.role} (${payload.sub.slice(0, 8)})`);
    } catch {
      this.logger.warn(`Invalid token on WS ${socket.id}`);
      socket.disconnect(true);
    }
  }

  handleDisconnect(@ConnectedSocket() socket: AuthedSocket): void {
    if (socket.user) {
      this.logger.log(`WS disconnected: ${socket.user.role} (${socket.user.sub.slice(0, 8)})`);
    }
  }

  // ─── Public emit methods (Services chaqiradi) ───

  emitCoinReceived(studentUserId: string, parentUserIds: string[], data: { amount: number; balance: number; actorName: string; note?: string }) {
    this.server.to(`user:${studentUserId}`).emit('coin:received', data);
    parentUserIds.forEach((p) => this.server.to(`user:${p}`).emit('coin:received', data));
  }

  emitLevelUp(studentUserId: string, parentUserIds: string[], data: { newLevel: number; levelName: string; icon: string }) {
    this.server.to(`user:${studentUserId}`).emit('level:up', data);
    parentUserIds.forEach((p) => this.server.to(`user:${p}`).emit('level:up', data));
  }

  emitBadgeEarned(studentUserId: string, parentUserIds: string[], data: { badgeName: string; badgeIcon: string }) {
    this.server.to(`user:${studentUserId}`).emit('badge:earned', data);
    parentUserIds.forEach((p) => this.server.to(`user:${p}`).emit('badge:earned', data));
  }

  emitAttendanceMarked(groupId: string, data: { studentId: string; status: string }) {
    this.server.to(`group:${groupId}`).emit('attendance:marked', data);
  }

  emitLeaderboardUpdated(centerId: string, data: { top10: unknown }) {
    this.server.to(`center:${centerId}`).emit('leaderboard:updated', data);
  }

  emitNotification(userId: string, data: { id: string; type: string; title: string; body: string }) {
    this.server.to(`user:${userId}`).emit('notification:new', data);
  }

  /** Student vazifani topshirgan — o'qituvchiga real-time bildirishnoma */
  emitTaskSubmitted(teacherUserId: string, data: {
    taskId: string;
    studentId: string;
    studentName: string;
    taskTitle: string;
    submittedAt: string;
    note?: string | null;
  }) {
    this.server.to(`user:${teacherUserId}`).emit('task:submitted', data);
  }
}
