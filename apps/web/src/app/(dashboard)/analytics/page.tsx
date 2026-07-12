'use client';

import { useQuery } from '@tanstack/react-query';
import { BarChart3, TrendingDown, TrendingUp, Minus } from 'lucide-react';
import api from '@/lib/api';
import { cn } from '@/lib/utils';
import dayjs from 'dayjs';

function formatMoney(n: number) {
  return Math.abs(n).toFixed(2);
}

const MONTH_LABELS = ['1月','2月','3月','4月','5月','6月','7月','8月','9月','10月','11月','12月'];

export default function AnalyticsPage() {
  const { data: stats } = useQuery({
    queryKey: ['tx-stats', 'month'],
    queryFn: () => api.get('/transactions/stats?period=month').then((r) => r.data),
  });

  const { data: cashflow } = useQuery({
    queryKey: ['stats-cashflow'],
    queryFn: () => api.get('/stats/cashflow').then((r) => r.data).catch(() => null),
  });

  const { data: categories } = useQuery({
    queryKey: ['stats-categories'],
    queryFn: () => api.get('/stats/categories').then((r) => r.data).catch(() => null),
  });

  const catList: any[] = Array.isArray(categories) ? categories : (categories?.expense || []);

  const maxCat = catList.length > 0 ? Math.max(...catList.map((c: any) => Number(c.total || c.amount || 0))) : 1;

  return (
    <div className="min-h-screen">
      <header className="glass-nav sticky top-0 z-40 px-5 py-4">
        <h1 className="text-lg font-bold text-slate-900">财务分析</h1>
        <p className="text-xs text-slate-400 mt-0.5">{dayjs().format('YYYY年M月')} 概览</p>
      </header>

      <div className="px-5 py-4 space-y-4 pb-24">
        {/* Month summary cards */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: '本月收入', value: stats?.income || 0, icon: TrendingUp, color: 'text-emerald-600', bg: 'bg-emerald-50' },
            { label: '本月支出', value: stats?.expense || 0, icon: TrendingDown, color: 'text-rose-500', bg: 'bg-rose-50' },
            { label: '本月结余', value: stats?.net || 0, icon: Minus, color: (stats?.net || 0) >= 0 ? 'text-blue-600' : 'text-rose-500', bg: 'bg-blue-50' },
          ].map((item) => (
            <div key={item.label} className="card-base p-4">
              <div className={cn('w-8 h-8 rounded-xl flex items-center justify-center mb-3', item.bg)}>
                <item.icon className={cn('w-4 h-4', item.color)} />
              </div>
              <div className={cn('text-base font-bold tabular', item.color)}>
                ¥{formatMoney(item.value)}
              </div>
              <div className="text-xs text-slate-400 mt-0.5">{item.label}</div>
            </div>
          ))}
        </div>

        {/* Saving rate */}
        {stats && stats.income > 0 && (
          <div className="card-base p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-semibold text-slate-900">储蓄率</span>
              <span className="text-sm font-bold text-blue-600">
                {Math.max(0, Math.round(((stats.income - stats.expense) / stats.income) * 100))}%
              </span>
            </div>
            <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-500 rounded-full transition-all"
                style={{ width: `${Math.min(100, Math.max(0, ((stats.income - stats.expense) / stats.income) * 100))}%` }}
              />
            </div>
            <p className="text-xs text-slate-400 mt-2">每赚 ¥100 存下 ¥{Math.max(0, Math.round(((stats.income - stats.expense) / stats.income) * 100))} 元</p>
          </div>
        )}

        {/* Category breakdown */}
        {catList.length > 0 && (
          <div className="card-base p-5">
            <h2 className="text-sm font-semibold text-slate-900 mb-4">支出分类</h2>
            <div className="space-y-3">
              {catList.slice(0, 8).map((cat: any, i: number) => {
                const amount = Number(cat.total || cat.amount || 0);
                const pct = maxCat > 0 ? (amount / maxCat) * 100 : 0;
                return (
                  <div key={i}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs text-slate-600 font-medium">
                        {cat.icon ? `${cat.icon} ` : ''}{cat.name || cat.category}
                      </span>
                      <span className="text-xs font-semibold text-slate-800 tabular">¥{formatMoney(amount)}</span>
                    </div>
                    <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{ width: `${pct}%`, background: cat.color || '#6366f1' }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Empty state */}
        {!stats && catList.length === 0 && (
          <div className="py-20 flex flex-col items-center gap-3 text-slate-300">
            <BarChart3 className="w-14 h-14" />
            <span className="text-sm">记录更多账单，分析图表将自动生成</span>
          </div>
        )}
      </div>
    </div>
  );
}
