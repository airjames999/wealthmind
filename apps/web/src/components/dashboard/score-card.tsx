'use client';

import { motion } from 'framer-motion';
import { Flame } from 'lucide-react';

interface ScoreCardProps {
  score: number;
  streak: number;
  isLoading?: boolean;
}

export function ScoreCard({ score, streak, isLoading }: ScoreCardProps) {
  const scoreColor = score >= 80 ? '#10B981' : score >= 60 ? '#F59E0B' : '#EF4444';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="card-base p-6"
    >
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <div className="text-slate-500 text-sm mb-1 font-medium">今日财富评分</div>
          <div className="flex items-end gap-3 mb-3">
            <span className="text-6xl font-bold tabular" style={{ color: isLoading ? '#CBD5E1' : scoreColor }}>
              {isLoading ? '--' : score}
            </span>
            <span className="text-slate-400 text-2xl mb-2 font-light">/ 100</span>
          </div>
          <p className="text-slate-600 text-sm leading-relaxed max-w-xs">
            {streak > 0
              ? `已连续记账 ${streak} 天，保持得很好！坚持记录是理财的第一步。`
              : '开始记录你的第一笔交易，AI 将为你生成个性化分析。'}
          </p>
        </div>

        <div className="flex flex-col items-center gap-2 ml-6">
          <div className="w-16 h-16 rounded-2xl bg-orange-50 border border-orange-100 flex flex-col items-center justify-center">
            <Flame className="w-6 h-6 text-orange-500 mb-0.5" />
            <span className="text-xl font-bold text-orange-600 tabular leading-none">{streak}</span>
          </div>
          <span className="text-[11px] text-slate-400 font-medium">连续天数</span>
        </div>
      </div>
    </motion.div>
  );
}
