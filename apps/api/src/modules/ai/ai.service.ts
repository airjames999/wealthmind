import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Response } from 'express';
import { PrismaService } from '../prisma/prisma.service';
import {
  createAIProvider,
  buildWealthCoachSystemPrompt,
  buildTransactionAnalysisPrompt,
  buildDailySummaryPrompt,
  buildWeeklyReviewPrompt,
  buildPatternAnalysisPrompt,
  type AIProvider,
  type AIMessage,
} from '@wealthmind/ai';
import dayjs from 'dayjs';

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);

  constructor(
    private prisma: PrismaService,
    private config: ConfigService,
  ) {}

  // ==================== Provider Management ====================

  private async getProvider(userId: string): Promise<AIProvider> {
    const settings = await this.prisma.userSettings.findUnique({ where: { userId } });

    const provider = settings?.aiProvider || 'zhipu';
    const apiKey =
      settings?.aiApiKey ||
      (provider === 'claude'
        ? this.config.get('ANTHROPIC_API_KEY')
        : provider === 'openai'
          ? this.config.get('OPENAI_API_KEY')
          : provider === 'zhipu'
            ? this.config.get('ZHIPU_API_KEY')
            : this.config.get('GOOGLE_AI_API_KEY'));

    if (!apiKey) {
      throw new Error(`请先在设置中配置 ${provider} API Key`);
    }

    return createAIProvider({
      provider: provider as any,
      apiKey,
      model: settings?.aiModel || undefined,
      baseUrl: settings?.aiBaseUrl || undefined,
      temperature: settings?.aiTemperature || 0.7,
    });
  }

  // ==================== Context Building ====================

  private async buildUserContext(userId: string): Promise<{
    userProfile: string;
    financialSummary: string;
    recentMemories: string;
    todayData?: string;
  }> {
    const [user, settings, memories, accounts, goals, level] = await Promise.all([
      this.prisma.user.findUnique({ where: { id: userId } }),
      this.prisma.userSettings.findUnique({ where: { userId } }),
      this.prisma.aIMemory.findMany({
        where: { userId },
        orderBy: [{ importance: 'desc' }, { lastAccessed: 'desc' }],
        take: 15,
      }),
      this.prisma.account.findMany({ where: { userId, isActive: true } }),
      this.prisma.goal.findMany({ where: { userId, isArchived: false }, take: 5 }),
      this.prisma.wealthLevel.findUnique({ where: { userId } }),
    ]);

    const totalBalance = accounts.reduce((s, a) => s + Number(a.balance), 0);

    // Today's stats
    const today = dayjs().startOf('day').toDate();
    const todayTxns = await this.prisma.transaction.findMany({
      where: { userId, date: { gte: today } },
      include: { category: true },
    });
    const todayExpense = todayTxns.filter((t) => t.type === 'EXPENSE').reduce((s, t) => s + Number(t.amount), 0);

    // This month stats
    const monthStart = dayjs().startOf('month').toDate();
    const monthStats = await this.prisma.transaction.groupBy({
      by: ['type'],
      where: { userId, date: { gte: monthStart } },
      _sum: { amount: true },
    });

    const monthIncome = monthStats.find((s) => s.type === 'INCOME')?._sum.amount || 0;
    const monthExpense = monthStats.find((s) => s.type === 'EXPENSE')?._sum.amount || 0;

    const userProfile = `
用户名：${user?.name || '用户'}
记账连续天数：${level?.recordStreak || 0}天
财富等级：${level?.title || '财富萌芽'} (Lv.${level?.level || 1})
总账户余额：¥${totalBalance.toLocaleString()}
`.trim();

    const financialSummary = `
本月收入：¥${Number(monthIncome).toLocaleString()}
本月支出：¥${Number(monthExpense).toLocaleString()}
本月净余：¥${(Number(monthIncome) - Number(monthExpense)).toLocaleString()}
储蓄率：${monthIncome > 0 ? (((Number(monthIncome) - Number(monthExpense)) / Number(monthIncome)) * 100).toFixed(1) : 0}%
${settings?.monthlyIncome ? `月收入目标：¥${Number(settings.monthlyIncome).toLocaleString()}` : ''}
当前目标：${goals.map((g) => `${g.name}（${((Number(g.currentAmount) / Number(g.targetAmount)) * 100).toFixed(0)}%）`).join('、') || '暂无'}
`.trim();

    const recentMemories =
      memories.length > 0
        ? memories.map((m) => `[${m.type}] ${m.key}: ${m.summary || m.value.substring(0, 100)}`).join('\n')
        : '暂无历史记忆，这是与用户的第一次深度交流。';

    const todayData =
      todayTxns.length > 0
        ? `今日支出：¥${todayExpense}\n${todayTxns.map((t) => `- ${t.title} ¥${t.amount}`).join('\n')}`
        : undefined;

    return { userProfile, financialSummary, recentMemories, todayData };
  }

  // ==================== Chat ====================

  async chat(
    userId: string,
    conversationId: string | null,
    userMessage: string,
  ): Promise<{ conversationId: string; message: string }> {
    const provider = await this.getProvider(userId);
    const context = await this.buildUserContext(userId);

    // Get or create conversation
    let convo = conversationId
      ? await this.prisma.aIConversation.findFirst({ where: { id: conversationId, userId } })
      : null;

    if (!convo) {
      convo = await this.prisma.aIConversation.create({
        data: { userId, title: userMessage.substring(0, 50) },
      });
    }

    // Get conversation history (last 20 messages)
    const history = await this.prisma.aIMessage.findMany({
      where: { conversationId: convo.id },
      orderBy: { createdAt: 'asc' },
      take: 20,
    });

    const messages: AIMessage[] = history.map((m) => ({
      role: m.role.toLowerCase() as 'user' | 'assistant',
      content: m.content,
    }));
    messages.push({ role: 'user', content: userMessage });

    const systemPrompt = buildWealthCoachSystemPrompt(context);
    const response = await provider.complete(messages, { systemPrompt });

    // Save messages
    await this.prisma.aIMessage.createMany({
      data: [
        { conversationId: convo.id, role: 'USER', content: userMessage },
        { conversationId: convo.id, role: 'ASSISTANT', content: response },
      ],
    });

    await this.prisma.aIConversation.update({
      where: { id: convo.id },
      data: { messageCount: { increment: 2 } },
    });

    // Extract and save memories from conversation
    this.extractAndSaveMemories(userId, userMessage, response).catch(console.error);

    return { conversationId: convo.id, message: response };
  }

  async streamChat(
    userId: string,
    conversationId: string | null,
    userMessage: string,
    res: Response,
  ): Promise<void> {
    const provider = await this.getProvider(userId);
    const context = await this.buildUserContext(userId);

    let convo = conversationId
      ? await this.prisma.aIConversation.findFirst({ where: { id: conversationId, userId } })
      : null;

    if (!convo) {
      convo = await this.prisma.aIConversation.create({
        data: { userId, title: userMessage.substring(0, 50) },
      });
    }

    const history = await this.prisma.aIMessage.findMany({
      where: { conversationId: convo.id },
      orderBy: { createdAt: 'asc' },
      take: 20,
    });

    const messages: AIMessage[] = history.map((m) => ({
      role: m.role.toLowerCase() as 'user' | 'assistant',
      content: m.content,
    }));
    messages.push({ role: 'user', content: userMessage });

    // SSE headers
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.write(`data: ${JSON.stringify({ conversationId: convo.id, type: 'start' })}\n\n`);

    const systemPrompt = buildWealthCoachSystemPrompt(context);
    let fullResponse = '';

    await provider.stream(messages, { systemPrompt }, (chunk) => {
      if (!chunk.done) {
        fullResponse += chunk.content;
        res.write(`data: ${JSON.stringify({ type: 'delta', content: chunk.content })}\n\n`);
      } else {
        res.write(`data: ${JSON.stringify({ type: 'done' })}\n\n`);
        res.end();
      }
    });

    // Save to DB
    await this.prisma.aIMessage.createMany({
      data: [
        { conversationId: convo.id, role: 'USER', content: userMessage },
        { conversationId: convo.id, role: 'ASSISTANT', content: fullResponse },
      ],
    });

    await this.prisma.aIConversation.update({
      where: { id: convo.id },
      data: { messageCount: { increment: 2 } },
    });

    this.extractAndSaveMemories(userId, userMessage, fullResponse).catch(console.error);
  }

  // ==================== Transaction Analysis ====================

  async analyzeTransaction(userId: string, transactionId: string): Promise<void> {
    try {
      const tx = await this.prisma.transaction.findUnique({
        where: { id: transactionId },
        include: { category: true },
      });
      if (!tx) return;

      const provider = await this.getProvider(userId);
      const memories = await this.prisma.aIMemory.findMany({
        where: { userId, type: { in: ['HABIT', 'FINANCIAL_PROFILE', 'PROFILE'] } },
        take: 5,
      });
      const userContext = memories.map((m) => m.value).join('; ');

      const prompt = buildTransactionAnalysisPrompt({
        amount: Number(tx.amount),
        title: tx.title,
        merchant: tx.merchant || undefined,
        date: dayjs(tx.date).format('YYYY-MM-DD HH:mm'),
        userContext,
      });

      const response = await provider.complete([{ role: 'user', content: prompt }], {
        temperature: 0.3,
      });

      const analysis = JSON.parse(response);

      await this.prisma.transaction.update({
        where: { id: transactionId },
        data: {
          aiAnalysis: analysis.shortInsight,
          aiConfidence: analysis.confidence,
          emotionTag: analysis.emotionTag,
          isImpulsive: analysis.isImpulsive,
          impulsiveReason: analysis.impulsiveReason,
          tags: JSON.stringify(analysis.tags || []),
        },
      });

      // Update AI category if not set
      if (!tx.categoryId && analysis.categoryCode) {
        const category = await this.prisma.category.findFirst({
          where: { userId, name: analysis.category },
        });
        if (category) {
          await this.prisma.transaction.update({
            where: { id: transactionId },
            data: { categoryId: category.id },
          });
        }
      }
    } catch (err) {
      this.logger.error(`Transaction analysis failed: ${err.message}`);
    }
  }

  // ==================== OCR ====================

  async processOcrReceipt(userId: string, imageUrl: string): Promise<any> {
    const provider = await this.getProvider(userId);
    const prompt = `请识别这张小票图片并提取消费信息，返回JSON格式：
{
  "title": "消费描述",
  "amount": 金额数字,
  "merchant": "商家名称",
  "date": "YYYY-MM-DD格式日期",
  "items": [{"name": "商品名", "price": 价格}],
  "category": "建议分类"
}
图片URL：${imageUrl}`;

    const response = await provider.complete([{ role: 'user', content: prompt }]);
    try {
      return JSON.parse(response);
    } catch {
      return { raw: response };
    }
  }

  // ==================== Daily Summary ====================

  async generateDailySummary(userId: string, date?: string): Promise<string> {
    const targetDate = date ? dayjs(date) : dayjs();
    const start = targetDate.startOf('day').toDate();
    const end = targetDate.endOf('day').toDate();

    const transactions = await this.prisma.transaction.findMany({
      where: { userId, date: { gte: start, lte: end } },
      include: { category: true },
    });

    const totalExpense = transactions.filter((t) => t.type === 'EXPENSE').reduce((s, t) => s + Number(t.amount), 0);
    const totalIncome = transactions.filter((t) => t.type === 'INCOME').reduce((s, t) => s + Number(t.amount), 0);

    const budgets = await this.prisma.budget.findMany({ where: { userId, isActive: true } });
    const budgetStatus = budgets.length > 0
      ? budgets.map((b) => `${b.name}: ${((Number(b.spent) / Number(b.amount)) * 100).toFixed(0)}%`).join(', ')
      : '未设置预算';

    const context = await this.buildUserContext(userId);
    const provider = await this.getProvider(userId);

    const prompt = buildDailySummaryPrompt({
      date: targetDate.format('YYYY年MM月DD日'),
      transactions: transactions.map((t) => ({
        title: t.title, amount: Number(t.amount), type: t.type, category: t.category?.name || '未分类',
      })),
      totalExpense, totalIncome, budgetStatus,
      userContext: context.userProfile + '\n' + context.financialSummary,
    });

    const summary = await provider.complete([{ role: 'user', content: prompt }], { temperature: 0.7 });

    // Save to reminders/reports
    await this.prisma.report.upsert({
      where: { userId_type_period: { userId, type: 'DAILY', period: targetDate.format('YYYY-MM-DD') } },
      create: {
        userId, type: 'DAILY', period: targetDate.format('YYYY-MM-DD'),
        title: `${targetDate.format('MM月DD日')}财务日报`,
        data: JSON.stringify({ transactions: transactions.length, expense: totalExpense, income: totalIncome }),
        aiInsights: summary,
      },
      update: { aiInsights: summary, data: JSON.stringify({ transactions: transactions.length, expense: totalExpense, income: totalIncome }) },
    });

    return summary;
  }

  // ==================== Memory Management ====================

  private async extractAndSaveMemories(
    userId: string, userMessage: string, aiResponse: string
  ): Promise<void> {
    try {
      const provider = await this.getProvider(userId);
      const extractPrompt = `分析以下对话，提取重要的用户财务信息，返回JSON数组（如无重要信息返回空数组[]）：

用户说：${userMessage}
AI回复：${aiResponse}

请提取以下类型的信息（如果有的话）：
- 收入信息（金额、来源、频率）
- 固定支出（房租、车贷、房贷等）
- 财务目标
- 消费习惯特征
- 家庭情况
- 风险偏好

返回格式（每条信息一个对象）：
[
  {
    "type": "FINANCIAL_PROFILE|GOAL|HABIT|INCOME_SOURCE|FIXED_EXPENSE|PREFERENCE|RELATIONSHIP",
    "key": "唯一标识符（如: monthly_salary, rent_expense）",
    "value": "完整信息",
    "summary": "10字以内摘要",
    "importance": 1-10
  }
]

只返回JSON，不要其他内容。如果没有有价值的信息，返回 []`;

      const response = await provider.complete([{ role: 'user', content: extractPrompt }], {
        temperature: 0.2,
      });

      const memories: Array<{
        type: string; key: string; value: string; summary: string; importance: number;
      }> = JSON.parse(response);

      for (const mem of memories) {
        await this.prisma.aIMemory.upsert({
          where: { userId_key: { userId, key: mem.key } },
          create: {
            userId, type: mem.type as any, key: mem.key,
            value: mem.value, summary: mem.summary, importance: mem.importance,
          },
          update: {
            value: mem.value, summary: mem.summary,
            importance: mem.importance, lastAccessed: new Date(), accessCount: { increment: 1 },
          },
        });
      }
    } catch (err) {
      this.logger.warn(`Memory extraction failed: ${err.message}`);
    }
  }

  // ==================== Conversations ====================

  async getConversations(userId: string) {
    return this.prisma.aIConversation.findMany({
      where: { userId },
      orderBy: { updatedAt: 'desc' },
      select: { id: true, title: true, messageCount: true, createdAt: true, updatedAt: true },
      take: 50,
    });
  }

  async getConversationMessages(userId: string, conversationId: string) {
    const convo = await this.prisma.aIConversation.findFirst({ where: { id: conversationId, userId } });
    if (!convo) return null;
    return this.prisma.aIMessage.findMany({
      where: { conversationId },
      orderBy: { createdAt: 'asc' },
    });
  }

  async getMemories(userId: string) {
    return this.prisma.aIMemory.findMany({
      where: { userId },
      orderBy: [{ importance: 'desc' }, { updatedAt: 'desc' }],
    });
  }

  async getDashboardInsight(userId: string): Promise<string> {
    const context = await this.buildUserContext(userId);
    const provider = await this.getProvider(userId);

    const prompt = `作为用户的财富教练，请根据以下信息生成一条今日财务洞察（60-80字，温暖、具体、有价值）：

${context.userProfile}
${context.financialSummary}
${context.todayData || '今日暂无记录'}

要求：
- 不要打招呼
- 直接给出有价值的观察或建议
- 具体到数字
- 语气像一个懂你的朋友`;

    return provider.complete([{ role: 'user', content: prompt }], { temperature: 0.8 });
  }
}
