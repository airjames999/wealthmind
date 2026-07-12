'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  Search, SlidersHorizontal, TrendingUp, TrendingDown,
  ShoppingBag, Utensils, Car, Home, Music, Coffee, Receipt,
  Plus, Upload,
} from 'lucide-react';
import api from '@/lib/api';
import { cn } from '@/lib/utils';
import dayjs from 'dayjs';
import { useUIStore } from '@/store';
import { ImportBillDialog } from '@/components/transactions/import-bill-dialog';

const CATEGORY_ICONS: Record<string, any> = {
  餐饮: Utensils,
  购物: ShoppingBag,
  交通: Car,
  居住: Home,
  娱乐: Music,
  咖啡: Coffee,
};

function formatMoney(n: number) {
  return Math.abs(n).toFixed(2);
}

const FILTERS = [
  { label: '全部', value: '' },
  { label: '支出', value: 'EXPENSE' },
  { label: '收入', value: 'INCOME' },
];

export default function TransactionsPage() {
  const [typeFilter, setTypeFilter] = useState('');
  const [search, setSearch] = useState('');
  const [importOpen, setImportOpen] = useState(false);
  const { setQuickAddOpen, setQuickAddType } = useUIStore();

  const { data, isLoading } = useQuery({
    queryKey: ['transactions', typeFilter, search],
    queryFn: () => {
      const params = new URLSearchParams({ limit: '50' });
      if (typeFilter) params.set('type', typeFilter);
      if (search) params.set('search', search);
      return api.get(`/transactions?${params}`).then((r) => r.data);
    },
  });

  const { data: monthStats } = useQuery({
    queryKey: ['tx-stats', 'month'],
    queryFn: () => api.get('/transactions/stats?period=month').then((r) => r.data),
  });

  const transactions = data?.items || [];

  const grouped = transactions.reduce((acc: Record<string, any[]>, tx: any) => {
    const d = dayjs(tx.date).format('YYYY-MM-DD');
    if (!acc[d]) acc[d] = [];
    acc[d].push(tx);
    return acc;
  }, {});

  const sortedDates = Object.keys(grouped).sort((a, b) => b.localeCompare(a));

  const openExpense = () => { setQuickAddType('EXPENSE'); setQuickAddOpen(true); };
  const openIncome = () => { setQuickAddType('INCOME'); setQuickAddOpen(true); };

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="glass-nav sticky top-0 z-40 px-5 py-4">
        <div className="flex items-center justify-between mb-3">
          <h1 className="text-lg font-bold text-slate-900">账单明细</h1>
          <button
            onClick={() => setImportOpen(true)}
            className="flex items-center gap-1.5 h-9 px-3 rounded-xl border border-slate-200 bg-white text-slate-600 text-xs font-medium hover:bg-slate-50 transition-colors"
          >
            <Upload className="w-3.5 h-3.5" />
            导入账单
          </button>
        </div>
        {/* Search */}
        <div className="relative mb-3">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="搜索交易..."
            className="w-full h-10 bg-white border border-slate-200 rounded-xl pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
          />
        </div>
        {/* Type filter */}
        <div className="flex gap-2">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              onClick={() => setTypeFilter(f.value)}
              className={cn(
                'px-4 py-1.5 rounded-full text-xs font-medium transition-all',
                typeFilter === f.value
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-white text-slate-500 border border-slate-200 hover:border-blue-300',
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </header>

      {/* Month summary banner */}
      {monthStats && (
        <div className="mx-5 my-4">
          <div
            className="rounded-2xl p-5 text-white"
            style={{ background: 'linear-gradient(135deg, #1d4ed8 0%, #2563EB 50%, #3B82F6 100%)' }}
          >
            <div className="text-sm text-blue-100 mb-3 font-medium">
              {dayjs().format('YYYY年M月')}
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <div className="text-blue-200 text-xs mb-1">收入</div>
                <div className="text-xl font-bold tabular">¥{formatMoney(monthStats.income || 0)}</div>
              </div>
              <div>
                <div className="text-blue-200 text-xs mb-1">支出</div>
                <div className="text-xl font-bold tabular">¥{formatMoney(monthStats.expense || 0)}</div>
              </div>
              <div>
                <div className="text-blue-200 text-xs mb-1">结余</div>
                <div className={cn(
                  'text-xl font-bold tabular',
                  (monthStats.net || 0) >= 0 ? 'text-emerald-300' : 'text-red-300',
                )}>
                  {(monthStats.net || 0) >= 0 ? '+' : '-'}¥{formatMoney(Math.abs(monthStats.net || 0))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Quick add entry strip */}
      <div className="mx-5 mb-4 grid grid-cols-2 gap-3">
        <button
          onClick={openExpense}
          className="flex items-center justify-center gap-2 h-12 rounded-2xl bg-rose-500 text-white font-semibold shadow-lg shadow-rose-500/30 hover:bg-rose-600 active:scale-95 transition-all"
        >
          <Plus className="w-5 h-5" />
          记支出
        </button>
        <button
          onClick={openIncome}
          className="flex items-center justify-center gap-2 h-12 rounded-2xl bg-emerald-500 text-white font-semibold shadow-lg shadow-emerald-500/30 hover:bg-emerald-600 active:scale-95 transition-all"
        >
          <Plus className="w-5 h-5" />
          记收入
        </button>
      </div>

      {/* Import hint (only when empty) */}
      {!isLoading && sortedDates.length === 0 && !search && !typeFilter && (
        <div className="mx-5 mb-4">
          <button
            onClick={() => setImportOpen(true)}
            className="w-full flex items-center gap-3 p-4 rounded-2xl border-2 border-dashed border-slate-200 hover:border-blue-300 hover:bg-blue-50 transition-all group"
          >
            <div className="w-10 h-10 rounded-xl bg-slate-100 group-hover:bg-blue-100 flex items-center justify-center transition-colors">
              <Upload className="w-5 h-5 text-slate-400 group-hover:text-blue-500" />
            </div>
            <div className="text-left">
              <div className="text-sm font-semibold text-slate-700 group-hover:text-blue-700">导入历史账单</div>
              <div className="text-xs text-slate-400">支持微信、支付宝 CSV 账单一键导入</div>
            </div>
          </button>
        </div>
      )}

      {/* Transaction list */}
      <div className="px-5 pb-32 space-y-1">
        {isLoading ? (
          Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="card-base p-4 animate-pulse">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-slate-100" />
                <div className="flex-1 space-y-2">
                  <div className="h-3.5 bg-slate-100 rounded-full w-1/3" />
                  <div className="h-3 bg-slate-100 rounded-full w-1/4" />
                </div>
                <div className="h-4 bg-slate-100 rounded-full w-16" />
              </div>
            </div>
          ))
        ) : sortedDates.length === 0 ? (
          <div className="py-16 flex flex-col items-center gap-3 text-slate-300">
            <Receipt className="w-12 h-12" />
            <span className="text-sm">暂无交易记录</span>
          </div>
        ) : (
          sortedDates.map((date) => {
            const txs = grouped[date];
            const dayIncome = txs
              .filter((t: any) => t.type === 'INCOME')
              .reduce((s: number, t: any) => s + Number(t.amount), 0);
            const dayExpense = txs
              .filter((t: any) => t.type === 'EXPENSE')
              .reduce((s: number, t: any) => s + Number(t.amount), 0);
            const dayNet = dayIncome - dayExpense;
            const today = dayjs().format('YYYY-MM-DD');
            const yesterday = dayjs().subtract(1, 'day').format('YYYY-MM-DD');
            const isToday = date === today;
            const isYesterday = date === yesterday;

            return (
              <div key={date}>
                {/* Date header */}
                <div className="flex items-center justify-between py-2.5 px-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-slate-900">
                      {isToday ? '今天' : isYesterday ? '昨天' : dayjs(date).format('M月D日')}
                    </span>
                    {!isToday && !isYesterday && (
                      <span className="text-xs text-slate-400">{dayjs(date).format('ddd')}</span>
                    )}
                  </div>
                  <span className={cn(
                    'text-xs font-semibold tabular',
                    dayNet >= 0 ? 'text-emerald-600' : 'text-rose-500',
                  )}>
                    {dayNet >= 0 ? '+' : '-'}¥{formatMoney(Math.abs(dayNet))}
                  </span>
                </div>

                {/* Transactions */}
                <div className="card-base overflow-hidden">
                  {txs.map((tx: any, idx: number) => {
                    const isIncome = tx.type === 'INCOME';
                    const CatIcon = CATEGORY_ICONS[tx.category?.name] || (isIncome ? TrendingUp : ShoppingBag);
                    return (
                      <motion.div
                        key={tx.id}
                        whileHover={{ backgroundColor: '#F8FAFC' }}
                        className={cn(
                          'flex items-center gap-3.5 px-4 py-3.5 cursor-pointer',
                          idx < txs.length - 1 && 'border-b border-slate-50',
                        )}
                      >
                        <div className={cn(
                          'w-10 h-10 rounded-xl flex items-center justify-center shrink-0',
                          isIncome ? 'bg-emerald-50' : 'bg-slate-50',
                        )}>
                          <CatIcon className={cn(
                            'w-[18px] h-[18px]',
                            isIncome ? 'text-emerald-600' : 'text-slate-500',
                          )} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-medium text-slate-900 truncate">{tx.title}</div>
                          <div className="flex items-center gap-1.5 mt-0.5">
                            <span className="text-xs text-slate-400">{tx.category?.name || '未分类'}</span>
                            {tx.merchant && (
                              <>
                                <span className="text-slate-200">·</span>
                                <span className="text-xs text-slate-400 truncate">{tx.merchant}</span>
                              </>
                            )}
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <div className={cn(
                            'text-sm font-semibold tabular',
                            isIncome ? 'text-emerald-600' : 'text-slate-900',
                          )}>
                            {isIncome ? '+' : '-'}¥{formatMoney(Number(tx.amount))}
                          </div>
                          <div className="text-[11px] text-slate-400 mt-0.5">
                            {dayjs(tx.date).format('HH:mm')}
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Import dialog */}
      <ImportBillDialog open={importOpen} onOpenChange={setImportOpen} />
    </div>
  );
}
