'use client';

import { useQuery } from '@tanstack/react-query';
import { AlertTriangle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { cn, formatMoney } from '@/lib/utils';
import api from '@/lib/api';

export function BudgetStatus() {
  const { data: budgets = [] } = useQuery({
    queryKey: ['budgets-status'],
    queryFn: () => api.get('/stats/budgets/status').then((r) => r.data),
  });

  return (
    <Card className="card-hover">
      <CardHeader>
        <CardTitle className="text-base">预算执行</CardTitle>
      </CardHeader>
      <CardContent>
        {budgets.length === 0 ? (
          <div className="flex h-32 items-center justify-center text-sm text-muted-foreground">
            暂未设置预算
          </div>
        ) : (
          <div className="space-y-4">
            {budgets.slice(0, 5).map((b: any) => (
              <div key={b.id} className="space-y-1.5">
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    {b.categoryIcon && <span>{b.categoryIcon}</span>}
                    <span className={cn('font-medium', b.isOverBudget && 'text-rose-600')}>
                      {b.categoryName || b.name}
                    </span>
                    {b.isAlert && <AlertTriangle size={12} className="text-amber-500" />}
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {formatMoney(b.spent)} / {formatMoney(b.amount)}
                  </span>
                </div>
                <Progress
                  value={Math.min(b.percentage * 100, 100)}
                  className="h-2"
                  indicatorClassName={cn(
                    b.isOverBudget ? 'bg-rose-500' : b.isAlert ? 'bg-amber-500' : 'bg-emerald-500',
                  )}
                />
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
