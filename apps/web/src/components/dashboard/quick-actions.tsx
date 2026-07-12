'use client';

import { useState } from 'react';
import { Plus, Mic, Camera, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { useUIStore } from '@/store';
import { ImportBillDialog } from '@/components/transactions/import-bill-dialog';

export function QuickActions() {
  const { setQuickAddOpen, setQuickAddType } = useUIStore();
  const [importOpen, setImportOpen] = useState(false);

  const addExpense = () => { setQuickAddType('EXPENSE'); setQuickAddOpen(true); };
  const addIncome = () => { setQuickAddType('INCOME'); setQuickAddOpen(true); };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button className="gap-2 shadow-sm">
            <Plus size={15} />
            记一笔
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-44">
          <DropdownMenuItem onClick={addExpense} className="gap-2 text-rose-600 focus:text-rose-600">
            <span>💸</span> 记支出
          </DropdownMenuItem>
          <DropdownMenuItem onClick={addIncome} className="gap-2 text-emerald-600 focus:text-emerald-600">
            <span>💰</span> 记收入
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem className="gap-2 text-muted-foreground" disabled>
            <Mic size={14} /> 语音记账 <span className="ml-auto text-xs">即将上线</span>
          </DropdownMenuItem>
          <DropdownMenuItem className="gap-2 text-muted-foreground" disabled>
            <Camera size={14} /> 拍照记账 <span className="ml-auto text-xs">即将上线</span>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setImportOpen(true)} className="gap-2">
            <Upload size={14} /> 导入账单
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <ImportBillDialog open={importOpen} onOpenChange={setImportOpen} />
    </>
  );
}
