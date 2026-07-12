import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '../prisma/prisma.service';
import { AiService } from '../ai/ai.service';
import dayjs from 'dayjs';

@Injectable()
export class AgentSchedulerService {
  private readonly logger = new Logger(AgentSchedulerService.name);

  constructor(
    private prisma: PrismaService,
    private ai: AiService,
  ) {}

  // ==================== 每日任务 - 早9点 ====================
  @Cron('0 9 * * *')
  async runDailyTasks() {
    this.logger.log('Running daily AI tasks...');
    const users = await this.prisma.user.findMany({
      where: { settings: { enablePushNotif: true } },
      select: { id: true },
    });

    for (const user of users) {
      try {
        await this.generateDailyInsight(user.id);
        await this.checkBudgetAlerts(user.id);
        await this.checkBillReminders(user.id);
      } catch (err) {
        this.logger.error(`Daily task failed for user ${user.id}: ${err.message}`);
      }
    }
  }

  // ==================== 每周复盘 - 周日晚8点 ====================
  @Cron('0 20 * * 0')
  async runWeeklyReview() {
    this.logger.log('Running weekly AI reviews...');
    const users = await this.prisma.user.findMany({
      select: { id: true },
    });

    for (const user of users) {
      try {
        await this.ai.generateDailySummary(user.id);
        await this.createWeeklyReminder(user.id);
      } catch (err) {
        this.logger.error(`Weekly review failed for user ${user.id}: ${err.message}`);
      }
    }
  }

  // ==================== 每月报告 - 月末最后一天 ====================
  @Cron('0 21 28-31 * *')
  async runMonthlyReport() {
    const today = dayjs();
    const isLastDayOfMonth = today.date() === today.daysInMonth();
    if (!isLastDayOfMonth) return;

    this.logger.log('Running monthly AI reports...');
    const users = await this.prisma.user.findMany({ select: { id: true } });
    for (const user of users) {
      try {
        await this.generateMonthlyReport(user.id);
      } catch (err) {
        this.logger.error(`Monthly report failed for user ${user.id}: ${err.message}`);
      }
    }
  }

  // ==================== 每5分钟处理待执行任务 ====================
  @Cron('*/5 * * * *')
  async processPendingTasks() {
    const tasks = await this.prisma.aITask.findMany({
      where: {
        status: 'PENDING',
        OR: [
          { scheduledAt: null },
          { scheduledAt: { lte: new Date() } },
        ],
      },
      take: 10,
      orderBy: [{ priority: 'desc' }, { createdAt: 'asc' }],
    });

    for (const task of tasks) {
      await this.processTask(task);
    }
  }

  private async generateDailyInsight(userId: string) {
    const insight = await this.ai.getDashboardInsight(userId);
    await this.prisma.reminder.create({
      data: {
        userId,
        type: 'DAILY_CHECKIN',
        title: '今日财务洞察',
        message: insight,
        scheduledAt: new Date(),
        isSent: true,
        sentAt: new Date(),
      },
    });
  }

  private async checkBudgetAlerts(userId: string) {
    const now = new Date();
    const budgets = await this.prisma.budget.findMany({
      where: { userId, isActive: true, startDate: { lte: now }, OR: [{ endDate: null }, { endDate: { gte: now } }] },
      include: { category: true },
    });

    for (const budget of budgets) {
      const percentage = Number(budget.spent) / Number(budget.amount);
      if (percentage >= (budget.alertAt || 0.8)) {
        const existingAlert = await this.prisma.reminder.findFirst({
          where: {
            userId,
            type: 'BUDGET_ALERT',
            title: { contains: budget.category?.name || budget.name },
            createdAt: { gte: dayjs().startOf('day').toDate() },
          },
        });

        if (!existingAlert) {
          await this.prisma.reminder.create({
            data: {
              userId,
              type: 'BUDGET_ALERT',
              title: `预算预警：${budget.category?.name || budget.name}`,
              message: `你的${budget.category?.name || budget.name}预算已使用 ${(percentage * 100).toFixed(0)}%（${budget.spent}/${budget.amount}元）。注意控制剩余支出。`,
              scheduledAt: new Date(),
              isSent: true,
              sentAt: new Date(),
              metadata: JSON.stringify({ budgetId: budget.id, percentage }),
            },
          });
        }
      }
    }
  }

  private async checkBillReminders(userId: string) {
    const threeDaysLater = dayjs().add(3, 'day').endOf('day').toDate();
    const liabilities = await this.prisma.liability.findMany({
      where: { userId, isActive: true, dueDate: { lte: threeDaysLater, gte: new Date() } },
    });

    for (const liability of liabilities) {
      await this.prisma.reminder.create({
        data: {
          userId,
          type: 'BILL_DUE',
          title: `账单提醒：${liability.name}`,
          message: `${liability.name}将于 ${dayjs(liability.dueDate).format('MM月DD日')} 到期，月供约 ${liability.monthlyPayment || '未知'} 元。请提前准备还款。`,
          scheduledAt: new Date(),
          isSent: true,
          sentAt: new Date(),
        },
      });
    }
  }

  private async createWeeklyReminder(userId: string) {
    await this.prisma.reminder.create({
      data: {
        userId,
        type: 'WEEKLY_REVIEW',
        title: '本周财务复盘时间',
        message: '本周已结束，点击查看你的AI财务周报，了解这周的消费模式和理财建议。',
        scheduledAt: new Date(),
        isSent: true,
        sentAt: new Date(),
      },
    });
  }

  private async generateMonthlyReport(userId: string) {
    const period = dayjs().format('YYYY-MM');
    await this.prisma.reminder.create({
      data: {
        userId,
        type: 'MONTHLY_REPORT',
        title: `${dayjs().format('M月')}财务月报已生成`,
        message: '你的月度财务报告已生成，查看本月消费分析、目标进展和AI建议。',
        scheduledAt: new Date(),
        isSent: true,
        sentAt: new Date(),
        metadata: JSON.stringify({ period }),
      },
    });
  }

  private async processTask(task: any) {
    await this.prisma.aITask.update({ where: { id: task.id }, data: { status: 'RUNNING', startedAt: new Date() } });
    try {
      let result: any;
      switch (task.type) {
        case 'DAILY_ANALYSIS':
          result = await this.ai.generateDailySummary(task.userId);
          break;
        case 'TRANSACTION_ANALYZE':
          if (task.payload && JSON.parse(task.payload)?.transactionId) {
            await this.ai.analyzeTransaction(task.userId, JSON.parse(task.payload).transactionId);
          }
          break;
        default:
          result = { skipped: true };
      }
      await this.prisma.aITask.update({
        where: { id: task.id },
        data: { status: 'COMPLETED', completedAt: new Date(), result: result ? JSON.stringify(result) : null },
      });
    } catch (err) {
      await this.prisma.aITask.update({
        where: { id: task.id },
        data: { status: 'FAILED', error: err.message },
      });
    }
  }
}
