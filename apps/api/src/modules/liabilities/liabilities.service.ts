import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class LiabilitiesService {
  constructor(private prisma: PrismaService) {}

  async findAll(userId: string) {
    const liabilities = await this.prisma.liability.findMany({
      where: { userId, isActive: true },
      include: { payments: { orderBy: { date: 'desc' }, take: 3 } },
      orderBy: { remainingAmount: 'desc' },
    });
    const total = liabilities.reduce((s, l) => s + l.remainingAmount, 0);
    return { liabilities, total };
  }

  async create(userId: string, data: any) {
    return this.prisma.liability.create({
      data: { userId, ...data, startDate: data.startDate ? new Date(data.startDate) : null, dueDate: data.dueDate ? new Date(data.dueDate) : null },
    });
  }

  async update(userId: string, id: string, data: any) {
    await this.ensureOwner(userId, id);
    return this.prisma.liability.update({ where: { id }, data });
  }

  async recordPayment(userId: string, liabilityId: string, data: { amount: number; principal?: number; interest?: number; note?: string }) {
    const liability = await this.ensureOwner(userId, liabilityId);
    const newRemaining = Math.max(0, liability.remainingAmount - (data.principal || data.amount));
    const [payment] = await this.prisma.$transaction([
      this.prisma.liabilityPayment.create({ data: { liabilityId, ...data, date: new Date() } }),
      this.prisma.liability.update({ where: { id: liabilityId }, data: { remainingAmount: newRemaining } }),
    ]);
    return payment;
  }

  async remove(userId: string, id: string) {
    await this.ensureOwner(userId, id);
    await this.prisma.liability.update({ where: { id }, data: { isActive: false } });
  }

  private async ensureOwner(userId: string, id: string) {
    const l = await this.prisma.liability.findFirst({ where: { id, userId } });
    if (!l) throw new NotFoundException('负债不存在');
    return l;
  }
}
