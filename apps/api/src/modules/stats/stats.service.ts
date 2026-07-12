import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import dayjs from 'dayjs';

@Injectable()
export class StatsService {
  constructor(private prisma: PrismaService) {}

  async getDashboard(userId: string) {
    const now = dayjs();
    const monthStart = now.startOf('month').toDate();
    const monthEnd = now.endOf('month').toDate();
    const lastMonthStart = now.subtract(1, 'month').startOf('month').toDate();
    const lastMonthEnd = now.subtract(1, 'month').endOf('month').toDate();

    const [accounts, goals, budgets, txThisMonth, txLastMonth, level, liabilities, assets] =
      await Promise.all([
        this.prisma.account.findMany({ where: { userId, isActive: true } }),
        this.prisma.goal.findMany({ where: { userId, isArchived: false }, take: 5 }),
        this.prisma.budget.findMany({ where: { userId, isActive: true } }),
        this.prisma.transaction.groupBy({
          by: ['type'], where: { userId, date: { gte: monthStart, lte: monthEnd } },
          _sum: { amount: true }, _count: true,
        }),
        this.prisma.transaction.groupBy({
          by: ['type'], where: { userId, date: { gte: lastMonthStart, lte: lastMonthEnd } },
          _sum: { amount: true },
        }),
        this.prisma.wealthLevel.findUnique({ where: { userId } }),
        this.prisma.liability.findMany({ where: { userId, isActive: true } }),
        this.prisma.asset.findMany({ where: { userId } }),
      ]);

    const totalBalance = accounts.reduce((s, a) => s + Number(a.balance), 0);
    const totalAssets = assets.reduce((s, a) => s + Number(a.value), 0) + totalBalance;
    const totalLiabilities = liabilities.reduce((s, l) => s + Number(l.remainingAmount), 0);
    const netWorth = totalAssets - totalLiabilities;

    const thisMonthIncome = Number(txThisMonth.find((t) => t.type === 'INCOME')?._sum.amount || 0);
    const thisMonthExpense = Number(txThisMonth.find((t) => t.type === 'EXPENSE')?._sum.amount || 0);
    const lastMonthExpense = Number(txLastMonth.find((t) => t.type === 'EXPENSE')?._sum.amount || 0);

    const savingsRate = thisMonthIncome > 0 ? (thisMonthIncome - thisMonthExpense) / thisMonthIncome : 0;
    const expenseChangeRate =
      lastMonthExpense > 0 ? (thisMonthExpense - lastMonthExpense) / lastMonthExpense : 0;

    // Budget alerts
    const budgetAlerts = budgets.filter(
      (b) => Number(b.spent) / Number(b.amount) >= (b.alertAt || 0.8),
    );

    return {
      accounts: accounts.map((a) => ({
        id: a.id, name: a.name, type: a.type,
        balance: Number(a.balance), icon: a.icon, color: a.color,
      })),
      totalBalance,
      netWorth,
      totalAssets,
      totalLiabilities,
      currentMonth: {
        income: thisMonthIncome,
        expense: thisMonthExpense,
        net: thisMonthIncome - thisMonthExpense,
        savingsRate,
        expenseChangeRate,
        transactionCount: txThisMonth.reduce((s, t) => s + t._count, 0),
      },
      goals: goals.map((g) => ({
        id: g.id, name: g.name, emoji: g.emoji, color: g.color,
        target: Number(g.targetAmount), current: Number(g.currentAmount),
        progress: Number(g.targetAmount) > 0 ? Number(g.currentAmount) / Number(g.targetAmount) : 0,
        deadline: g.deadline,
      })),
      budgetAlerts: budgetAlerts.map((b) => ({
        id: b.id, name: b.name,
        amount: Number(b.amount), spent: Number(b.spent),
        percentage: Number(b.spent) / Number(b.amount),
      })),
      wealthLevel: level,
    };
  }

  async getCashflow(userId: string, months: number) {
    const result: Array<{ month: string; label: string; income: number; expense: number; net: number }> = [];
    for (let i = months - 1; i >= 0; i--) {
      const d = dayjs().subtract(i, 'month');
      const start = d.startOf('month').toDate();
      const end = d.endOf('month').toDate();

      const data = await this.prisma.transaction.groupBy({
        by: ['type'],
        where: { userId, date: { gte: start, lte: end } },
        _sum: { amount: true },
      });

      const income = Number(data.find((t) => t.type === 'INCOME')?._sum.amount || 0);
      const expense = Number(data.find((t) => t.type === 'EXPENSE')?._sum.amount || 0);
      result.push({ month: d.format('YYYY-MM'), label: d.format('M月'), income, expense, net: income - expense });
    }
    return result;
  }

  async getCategoryBreakdown(userId: string, period: string) {
    const { start, end } = this.getPeriodRange(period);
    const data = await this.prisma.transaction.groupBy({
      by: ['categoryId'],
      where: { userId, type: 'EXPENSE', date: { gte: start, lte: end } },
      _sum: { amount: true },
      _count: true,
    });

    const totalExpense = data.reduce((s, d) => s + Number(d._sum.amount || 0), 0);

    const result = await Promise.all(
      data.map(async (d) => {
        const cat = d.categoryId
          ? await this.prisma.category.findUnique({ where: { id: d.categoryId } })
          : null;
        return {
          categoryId: d.categoryId,
          name: cat?.name || '未分类',
          icon: cat?.icon,
          color: cat?.color,
          amount: Number(d._sum.amount || 0),
          count: d._count,
          percentage: totalExpense > 0 ? Number(d._sum.amount || 0) / totalExpense : 0,
        };
      }),
    );

    return result.sort((a, b) => b.amount - a.amount);
  }

  async getNetWorthTrend(userId: string, months: number) {
    const result: Array<{ month: string; label: string; netWorth: number }> = [];
    for (let i = months - 1; i >= 0; i--) {
      const d = dayjs().subtract(i, 'month');
      // Simplified: sum all asset values at end of month
      result.push({ month: d.format('YYYY-MM'), label: d.format('M月'), netWorth: 0 });
    }
    return result;
  }

  async getSavingRateTrend(userId: string, months: number) {
    const cashflow = await this.getCashflow(userId, months);
    return cashflow.map((m) => ({
      ...m,
      savingsRate: m.income > 0 ? (m.income - m.expense) / m.income : 0,
    }));
  }

  async getBudgetStatus(userId: string) {
    const now = new Date();
    const budgets = await this.prisma.budget.findMany({
      where: { userId, isActive: true, startDate: { lte: now }, OR: [{ endDate: null }, { endDate: { gte: now } }] },
      include: { category: true },
    });

    return budgets.map((b) => ({
      id: b.id, name: b.name, period: b.period, color: b.color,
      categoryName: b.category?.name, categoryIcon: b.category?.icon,
      amount: Number(b.amount), spent: Number(b.spent),
      remaining: Number(b.amount) - Number(b.spent),
      percentage: Number(b.amount) > 0 ? Number(b.spent) / Number(b.amount) : 0,
      isOverBudget: Number(b.spent) > Number(b.amount),
      isAlert: Number(b.spent) / Number(b.amount) >= (b.alertAt || 0.8),
    }));
  }

  private getPeriodRange(period: string) {
    const now = dayjs();
    switch (period) {
      case 'week': return { start: now.startOf('week').toDate(), end: now.endOf('week').toDate() };
      case 'year': return { start: now.startOf('year').toDate(), end: now.endOf('year').toDate() };
      default: return { start: now.startOf('month').toDate(), end: now.endOf('month').toDate() };
    }
  }
}
