'use client';

import { TrendingUp, TrendingDown } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { cn, formatMoney, formatPercent } from '@/lib/utils';

interface Props {
  income: number;
  expense: number;
  savingsRate: number;
  expenseChange: number;
  isLoading?: boolean;
}

export function MonthlyOverviewCard({ income, expense, savingsRate, expenseChange, isLoading }: Props) {
  const net = income - expense;

  return (
    <Card className="card-hover">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">本月概览</CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-9 w-32" />
            <div className="space-y-2">
              <Skeleton className="h-8" />
              <Skeleton className="h-8" />
            </div>
          </div>
        ) : (
          <>
            <div className={cn('text-3xl font-bold tracking-tight', net >= 0 ? 'money-positive' : 'money-negative')}>
              {net >= 0 ? '+' : ''}{formatMoney(net)}
            </div>
            <p className="mt-0.5 text-xs text-muted-foreground">
              储蓄率 <span className={cn('font-medium', savingsRate >= 0.2 ? 'text-emerald-600' : 'text-amber-600')}>
                {formatPercent(savingsRate)}
              </span>
            </p>
            <div className="mt-4 space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  收入
                </span>
                <span className="font-medium money-positive">{formatMoney(income)}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-rose-500" />
                  支出
                </span>
                <div className="flex items-center gap-1.5">
                  <span className="font-medium money-negative">{formatMoney(expense)}</span>
                  {expenseChange !== 0 && (
                    <span className={cn('text-xs flex items-center', expenseChange > 0 ? 'text-rose-500' : 'text-emerald-500')}>
                      {expenseChange > 0 ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
                      {formatPercent(Math.abs(expenseChange))}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
