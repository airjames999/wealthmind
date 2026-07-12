'use client';

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatMoney } from '@/lib/utils';

const DEFAULT_COLORS = [
  '#22c55e', '#3b82f6', '#f97316', '#ec4899', '#8b5cf6',
  '#06b6d4', '#f59e0b', '#14b8a6', '#ef4444', '#6366f1',
];

interface CategoryData {
  name: string;
  amount: number;
  percentage: number;
  color?: string;
  icon?: string;
}

export function CategoryPieChart({ data }: { data: CategoryData[] }) {
  const topData = data.slice(0, 8);

  const CustomTooltip = ({ active, payload }: any) => {
    if (!active || !payload?.length) return null;
    const item = payload[0];
    return (
      <div className="rounded-xl border bg-background/95 backdrop-blur-sm shadow-lg p-3 text-sm">
        <p className="font-medium">{item.name}</p>
        <p className="text-muted-foreground">{formatMoney(item.value)}</p>
        <p className="text-muted-foreground">{(item.payload.percentage * 100).toFixed(1)}%</p>
      </div>
    );
  };

  return (
    <Card className="card-hover h-full">
      <CardHeader>
        <CardTitle className="text-base">本月支出分布</CardTitle>
      </CardHeader>
      <CardContent>
        {data.length === 0 ? (
          <div className="flex h-[220px] items-center justify-center text-sm text-muted-foreground">
            本月暂无支出记录
          </div>
        ) : (
          <div className="space-y-4">
            <ResponsiveContainer width="100%" height={160}>
              <PieChart>
                <Pie
                  data={topData}
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={70}
                  paddingAngle={2}
                  dataKey="amount"
                >
                  {topData.map((entry, index) => (
                    <Cell key={index} fill={entry.color || DEFAULT_COLORS[index % DEFAULT_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-1.5">
              {topData.slice(0, 5).map((item, index) => (
                <div key={index} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2 w-2 rounded-full shrink-0"
                      style={{ backgroundColor: item.color || DEFAULT_COLORS[index % DEFAULT_COLORS.length] }}
                    />
                    <span className="text-muted-foreground">{item.icon} {item.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-muted-foreground">{(item.percentage * 100).toFixed(0)}%</span>
                    <span className="font-medium w-20 text-right">{formatMoney(item.amount)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
