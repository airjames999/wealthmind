'use client';

import { PieChart, Pie, Cell } from 'recharts';

const PIE_COLORS = ['#2563EB', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899', '#06B6D4'];

interface CategoryItem {
  name: string;
  amount: number;
  categoryId?: string;
}

interface CategoryChartProps {
  data: CategoryItem[];
}

export function CategoryChart({ data }: CategoryChartProps) {
  const top = data.slice(0, 5);
  const total = top.reduce((s, c) => s + c.amount, 0);

  return (
    <div className="card-base p-5">
      <div className="font-semibold text-slate-900 mb-1">消费分布</div>
      <div className="text-slate-400 text-xs mb-4">本月分类</div>

      {top.length > 0 ? (
        <div className="flex items-center gap-3">
          <PieChart width={100} height={100}>
            <Pie
              data={top}
              dataKey="amount"
              cx={50}
              cy={50}
              innerRadius={28}
              outerRadius={46}
              strokeWidth={0}
            >
              {top.map((_, i) => (
                <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
              ))}
            </Pie>
          </PieChart>
          <div className="flex-1 space-y-2 min-w-0">
            {top.map((cat, i) => (
              <div key={cat.categoryId || i} className="flex items-center gap-2">
                <div
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ background: PIE_COLORS[i % PIE_COLORS.length] }}
                />
                <span className="text-xs text-slate-600 flex-1 truncate">{cat.name}</span>
                <span className="text-xs font-medium text-slate-900 tabular shrink-0">
                  {total > 0 ? (cat.amount / total * 100).toFixed(0) : 0}%
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="h-[120px] flex items-center justify-center text-slate-300 text-sm">暂无数据</div>
      )}
    </div>
  );
}
