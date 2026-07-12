import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AiService } from '../ai/ai.service';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { UpdateTransactionDto } from './dto/update-transaction.dto';
import { QueryTransactionDto } from './dto/query-transaction.dto';
import dayjs from 'dayjs';

@Injectable()
export class TransactionsService {
  constructor(
    private prisma: PrismaService,
    private ai: AiService,
  ) {}

  async findAll(userId: string, query: QueryTransactionDto) {
    const {
      page = 1, limit = 20, type, categoryId, accountId,
      startDate, endDate, search, ledgerId,
    } = query;

    const where: any = { userId };
    if (type) where.type = type;
    if (categoryId) where.categoryId = categoryId;
    if (accountId) where.accountId = accountId;
    if (ledgerId) where.ledgerId = ledgerId;
    if (startDate || endDate) {
      where.date = {};
      if (startDate) where.date.gte = new Date(startDate);
      if (endDate) where.date.lte = new Date(endDate);
    }
    if (search) {
      where.OR = [
        { title: { contains: search } },
        { merchant: { contains: search } },
        { description: { contains: search } },
      ];
    }

    const [total, items] = await Promise.all([
      this.prisma.transaction.count({ where }),
      this.prisma.transaction.findMany({
        where,
        include: { category: true, account: true },
        orderBy: { date: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
    ]);

    return {
      items,
      pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async findOne(userId: string, id: string) {
    const tx = await this.prisma.transaction.findFirst({
      where: { id, userId },
      include: { category: true, account: true, ledger: true },
    });
    if (!tx) throw new NotFoundException('交易不存在');
    return tx;
  }

  async create(userId: string, dto: CreateTransactionDto) {
    // Create the transaction
    const tx = await this.prisma.transaction.create({
      data: {
        userId,
        ...dto,
        date: new Date(dto.date),
        tags: JSON.stringify(dto.tags || []),
      },
      include: { category: true, account: true },
    });

    // Update account balance
    if (dto.accountId) {
      await this.updateAccountBalance(dto.accountId, dto.amount, dto.type);
    }

    // Update budget spent
    if (dto.categoryId && dto.type === 'EXPENSE') {
      await this.updateBudgetSpent(userId, dto.categoryId, dto.amount);
    }

    // Async AI analysis (don't block response)
    this.ai.analyzeTransaction(userId, tx.id).catch(console.error);

    // Update wealth level XP
    await this.addXp(userId, 5);

    return tx;
  }

  async bulkCreate(userId: string, dtos: CreateTransactionDto[]) {
    const results = await Promise.all(dtos.map((dto) => this.create(userId, dto)));
    return { created: results.length, transactions: results };
  }

  async ocrReceipt(userId: string, imageUrl: string) {
    return this.ai.processOcrReceipt(userId, imageUrl);
  }

  async update(userId: string, id: string, dto: UpdateTransactionDto) {
    const existing = await this.findOne(userId, id);

    // Reverse old balance update
    if (existing.accountId) {
      await this.reverseAccountBalance(existing.accountId, Number(existing.amount), existing.type);
    }

    const tx = await this.prisma.transaction.update({
      where: { id },
      data: { ...dto, date: dto.date ? new Date(dto.date) : undefined, tags: dto.tags !== undefined ? JSON.stringify(dto.tags) : undefined } as any,
      include: { category: true, account: true },
    });

    // Apply new balance update
    if (tx.accountId) {
      await this.updateAccountBalance(tx.accountId, Number(tx.amount), tx.type);
    }

    return tx;
  }

  async remove(userId: string, id: string) {
    const tx = await this.findOne(userId, id);
    if (tx.accountId) {
      await this.reverseAccountBalance(tx.accountId, Number(tx.amount), tx.type);
    }
    await this.prisma.transaction.delete({ where: { id } });
  }

  async getStats(userId: string, period: string) {
    const { start, end } = this.getPeriodRange(period);
    const transactions = await this.prisma.transaction.findMany({
      where: { userId, date: { gte: start, lte: end } },
      include: { category: true },
    });

    const income = transactions.filter((t) => t.type === 'INCOME').reduce((s, t) => s + Number(t.amount), 0);
    const expense = transactions.filter((t) => t.type === 'EXPENSE').reduce((s, t) => s + Number(t.amount), 0);

    const byCategory = transactions
      .filter((t) => t.type === 'EXPENSE')
      .reduce((acc, t) => {
        const key = t.category?.name || '未分类';
        if (!acc[key]) acc[key] = { name: key, amount: 0, color: t.category?.color, icon: t.category?.icon };
        acc[key].amount += Number(t.amount);
        return acc;
      }, {} as Record<string, any>);

    return {
      income,
      expense,
      net: income - expense,
      savingsRate: income > 0 ? (income - expense) / income : 0,
      transactionCount: transactions.length,
      byCategory: Object.values(byCategory).sort((a: any, b: any) => b.amount - a.amount),
    };
  }

  private getPeriodRange(period: string) {
    const now = dayjs();
    switch (period) {
      case 'week': return { start: now.startOf('week').toDate(), end: now.endOf('week').toDate() };
      case 'month': return { start: now.startOf('month').toDate(), end: now.endOf('month').toDate() };
      case 'year': return { start: now.startOf('year').toDate(), end: now.endOf('year').toDate() };
      default: return { start: now.startOf('month').toDate(), end: now.endOf('month').toDate() };
    }
  }

  private async updateAccountBalance(accountId: string, amount: number, type: string) {
    const delta = type === 'INCOME' ? amount : type === 'EXPENSE' ? -amount : 0;
    await this.prisma.account.update({
      where: { id: accountId },
      data: { balance: { increment: delta } },
    });
  }

  private async reverseAccountBalance(accountId: string, amount: number, type: string) {
    const delta = type === 'INCOME' ? -amount : type === 'EXPENSE' ? amount : 0;
    await this.prisma.account.update({
      where: { id: accountId },
      data: { balance: { increment: delta } },
    });
  }

  private async updateBudgetSpent(userId: string, categoryId: string, amount: number) {
    const now = new Date();
    await this.prisma.budget.updateMany({
      where: {
        userId, categoryId, isActive: true,
        startDate: { lte: now },
        OR: [{ endDate: null }, { endDate: { gte: now } }],
      },
      data: { spent: { increment: amount } },
    });
  }

  private async addXp(userId: string, xp: number) {
    const wl = await this.prisma.wealthLevel.findUnique({ where: { userId } });
    if (!wl) return;
    const newXp = wl.xp + xp;
    const newLevel = Math.floor(newXp / 100) + 1;
    const titles = ['财富萌芽', '财富新人', '稳健理财者', '财富规划师', '投资达人', '财富管理者', '财务自由候选人', '财务自由者'];
    await this.prisma.wealthLevel.update({
      where: { userId },
      data: {
        xp: newXp,
        level: newLevel,
        title: titles[Math.min(newLevel - 1, titles.length - 1)],
        totalTransactions: { increment: 1 },
      },
    });
  }
}
