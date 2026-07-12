'use client';

import { useTheme } from 'next-themes';
import { Sun, Moon, Monitor, Bell, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useUIStore } from '@/store';

export function Header() {
  const { setTheme } = useTheme();
  const { setQuickAddOpen } = useUIStore();

  return (
    <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b bg-background/80 backdrop-blur-xl px-6">
      <div />
      <div className="flex items-center gap-2">
        {/* Quick Add Button */}
        <Button
          onClick={() => setQuickAddOpen(true)}
          size="sm"
          className="gap-2 shadow-sm"
        >
          <Plus size={16} />
          快速记账
        </Button>

        {/* Notifications */}
        <Button variant="ghost" size="icon" className="relative">
          <Bell size={18} />
          <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-rose-500" />
        </Button>

        {/* Theme Toggle */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon">
              <Sun size={18} className="rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
              <Moon size={18} className="absolute rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => setTheme('light')}><Sun size={14} className="mr-2" />浅色</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setTheme('dark')}><Moon size={14} className="mr-2" />深色</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setTheme('system')}><Monitor size={14} className="mr-2" />跟随系统</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
