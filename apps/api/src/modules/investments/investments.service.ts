import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class InvestmentsService {
  constructor(private prisma: PrismaService) {}

  async findAll(userId: string) {
    const investments = await this.prisma.investment.findMany({
      where: { userId, isActive: true },
      include: { records: { orderBy: { date: 'desc' }, take: 5 } },
      orderBy: { currentValue: 'desc' },
    });
    const totalCost = investments.reduce((s, i) => s + i.cost, 0);
    const totalValue = investments.reduce((s, i) => s + i.currentValue, 0);
    return { investments, totalCost, totalValue, totalReturn: totalValue - totalCost, returnRate: totalCost > 0 ? (totalValue - totalCost) / totalCost : 0 };
  }

  async create(userId: string, data: any) {
    return this.prisma.investment.create({
      data: { userId, ...data, startDate: new Date(data.startDate || new Date()) },
    });
  }

  async update(userId: string, id: string, data: any) {
    await this.ensureOwner(userId, id);
    return this.prisma.investment.update({ where: { id }, data });
  }

  async addRecord(userId: string, investmentId: string, data: any) {
    await this.ensureOwner(userId, investmentId);
    return this.prisma.investmentRecord.create({ data: { investmentId, ...data, date: new Date(data.date || new Date()) } });
  }

  async remove(userId: string, id: string) {
    await this.ensureOwner(userId, id);
    await this.prisma.investment.update({ where: { id }, data: { isActive: false } });
  }

  private async ensureOwner(userId: string, id: string) {
    const i = await this.prisma.investment.findFirst({ where: { id, userId } });
    if (!i) throw new NotFoundException('投资不存在');
    return i;
  }
}
