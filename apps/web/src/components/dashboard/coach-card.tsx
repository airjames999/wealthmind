'use client';

import Link from 'next/link';
import { Sparkles, MessageCircle, BarChart3 } from 'lucide-react';

interface CoachCardProps {
  streak?: number;
}

export function CoachCard({ streak = 0 }: CoachCardProps) {
  return (
    <div
      className="relative card-base p-6 overflow-hidden"
      style={{ background: 'linear-gradient(135deg, #EFF6FF 0%, #F0FDF4 100%)' }}
    >
      <div className="absolute top-0 right-0 w-48 h-48 rounded-full bg-blue-100/50 -translate-y-1/2 translate-x-1/4 blur-3xl" />
      <div className="relative flex items-start gap-4">
        <div className="shrink-0">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center shadow-lg shadow-blue-200">
            <Sparkles className="w-7 h-7 text-white" />
          </div>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-sm font-semibold text-slate-900">WealthMind AI</span>
            <span className="text-[10px] bg-blue-100 text-blue-600 font-medium px-2 py-0.5 rounded-full">你的财富教练</span>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed mb-4">
            {streak > 0
              ? `你已经连续记账 ${streak} 天了，这个习惯非常棒！下一步建议设置一个月度储蓄目标，让钱为你工作。`
              : '你好！我是你的 AI 财富教练。告诉我你的财务目标，我来帮你制定最优方案。'}
          </p>
          <div className="flex items-center gap-3">
            <Link
              href="/coach"
              className="flex items-center gap-1.5 bg-blue-600 text-white text-xs font-medium px-4 py-2 rounded-xl hover:bg-blue-700 transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              开始对话
            </Link>
            <Link
              href="/analytics"
              className="flex items-center gap-1.5 bg-white text-slate-600 text-xs font-medium px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors"
            >
              <BarChart3 className="w-3.5 h-3.5" />
              查看分析
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
