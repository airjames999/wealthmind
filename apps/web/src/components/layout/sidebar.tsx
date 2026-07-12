'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard, MessageSquare, ArrowLeftRight, Target, PieChart,
  TrendingUp, Shield, Settings, Wallet, ChevronLeft, ChevronRight,
  BarChart3, BookOpen,
} from 'lucide-react';
import { useState } from 'react';
import { useAuthStore } from '@/store';

const navItems = [
  { href: '/dashboard', icon: LayoutDashboard, label: '财富概览', group: 'main' },
  { href: '/coach', icon: MessageSquare, label: 'AI财富教练', group: 'main', badge: 'AI' },
  { href: '/transactions', icon: ArrowLeftRight, label: '交易记录', group: 'finance' },
  { href: '/budgets', icon: Wallet, label: '预算管理', group: 'finance' },
  { href: '/goals', icon: Target, label: '储蓄目标', group: 'finance' },
  { href: '/assets', icon: Shield, label: '资产负债', group: 'wealth' },
  { href: '/investments', icon: TrendingUp, label: '投资管理', group: 'wealth' },
  { href: '/reports', icon: BarChart3, label: '财务报告', group: 'insights' },
  { href: '/settings', icon: Settings, label: '设置', group: 'system' },
];

const groups = [
  { key: 'main', label: null },
  { key: 'finance', label: '财务管理' },
  { key: 'wealth', label: '财富管理' },
  { key: 'insights', label: '分析报告' },
  { key: 'system', label: null },
];

export function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const user = useAuthStore((s) => s.user);
  const level = user?.wealthLevel;

  return (
    <motion.aside
      className={cn(
        'flex h-screen flex-col border-r bg-card transition-all duration-300',
        collapsed ? 'w-16' : 'w-60',
      )}
      initial={false}
    >
      {/* Logo */}
      <div className="flex h-16 items-center justify-between px-4 border-b">
        {!collapsed && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center gap-2"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary text-primary-foreground text-lg font-bold">
              W
            </div>
            <span className="font-semibold text-foreground">WealthMind</span>
          </motion.div>
        )}
        {collapsed && (
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary text-primary-foreground text-lg font-bold mx-auto">
            W
          </div>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className={cn(
            'rounded-lg p-1 hover:bg-accent text-muted-foreground',
            collapsed && 'mx-auto',
          )}
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-1">
        {groups.map((group) => {
          const items = navItems.filter((i) => i.group === group.key);
          return (
            <div key={group.key} className="mb-2">
              {group.label && !collapsed && (
                <p className="px-3 pb-1 pt-3 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                  {group.label}
                </p>
              )}
              {items.map((item) => {
                const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all',
                      isActive
                        ? 'bg-primary text-primary-foreground shadow-sm'
                        : 'text-muted-foreground hover:bg-accent hover:text-foreground',
                      collapsed && 'justify-center px-2',
                    )}
                    title={collapsed ? item.label : undefined}
                  >
                    <item.icon size={18} className="shrink-0" />
                    {!collapsed && (
                      <span className="flex-1">{item.label}</span>
                    )}
                    {!collapsed && item.badge && (
                      <span className="rounded-full bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 px-1.5 py-0.5 text-[10px] font-semibold">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          );
        })}
      </nav>

      {/* User / Level */}
      {!collapsed && (
        <div className="border-t p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 text-white text-sm font-bold">
              {user?.name?.[0] || user?.email?.[0]?.toUpperCase() || 'U'}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{user?.name || user?.email}</p>
              <p className="text-xs text-muted-foreground">
                {level?.title || '财富萌芽'} · Lv.{level?.level || 1}
              </p>
            </div>
          </div>
          {level && (
            <div className="mt-3">
              <div className="flex justify-between text-xs text-muted-foreground mb-1">
                <span>{level.xp} XP</span>
                <span>{level.nextLevelXp} XP</span>
              </div>
              <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-500"
                  style={{ width: `${Math.min((level.xp / level.nextLevelXp) * 100, 100)}%` }}
                />
              </div>
            </div>
          )}
        </div>
      )}
    </motion.aside>
  );
}
