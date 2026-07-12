'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, ArrowLeftRight, MessageCircle, BarChart3, Plus } from 'lucide-react';
import { useUIStore } from '@/store';
import { cn } from '@/lib/utils';

const navItems = [
  { href: '/dashboard', icon: LayoutDashboard, label: '首页' },
  { href: '/transactions', icon: ArrowLeftRight, label: '账单' },
  { href: '/coach', icon: MessageCircle, label: 'AI 教练' },
  { href: '/analytics', icon: BarChart3, label: '分析' },
];

export function BottomNav() {
  const pathname = usePathname();
  const setQuickAddOpen = useUIStore((s) => s.setQuickAddOpen);

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 glass-nav z-50">
      <div className="flex items-center justify-around px-2 py-2 safe-area-bottom">
        {navItems.slice(0, 2).map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex flex-col items-center gap-1 px-4 py-2 rounded-xl transition-all duration-200',
                active ? 'text-blue-600' : 'text-slate-400',
              )}
            >
              <item.icon className={cn('w-5 h-5', active && 'stroke-[2.5px]')} />
              <span className="text-[10px] font-medium">{item.label}</span>
            </Link>
          );
        })}

        <button
          onClick={() => setQuickAddOpen(true)}
          className="w-14 h-14 rounded-2xl bg-blue-600 flex items-center justify-center text-white shadow-xl shadow-blue-500/40 -translate-y-3 hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-6 h-6" />
        </button>

        {navItems.slice(2).map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex flex-col items-center gap-1 px-4 py-2 rounded-xl transition-all duration-200',
                active ? 'text-blue-600' : 'text-slate-400',
              )}
            >
              <item.icon className={cn('w-5 h-5', active && 'stroke-[2.5px]')} />
              <span className="text-[10px] font-medium">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
