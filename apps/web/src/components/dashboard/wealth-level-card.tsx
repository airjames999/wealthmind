'use client';

import { useQuery } from '@tanstack/react-query';
import { Trophy, Flame, Star, TrendingUp } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

const LEVELS = [
  { level: 1, title: '财富萌芽', emoji: '🌱', color: 'from-green-400 to-emerald-500' },
  { level: 2, title: '财富新人', emoji: '🌿', color: 'from-emerald-400 to-teal-500' },
  { level: 3, title: '稳健理财者', emoji: '📊', color: 'from-blue-400 to-cyan-500' },
  { level: 4, title: '财富规划师', emoji: '📋', color: 'from-violet-400 to-purple-500' },
  { level: 5, title: '投资达人', emoji: '📈', color: 'from-amber-400 to-orange-500' },
  { level: 6, title: '财富管理者', emoji: '💎', color: 'from-rose-400 to-pink-500' },
  { level: 7, title: '财务自由候选人', emoji: '🚀', color: 'from-indigo-400 to-violet-500' },
  { level: 8, title: '财务自由者', emoji: '👑', color: 'from-yellow-400 to-amber-500' },
];

export function WealthLevelCard({ level }: { level: any }) {
  if (!level) return null;

  const levelInfo = LEVELS[Math.min(level.level - 1, LEVELS.length - 1)];
  const progress = (level.xp / level.nextLevelXp) * 100;

  return (
    <Card className="card-hover overflow-hidden">
      <div className={cn('h-1.5 bg-gradient-to-r', levelInfo.color)} />
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <span>{levelInfo.emoji}</span>
          财富等级
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Level Display */}
        <div className="flex items-center gap-3">
          <div className={cn(
            'flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-lg text-2xl',
            levelInfo.color,
          )}>
            {levelInfo.emoji}
          </div>
          <div>
            <p className="font-semibold">{levelInfo.title}</p>
            <p className="text-sm text-muted-foreground">等级 {level.level}</p>
          </div>
        </div>

        {/* XP Progress */}
        <div>
          <div className="flex justify-between text-xs text-muted-foreground mb-1.5">
            <span>{level.xp} XP</span>
            <span>下一级 {level.nextLevelXp} XP</span>
          </div>
          <div className="h-2 rounded-full bg-muted overflow-hidden">
            <div
              className={cn('h-full rounded-full bg-gradient-to-r transition-all duration-700', levelInfo.color)}
              style={{ width: `${Math.min(progress, 100)}%` }}
            />
          </div>
        </div>

        {/* Streaks */}
        <div className="grid grid-cols-2 gap-2">
          <div className="flex items-center gap-2 rounded-xl bg-orange-50 dark:bg-orange-950/20 p-3">
            <Flame size={16} className="text-orange-500" />
            <div>
              <p className="text-sm font-semibold">{level.recordStreak}</p>
              <p className="text-[10px] text-muted-foreground">连续记账</p>
            </div>
          </div>
          <div className="flex items-center gap-2 rounded-xl bg-blue-50 dark:bg-blue-950/20 p-3">
            <Star size={16} className="text-blue-500" />
            <div>
              <p className="text-sm font-semibold">{level.totalTransactions}</p>
              <p className="text-[10px] text-muted-foreground">总记录数</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
