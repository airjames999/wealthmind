import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class BudgetsService {
  constructor(private prisma: PrismaService) {}

  async findAll(userId: string) {
    const now = new Date();
    return this.prisma.budget.findMany({
      where: { userId, isActive: true, startDate: { lte: now }, OR: [{ endDate: null }, { endDate: { gte: now } }] },
      include: { category: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(userId: string, data: any) {
    return this.prisma.budget.create({
      data: { userId, ...data, startDate: new Date(data.startDate), endDate: data.endDate ? new Date(data.endDate) : null },
    });
  }

  async update(userId: string, id: string, data: any) {
    await this.ensureOwner(userId, id);
    return this.prisma.budget.update({ where: { id }, data });
  }

  async remove(userId: string, id: string) {
    await this.ensureOwner(userId, id);
    await this.prisma.budget.update({ where: { id }, data: { isActive: false } });
  }

  private async ensureOwner(userId: string, id: string) {
    const b = await this.prisma.budget.findFirst({ where: { id, userId } });
    if (!b) throw new NotFoundException('预算不存在');
    return b;
  }
}
