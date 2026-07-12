'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  LayoutDashboard, MessageCircle, ArrowLeftRight, BarChart3, Plus, Zap,
} from 'lucide-react';
import { useAuthStore, useUIStore } from '@/store';
import { cn } from '@/lib/utils';

const navItems = [
  { href: '/dashboard', icon: LayoutDashboard, label: '首页' },
  { href: '/transactions', icon: ArrowLeftRight, label: '账单' },
  { href: '/coach', icon: MessageCircle, label: 'AI 教练' },
  { href: '/analytics', icon: BarChart3, label: '分析' },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const setQuickAddOpen = useUIStore((s) => s.setQuickAddOpen);

  useEffect(() => {
    if (!isAuthenticated) router.push('/login');
  }, [isAuthenticated, router]);

  if (!isAuthenticated) return null;

  return (
    <div className="flex h-screen bg-[#F8FAFC] overflow-hidden">
      {/* Desktop side nav */}
      <aside className="hidden md:flex flex-col w-[68px] bg-white border-r border-slate-100 py-6 items-center gap-1 shrink-0">
        {/* Logo */}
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
                  layoutId="nav-indicator"
                  className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-6 bg-blue-600 rounded-r-full"
                  style={{ transform: 'translateX(-24px) translateY(-50%)' }}
                />
              )}
              <item.icon className="w-5 h-5" />
              <span className="text-[10px] font-medium">{item.label}</span>
            </Link>
          );
        })}

        <div className="flex-1" />

        {/* Quick add */}
        <button
          onClick={() => setQuickAddOpen(true)}
          className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/30 hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
        </button>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto pb-20 md:pb-0">
        {children}
      </main>

      {/* Mobile bottom nav */}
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

          {/* Center add button */}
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
    </div>
  );
}
