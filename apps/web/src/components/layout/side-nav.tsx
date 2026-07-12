'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { LayoutDashboard, ArrowLeftRight, MessageCircle, BarChart3, Plus, Zap } from 'lucide-react';
import { useUIStore } from '@/store';
import { cn } from '@/lib/utils';

const navItems = [
  { href: '/dashboard', icon: LayoutDashboard, label: '首页' },
  { href: '/transactions', icon: ArrowLeftRight, label: '账单' },
  { href: '/coach', icon: MessageCircle, label: 'AI 教练' },
  { href: '/analytics', icon: BarChart3, label: '分析' },
];

export function SideNav() {
  const pathname = usePathname();
  const setQuickAddOpen = useUIStore((s) => s.setQuickAddOpen);

  return (
    <aside className="hidden md:flex flex-col w-[68px] bg-white border-r border-slate-100 py-6 items-center gap-1 shrink-0">
      <div className="w-10 h-10 rounded-2xl bg-blue-600 flex items-center justify-center mb-6">
        <Zap className="w-5 h-5 text-white" />
      </div>

      {navItems.map((item) => {
        const active = pathname === item.href || pathname.startsWith(item.href + '/');
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              'relative flex flex-col items-center gap-1 w-12 py-2.5 rounded-xl transition-all duration-200',
              active
                ? 'bg-blue-50 text-blue-600'
                : 'text-slate-400 hover:text-slate-600 hover:bg-slate-50',
            )}
          >
            {active && (
              <motion.div
                layoutId="side-nav-indicator"
                className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-6 bg-blue-600 rounded-r-full"
                style={{ marginLeft: '-24px' }}
              />
            )}
            <item.icon className="w-5 h-5" />
            <span className="text-[10px] font-medium">{item.label}</span>
          </Link>
        );
      })}

      <div className="flex-1" />

      <button
        onClick={() => setQuickAddOpen(true)}
        className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/30 hover:bg-blue-700 transition-colors"
      >
        <Plus className="w-5 h-5" />
      </button>
    </aside>
  );
}
