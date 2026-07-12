'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { ArrowUpRight, ArrowDownLeft, ChevronRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { cn, formatMoney } from '@/lib/utils';
import api from '@/lib/api';
import dayjs from 'dayjs';

export function RecentTransactions() {
  const { data, isLoading } = useQuery({
    queryKey: ['recent-transactions'],
    queryFn: () => api.get('/transactions?limit=8').then((r) => r.data),
  });

  const transactions = data?.items || [];

  return (
    <Card className="card-hover">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-base">最近交易</CardTitle>
        <Link href="/transactions">
          <Button variant="ghost" size="sm" className="gap-1 text-xs h-7">
            全部 <ChevronRight size={12} />
          </Button>
        </Link>
      </CardHeader>
      <CardContent className="p-0">
        {isLoading ? (
          <div className="px-6 space-y-3 py-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3">
                <Skeleton className="h-9 w-9 rounded-full" />
                <div className="flex-1 space-y-1">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-20" />
                </div>
                <Skeleton className="h-4 w-16" />
              </div>
            ))}
          </div>
        ) : transactions.length === 0 ? (
          <div className="py-8 text-center text-sm text-muted-foreground">暂无交易记录</div>
        ) : (
          <div className="divide-y">
            {transactions.map((tx: any) => (
              <div key={tx.id} className="flex items-center gap-3 px-6 py-3 hover:bg-accent/50 transition-colors">
                <div className={cn(
                  'flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm',
                  tx.type === 'INCOME'
                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                    : 'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400',
                )}>
                  {tx.category?.icon || (tx.type === 'INCOME' ? '💰' : '💸')}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="truncate text-sm font-medium">{tx.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {tx.category?.name || '未分类'} · {dayjs(tx.date).format('MM/DD HH:mm')}
                  </p>
                </div>
                <div className="text-right">
                  <p className={cn('text-sm font-semibold', tx.type === 'INCOME' ? 'money-positive' : 'money-negative')}>
                    {tx.type === 'INCOME' ? '+' : '-'}{formatMoney(tx.amount)}
                  </p>
                  {tx.aiAnalysis && (
                    <p className="text-xs text-muted-foreground truncate max-w-[100px]">{tx.aiAnalysis}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
