import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class RemindersService {
  constructor(private prisma: PrismaService) {}

  async findAll(userId: string) {
    return this.prisma.reminder.findMany({
      where: { userId },
      orderBy: [{ isRead: 'asc' }, { createdAt: 'desc' }],
      take: 50,
    });
  }

  async markRead(userId: string, id: string) {
    return this.prisma.reminder.updateMany({ where: { id, userId }, data: { isRead: true, readAt: new Date() } });
  }

  async markAllRead(userId: string) {
    return this.prisma.reminder.updateMany({ where: { userId, isRead: false }, data: { isRead: true, readAt: new Date() } });
  }

  async remove(userId: string, id: string) {
    await this.prisma.reminder.deleteMany({ where: { id, userId } });
  }

  async getUnreadCount(userId: string) {
    return this.prisma.reminder.count({ where: { userId, isRead: false } });
  }
}
