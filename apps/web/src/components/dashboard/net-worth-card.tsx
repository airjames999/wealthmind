'use client';

import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { cn, formatMoney } from '@/lib/utils';

interface Props {
  netWorth: number;
  totalAssets: number;
  totalLiabilities: number;
  isLoading?: boolean;
}

export function NetWorthCard({ netWorth, totalAssets, totalLiabilities, isLoading }: Props) {
  return (
    <Card className="card-hover">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">净资产</CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-9 w-40" />
            <div className="grid grid-cols-2 gap-2">
              <Skeleton className="h-12 rounded-xl" />
              <Skeleton className="h-12 rounded-xl" />
            </div>
          </div>
        ) : (
          <>
            <div className={cn('text-3xl font-bold tracking-tight', netWorth >= 0 ? 'money-positive' : 'money-negative')}>
              {formatMoney(netWorth)}
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/30 p-3">
                <p className="text-xs text-muted-foreground">总资产</p>
                <p className="mt-1 text-sm font-semibold money-positive">{formatMoney(totalAssets)}</p>
              </div>
              <div className="rounded-xl bg-rose-50 dark:bg-rose-950/30 p-3">
                <p className="text-xs text-muted-foreground">总负债</p>
                <p className="mt-1 text-sm font-semibold money-negative">{formatMoney(totalLiabilities)}</p>
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
