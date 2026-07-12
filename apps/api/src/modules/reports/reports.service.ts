import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import dayjs from 'dayjs';

@Injectable()
export class ReportsService {
  constructor(private prisma: PrismaService) {}

  async getWeekly(userId: string, date?: string) {
    const target = date ? dayjs(date) : dayjs();
    const period = target.format('YYYY-[W]WW');
    const start = target.startOf('week').toDate();
    const end = target.endOf('week').toDate();
    return this.buildReport(userId, 'WEEKLY', period, start, end);
  }

  async getMonthly(userId: string, month?: string) {
    const target = month ? dayjs(month) : dayjs();
    const period = target.format('YYYY-MM');
    const start = target.startOf('month').toDate();
    const end = target.endOf('month').toDate();
    return this.buildReport(userId, 'MONTHLY', period, start, end);
  }

  async getYearly(userId: string, year?: string) {
    const target = year ? dayjs(year) : dayjs();
    const period = target.format('YYYY');
    const start = target.startOf('year').toDate();
    const end = target.endOf('year').toDate();
    return this.buildReport(userId, 'YEARLY', period, start, end);
  }

  async generate(userId: string, type: string, period: string) {
    const existing = await this.prisma.report.findUnique({
      where: { userId_type_period: { userId, type, period } },
    });
    return existing || { message: '报告生成中，请稍后刷新' };
  }

  private async buildReport(userId: string, type: string, period: string, start: Date, end: Date) {
    const cached = await this.prisma.report.findUnique({
      where: { userId_type_period: { userId, type, period } },
    });
    if (cached) return cached;

    const transactions = await this.prisma.transaction.findMany({
      where: { userId, date: { gte: start, lte: end } },
      include: { category: true },
    });

    const income = transactions.filter((t) => t.type === 'INCOME').reduce((s, t) => s + t.amount, 0);
    const expense = transactions.filter((t) => t.type === 'EXPENSE').reduce((s, t) => s + t.amount, 0);

    const byCategory = transactions
      .filter((t) => t.type === 'EXPENSE')
      .reduce((acc: any, t) => {
        const k = t.category?.name || '未分类';
        if (!acc[k]) acc[k] = { name: k, amount: 0, icon: t.category?.icon, color: t.category?.color };
        acc[k].amount += t.amount;
        return acc;
      }, {});

    const data = {
      income, expense, net: income - expense,
      savingsRate: income > 0 ? (income - expense) / income : 0,
      transactionCount: transactions.length,
      byCategory: Object.values(byCategory).sort((a: any, b: any) => b.amount - a.amount),
    };

    return this.prisma.report.create({
      data: {
        userId, type, period,
        title: `${period} 财务报告`,
        data: JSON.stringify(data),
      },
    });
  }
}
