'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { TrendingUp, ShoppingBag, Coffee, Utensils, Car, Home, Music, ArrowLeftRight, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import dayjs from 'dayjs';

const CATEGORY_ICONS: Record<string, React.ElementType> = {
  餐饮: Utensils,
  购物: ShoppingBag,
  交通: Car,
  居住: Home,
  娱乐: Music,
  咖啡: Coffee,
};

interface Transaction {
  id: string;
  title: string;
  type: 'INCOME' | 'EXPENSE' | 'TRANSFER';
  amount: number | string;
  date: string;
  category?: { name: string };
}

interface RecentTxProps {
  transactions: Transaction[];
}

export function RecentTx({ transactions }: RecentTxProps) {
  return (
    <div className="card-base overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-slate-50">
        <span className="font-semibold text-slate-900">最近交易</span>
        <Link href="/transactions" className="flex items-center gap-1 text-blue-600 text-xs font-medium hover:text-blue-700">
          全部 <ChevronRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {transactions.length === 0 ? (
        <div className="py-12 flex flex-col items-center gap-3 text-slate-300">
          <ArrowLeftRight className="w-10 h-10" />
          <span className="text-sm">还没有交易记录</span>
        </div>
      ) : (
        <div className="divide-y divide-slate-50">
          {transactions.map((tx) => {
            const isIncome = tx.type === 'INCOME';
            const CategoryIcon = CATEGORY_ICONS[tx.category?.name || ''] || (isIncome ? TrendingUp : ShoppingBag);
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
    </div>
  );
}
