'use client';

import Link from 'next/link';
import { Target, ChevronRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { cn, formatMoney } from '@/lib/utils';

interface Goal {
  id: string;
  name: string;
  emoji?: string;
  color?: string;
  target: number;
  current: number;
  progress: number;
  deadline?: string;
}

export function GoalsProgress({ goals }: { goals: Goal[] }) {
  return (
    <Card className="card-hover">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-base">储蓄目标</CardTitle>
        <Link href="/goals">
          <Button variant="ghost" size="sm" className="gap-1 text-xs h-7">
            查看全部 <ChevronRight size={12} />
          </Button>
        </Link>
      </CardHeader>
      <CardContent>
        {goals.length === 0 ? (
          <div className="flex h-32 flex-col items-center justify-center gap-2 text-sm text-muted-foreground">
            <Target size={24} className="opacity-40" />
            <p>还没有设置目标</p>
            <Link href="/goals">
              <Button size="sm" variant="outline">设置我的第一个目标</Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {goals.map((goal) => (
              <div key={goal.id} className="space-y-1.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium flex items-center gap-1.5">
                    {goal.emoji && <span>{goal.emoji}</span>}
                    {goal.name}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {formatMoney(goal.current)} / {formatMoney(goal.target)}
                  </span>
                </div>
                <Progress
                  value={goal.progress * 100}
                  className="h-2"
                  indicatorClassName="transition-all duration-500"
                  style={{ '--indicator-color': goal.color || '#22c55e' } as any}
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>{(goal.progress * 100).toFixed(0)}% 完成</span>
                  {goal.deadline && (
                    <span>截止 {new Date(goal.deadline).toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' })}</span>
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
