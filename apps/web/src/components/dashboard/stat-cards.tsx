'use client';

import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, ArrowLeftRight, Wallet } from 'lucide-react';
import { cn } from '@/lib/utils';

function formatMoney(n: number) {
  if (Math.abs(n) >= 10000) return `${(n / 10000).toFixed(1)}万`;
  return Math.abs(n).toFixed(2);
}

interface StatCardProps {
  icon: React.ElementType;
  label: string;
  value: number;
  change?: number;
  color: string;
  bg: string;
}

function StatCard({ icon: Icon, label, value, change, color, bg }: StatCardProps) {
  const isPositive = (change ?? 0) >= 0;
  return (
    <motion.div
      whileHover={{ y: -2, boxShadow: '0 8px 32px rgba(0,0,0,0.10)' }}
      className="card-base p-5 flex-1"
    >
      <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center mb-4', bg)}>
        <Icon className={cn('w-5 h-5', color)} />
      </div>
      <div className="text-slate-500 text-xs font-medium mb-1">{label}</div>
      <div className="text-slate-900 text-2xl font-bold tabular tracking-tight">
        {value < 0 ? '-' : ''}¥{formatMoney(value)}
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

interface StatCardsProps {
  income: number;
  expense: number;
  net: number;
  totalBalance: number;
  expenseChangeRate?: number;
}

export function StatCards({ income, expense, net, totalBalance, expenseChangeRate }: StatCardsProps) {
  const cards = [
    {
      icon: TrendingUp,
      label: '本月收入',
      value: income,
      color: 'text-blue-600',
      bg: 'bg-blue-50',
      change: undefined,
    },
    {
      icon: TrendingDown,
      label: '本月支出',
      value: expense,
      color: 'text-red-500',
      bg: 'bg-red-50',
      change: expenseChangeRate,
    },
    {
      icon: ArrowLeftRight,
      label: '净现金流',
      value: net,
      color: net >= 0 ? 'text-emerald-600' : 'text-red-500',
      bg: net >= 0 ? 'bg-emerald-50' : 'bg-red-50',
      change: undefined,
    },
    {
      icon: Wallet,
      label: '账户余额',
      value: totalBalance,
      color: 'text-violet-600',
      bg: 'bg-violet-50',
      change: undefined,
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {cards.map((card) => (
        <StatCard key={card.label} {...card} />
      ))}
    </div>
  );
}
