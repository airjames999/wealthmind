import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AccountsService {
  constructor(private prisma: PrismaService) {}

  async findAll(userId: string) {
    const accounts = await this.prisma.account.findMany({
      where: { userId, isActive: true },
      orderBy: [{ isDefault: 'desc' }, { sortOrder: 'asc' }, { createdAt: 'asc' }],
    });
    const total = accounts.reduce((s, a) => s + a.balance, 0);
    return { accounts, total };
  }

  async create(userId: string, data: any) {
    return this.prisma.account.create({ data: { userId, ...data } });
  }

  async update(userId: string, id: string, data: any) {
    await this.ensureOwner(userId, id);
    return this.prisma.account.update({ where: { id }, data });
  }

  async remove(userId: string, id: string) {
    await this.ensureOwner(userId, id);
    await this.prisma.account.update({ where: { id }, data: { isActive: false } });
  }

  async adjustBalance(userId: string, id: string, balance: number) {
    await this.ensureOwner(userId, id);
    return this.prisma.account.update({ where: { id }, data: { balance } });
  }

  private async ensureOwner(userId: string, id: string) {
    const a = await this.prisma.account.findFirst({ where: { id, userId } });
    if (!a) throw new NotFoundException('账户不存在');
    return a;
  }
}
