'use client';

import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import Link from 'next/link';
import api from '@/lib/api';
import { useAuthStore } from '@/store';
import {
  TrendingUp, TrendingDown, Wallet, ArrowLeftRight,
  Bell, ChevronRight, Flame, MessageCircle, BarChart3,
  Coffee, ShoppingBag, Home, Car, Utensils, Music,
  Sparkles, Star,
} from 'lucide-react';
import {
  XAxis, YAxis, Tooltip, ResponsiveContainer,
  Area, AreaChart, PieChart, Pie, Cell,
} from 'recharts';
import { cn } from '@/lib/utils';
import dayjs from 'dayjs';

function formatMoney(n: number) {
  if (Math.abs(n) >= 10000) return `${(n / 10000).toFixed(1)}万`;
  return n.toFixed(2);
}

function greeting() {
  const h = new Date().getHours();
  if (h < 6) return '深夜好';
  if (h < 11) return '早上好';
  if (h < 14) return '中午好';
  if (h < 18) return '下午好';
  return '晚上好';
}

const PIE_COLORS = ['#2563EB', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899', '#06B6D4'];

const CATEGORY_ICONS: Record<string, any> = {
  餐饮: Utensils,
  购物: ShoppingBag,
  交通: Car,
  居住: Home,
  娱乐: Music,
  咖啡: Coffee,
};

const fadeUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
};

function StatCard({ icon: Icon, label, value, change, color, bg }: {
  icon: any;
  label: string;
  value: number;
  change?: number;
  color: string;
  bg: string;
}) {
  const isPositive = (change ?? 0) >= 0;
  return (
    <motion.div
      whileHover={{ y: -2, boxShadow: '0 8px 32px rgba(0,0,0,0.10)' }}
      className="card-base p-5 min-w-[160px] flex-1"
    >
      <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center mb-4', bg)}>
        <Icon className={cn('w-5 h-5', color)} />
      </div>
      <div className="text-slate-500 text-xs font-medium mb-1">{label}</div>
      <div className="text-slate-900 text-2xl font-bold tabular tracking-tight">
        {value < 0 ? '-' : ''}¥{formatMoney(Math.abs(value))}
      </div>
      {change !== undefined && (
        <div className={cn(
          'flex items-center gap-1 mt-2 text-xs font-medium',
          isPositive ? 'text-emerald-600' : 'text-red-500',
        )}>
          {isPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
          {isPositive ? '+' : ''}{(change * 100).toFixed(1)}% vs 上月
        </div>
      )}
    </motion.div>
  );
}

function ChartTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-slate-100 rounded-2xl shadow-xl px-4 py-3 text-sm">
      <div className="text-slate-500 mb-2">{label}</div>
      {payload.map((p: any) => (
        <div key={p.name} className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full" style={{ background: p.color }} />
          <span className="text-slate-600">{p.name === 'income' ? '收入' : '支出'}</span>
          <span className="font-semibold ml-auto pl-4">¥{Number(p.value).toFixed(0)}</span>
        </div>
      ))}
    </div>
  );
}

export default function DashboardPage() {
  const user = useAuthStore((s) => s.user);

  const { data: dashboard, isLoading } = useQuery({
    queryKey: ['dashboard'],
    queryFn: () => api.get('/stats/dashboard').then((r) => r.data),
    refetchInterval: 60_000,
  });

  const { data: cashflow } = useQuery({
    queryKey: ['cashflow'],
    queryFn: () => api.get('/stats/cashflow?months=6').then((r) => r.data),
  });

  const { data: categories } = useQuery({
    queryKey: ['categories-breakdown'],
    queryFn: () => api.get('/stats/categories?period=month').then((r) => r.data),
  });

  const { data: transactions } = useQuery({
    queryKey: ['recent-transactions'],
    queryFn: () => api.get('/transactions?limit=5').then((r) => r.data),
  });

  const wealthLevel = dashboard?.wealthLevel;
  const currentMonth = dashboard?.currentMonth || {};
  const streak = wealthLevel?.recordStreak || 0;

  const savingsRate = currentMonth.savingsRate || 0;
  const score = Math.min(100, Math.round(savingsRate * 60 + Math.min(streak, 30) * 1.5 + 10));
  const scoreColor = score >= 80 ? '#10B981' : score >= 60 ? '#F59E0B' : '#EF4444';

  const statCards = [
    {
      icon: TrendingUp,
      label: '本月收入',
      value: currentMonth.income || 0,
      color: 'text-blue-600',
      bg: 'bg-blue-50',
      change: undefined,
    },
    {
      icon: TrendingDown,
      label: '本月支出',
      value: currentMonth.expense || 0,
      color: 'text-red-500',
      bg: 'bg-red-50',
      change: currentMonth.expenseChangeRate,
    },
    {
      icon: ArrowLeftRight,
      label: '净现金流',
      value: currentMonth.net || 0,
      color: (currentMonth.net || 0) >= 0 ? 'text-emerald-600' : 'text-red-500',
      bg: (currentMonth.net || 0) >= 0 ? 'bg-emerald-50' : 'bg-red-50',
      change: undefined,
    },
    {
      icon: Wallet,
      label: '账户余额',
      value: dashboard?.totalBalance || 0,
      color: 'text-violet-600',
      bg: 'bg-violet-50',
      change: undefined,
    },
  ];

  const topCategories = (categories || []).slice(0, 5);
  const totalCatAmount = topCategories.reduce((s: number, c: any) => s + c.amount, 0);
  const recentTxs = transactions?.items || [];

  return (
    <div className="min-h-screen">
      {/* Sticky header */}
      <header className="sticky top-0 z-40 glass-nav">
        <div className="flex items-center justify-between px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center text-white text-sm font-semibold">
              {user?.name?.[0] || 'U'}
            </div>
            <div>
              <div className="text-xs text-slate-400">{greeting()}</div>
              <div className="text-sm font-semibold text-slate-900">{user?.name || '朋友'}</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {wealthLevel && (
              <div className="hidden sm:flex items-center gap-1.5 bg-amber-50 text-amber-600 border border-amber-100 rounded-full px-3 py-1.5">
                <Star className="w-3.5 h-3.5 fill-amber-400 stroke-none" />
                <span className="text-xs font-medium">{wealthLevel.title} Lv.{wealthLevel.level}</span>
              </div>
            )}
            <button className="relative w-9 h-9 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-500 hover:bg-slate-100 transition-colors">
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
            </button>
          </div>
        </div>
      </header>

      <div className="px-5 py-6 max-w-2xl mx-auto md:max-w-none space-y-6">

        {/* Score + Streak */}
        <motion.div
          variants={fadeUp}
          initial="initial"
          animate="animate"
          transition={{ duration: 0.4 }}
          className="card-base p-6"
        >
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <div className="text-slate-500 text-sm mb-1 font-medium">今日财富评分</div>
              <div className="flex items-end gap-3 mb-3">
                <span className="text-6xl font-bold tabular" style={{ color: scoreColor }}>
                  {isLoading ? '--' : score}
                </span>
                <span className="text-slate-400 text-2xl mb-2 font-light">/ 100</span>
              </div>
              <p className="text-slate-600 text-sm leading-relaxed max-w-xs">
                {streak > 0
                  ? `已连续记账 ${streak} 天，保持得很好！坚持记录是理财的第一步。`
                  : '开始记录你的第一笔交易，AI 将为你生成个性化分析。'}
              </p>
            </div>

            <div className="flex flex-col items-center gap-2 ml-6">
              <div className="w-16 h-16 rounded-2xl bg-orange-50 border border-orange-100 flex flex-col items-center justify-center">
                <Flame className="w-6 h-6 text-orange-500 mb-0.5" />
                <span className="text-xl font-bold text-orange-600 tabular leading-none">{streak}</span>
              </div>
              <span className="text-[11px] text-slate-400 font-medium">连续天数</span>
            </div>
          </div>
        </motion.div>

        {/* Stat cards */}
        <motion.div
          variants={fadeUp}
          initial="initial"
          animate="animate"
          transition={{ duration: 0.4, delay: 0.05 }}
        >
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {statCards.map((card) => (
              <StatCard key={card.label} {...card} />
            ))}
          </div>
        </motion.div>

        {/* Charts */}
        <div className="grid md:grid-cols-5 gap-4">
          {/* Cashflow trend */}
          <motion.div
            variants={fadeUp}
            initial="initial"
            animate="animate"
            transition={{ duration: 0.4, delay: 0.1 }}
            className="card-base p-5 md:col-span-3"
          >
            <div className="flex items-center justify-between mb-5">
              <div>
                <div className="font-semibold text-slate-900">收支趋势</div>
                <div className="text-slate-400 text-xs mt-0.5">过去 6 个月</div>
              </div>
              <div className="flex items-center gap-4 text-xs">
                <div className="flex items-center gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                  <span className="text-slate-500">收入</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-red-400" />
                  <span className="text-slate-500">支出</span>
                </div>
              </div>
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={cashflow || []} margin={{ top: 5, right: 5, bottom: 5, left: 0 }}>
                <defs>
                  <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.12} />
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#EF4444" stopOpacity={0.12} />
                    <stop offset="95%" stopColor="#EF4444" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: '#94A3B8', fontSize: 11 }} />
                <YAxis hide />
                <Tooltip content={<ChartTooltip />} />
                <Area type="monotone" dataKey="income" stroke="#2563EB" strokeWidth={2} fill="url(#incomeGrad)" dot={false} />
                <Area type="monotone" dataKey="expense" stroke="#EF4444" strokeWidth={2} fill="url(#expenseGrad)" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Category pie */}
          <motion.div
            variants={fadeUp}
            initial="initial"
            animate="animate"
            transition={{ duration: 0.4, delay: 0.15 }}
            className="card-base p-5 md:col-span-2"
          >
            <div className="font-semibold text-slate-900 mb-1">消费分布</div>
            <div className="text-slate-400 text-xs mb-4">本月分类</div>

            {topCategories.length > 0 ? (
              <div className="flex items-center gap-3">
                <PieChart width={100} height={100}>
                  <Pie
                    data={topCategories}
                    dataKey="amount"
                    cx={50}
                    cy={50}
                    innerRadius={28}
                    outerRadius={46}
                    strokeWidth={0}
                  >
                    {topCategories.map((_: any, i: number) => (
                      <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                </PieChart>
                <div className="flex-1 space-y-2 min-w-0">
                  {topCategories.map((cat: any, i: number) => (
                    <div key={cat.categoryId || i} className="flex items-center gap-2">
                      <div
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ background: PIE_COLORS[i % PIE_COLORS.length] }}
                      />
                      <span className="text-xs text-slate-600 flex-1 truncate">{cat.name}</span>
                      <span className="text-xs font-medium text-slate-900 tabular shrink-0">
                        {totalCatAmount > 0 ? (cat.amount / totalCatAmount * 100).toFixed(0) : 0}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="h-[120px] flex items-center justify-center text-slate-300 text-sm">暂无数据</div>
            )}
          </motion.div>
        </div>

        {/* AI Coach Card */}
        <motion.div
          variants={fadeUp}
          initial="initial"
          animate="animate"
          transition={{ duration: 0.4, delay: 0.2 }}
          className="relative card-base p-6 overflow-hidden"
          style={{ background: 'linear-gradient(135deg, #EFF6FF 0%, #F0FDF4 100%)' }}
        >
          <div className="absolute top-0 right-0 w-48 h-48 rounded-full bg-blue-100/50 -translate-y-1/2 translate-x-1/4 blur-3xl" />
          <div className="relative flex items-start gap-4">
            <div className="shrink-0">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center shadow-lg shadow-blue-200">
                <Sparkles className="w-7 h-7 text-white" />
              </div>
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-sm font-semibold text-slate-900">WealthMind AI</span>
                <span className="text-[10px] bg-blue-100 text-blue-600 font-medium px-2 py-0.5 rounded-full">你的财富教练</span>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed mb-4">
                {streak > 0
                  ? `你已经连续记账 ${streak} 天了，这个习惯非常棒！下一步建议设置一个月度储蓄目标，让钱为你工作。`
                  : '你好！我是你的 AI 财富教练。告诉我你的财务目标，我来帮你制定最优方案。'}
              </p>
              <div className="flex items-center gap-3">
                <Link
                  href="/coach"
                  className="flex items-center gap-1.5 bg-blue-600 text-white text-xs font-medium px-4 py-2 rounded-xl hover:bg-blue-700 transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  开始对话
                </Link>
                <Link
                  href="/analytics"
                  className="flex items-center gap-1.5 bg-white text-slate-600 text-xs font-medium px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors"
                >
                  <BarChart3 className="w-3.5 h-3.5" />
                  查看分析
                </Link>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Recent Transactions */}
        <motion.div
          variants={fadeUp}
          initial="initial"
          animate="animate"
          transition={{ duration: 0.4, delay: 0.25 }}
          className="card-base overflow-hidden"
        >
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-50">
            <span className="font-semibold text-slate-900">最近交易</span>
            <Link href="/transactions" className="flex items-center gap-1 text-blue-600 text-xs font-medium hover:text-blue-700">
              全部 <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {recentTxs.length === 0 ? (
            <div className="py-12 flex flex-col items-center gap-3 text-slate-300">
              <ArrowLeftRight className="w-10 h-10" />
              <span className="text-sm">还没有交易记录</span>
            </div>
          ) : (
            <div className="divide-y divide-slate-50">
              {recentTxs.map((tx: any) => {
                const isIncome = tx.type === 'INCOME';
                const CategoryIcon = CATEGORY_ICONS[tx.category?.name] || (isIncome ? TrendingUp : ShoppingBag);
                return (
                  <motion.div
                    key={tx.id}
                    whileHover={{ backgroundColor: '#F8FAFC' }}
                    className="flex items-center gap-4 px-5 py-3.5 cursor-pointer"
                  >
                    <div className={cn(
                      'w-10 h-10 rounded-xl flex items-center justify-center shrink-0',
                      isIncome ? 'bg-emerald-50' : 'bg-slate-50',
                    )}>
                      <CategoryIcon className={cn('w-[18px] h-[18px]', isIncome ? 'text-emerald-600' : 'text-slate-500')} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-slate-900 truncate">{tx.title}</div>
                      <div className="text-xs text-slate-400 mt-0.5">
                        {tx.category?.name || '未分类'} · {dayjs(tx.date).format('MM/DD HH:mm')}
                      </div>
                    </div>
                    <div className={cn('text-sm font-semibold tabular shrink-0', isIncome ? 'text-emerald-600' : 'text-slate-900')}>
                      {isIncome ? '+' : '-'}¥{Number(tx.amount).toFixed(2)}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </motion.div>

        <div className="h-6" />
      </div>
    </div>
  );
}
