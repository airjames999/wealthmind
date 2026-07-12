'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import { useUIStore } from '@/store';
import api from '@/lib/api';
import { toast } from 'sonner';
import { NumericFormat } from 'react-number-format';

const schema = z.object({
  amount: z.number().positive('金额必须大于0'),
  title: z.string().min(1, '请填写描述'),
  categoryId: z.string().optional(),
  accountId: z.string().optional(),
  date: z.string(),
  notes: z.string().optional(),
  merchant: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

export function QuickAddSheet() {
  const { isQuickAddOpen, quickAddType, setQuickAddOpen, setQuickAddType } = useUIStore();
  const [amount, setAmount] = useState('');
  const qc = useQueryClient();

  const { data: categories = [] } = useQuery({
    queryKey: ['categories', quickAddType],
    queryFn: () => api.get('/categories', { params: { type: quickAddType } }).then((r) => r.data),
    enabled: isQuickAddOpen,
  });

  const { data: accounts = [] } = useQuery({
    queryKey: ['accounts'],
    queryFn: () => api.get('/accounts').then((r) => r.data),
    enabled: isQuickAddOpen,
  });

  const { register, handleSubmit, setValue, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      date: new Date().toISOString().split('T')[0],
    },
  });

  const mutation = useMutation({
    mutationFn: (data: FormData) =>
      api.post('/transactions', { ...data, type: quickAddType, date: new Date(data.date).toISOString() }),
    onSuccess: () => {
      toast.success('记账成功！', { description: 'AI正在分析这笔交易...' });
      qc.invalidateQueries({ queryKey: ['transactions'] });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
      qc.invalidateQueries({ queryKey: ['ai-insight'] });
      reset();
      setAmount('');
      setQuickAddOpen(false);
    },
    onError: () => toast.error('记账失败，请重试'),
  });

  const onSubmit = (data: FormData) => {
    mutation.mutate({ ...data, amount: parseFloat(amount.replace(/,/g, '')) });
  };

  const EXPENSE_QUICK_CATS = ['餐饮', '交通', '购物', '娱乐', '居住', '医疗健康'];
  const INCOME_QUICK_CATS = ['工资', '副业收入', '投资收益', '其他收入'];

  return (
    <Sheet open={isQuickAddOpen} onOpenChange={setQuickAddOpen}>
      <SheetContent side="right" className="w-[400px] sm:max-w-[400px]">
        <SheetHeader>
          <SheetTitle>快速记账</SheetTitle>
          <SheetDescription>记录一笔收入或支出</SheetDescription>
        </SheetHeader>

        <div className="mt-6 space-y-6">
          {/* Type Selector */}
          <Tabs
            value={quickAddType}
            onValueChange={(v) => setQuickAddType(v as any)}
          >
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="EXPENSE" className="text-rose-600 data-[state=active]:bg-rose-50 data-[state=active]:text-rose-700">支出</TabsTrigger>
              <TabsTrigger value="INCOME" className="text-emerald-600 data-[state=active]:bg-emerald-50 data-[state=active]:text-emerald-700">收入</TabsTrigger>
              <TabsTrigger value="TRANSFER">转账</TabsTrigger>
            </TabsList>
          </Tabs>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Amount - Big Display */}
            <div className="text-center py-4">
              <p className="text-xs text-muted-foreground mb-2">金额</p>
              <NumericFormat
                value={amount}
                onValueChange={(v) => setAmount(v.formattedValue)}
                thousandSeparator
                prefix="¥ "
                placeholder="0.00"
                className={cn(
                  'text-center text-4xl font-bold border-0 border-b-2 pb-1 bg-transparent w-full outline-none focus:outline-none transition-colors',
                  quickAddType === 'INCOME'
                    ? 'border-emerald-300 text-emerald-600 focus:border-emerald-500'
                    : 'border-rose-300 text-rose-600 focus:border-rose-500',
                )}
              />
            </div>

            {/* Description */}
            <div className="space-y-1.5">
              <Label>描述</Label>
              <Input
                {...register('title')}
                placeholder={quickAddType === 'INCOME' ? '收入来源...' : '消费了什么...'}
                className={errors.title ? 'border-destructive' : ''}
              />
            </div>

            {/* Quick Category Buttons */}
            <div className="space-y-1.5">
              <Label>分类</Label>
              <div className="flex flex-wrap gap-2">
                {(quickAddType === 'INCOME' ? INCOME_QUICK_CATS : EXPENSE_QUICK_CATS).map((cat) => {
                  const found = categories.find((c: any) => c.name === cat);
                  if (!found) return null;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setValue('categoryId', found.id)}
                      className="flex items-center gap-1 rounded-full border px-3 py-1 text-xs transition-colors hover:bg-accent"
                    >
                      {found.icon} {cat}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Date */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>日期</Label>
                <Input type="date" {...register('date')} />
              </div>
              <div className="space-y-1.5">
                <Label>账户</Label>
                <Select onValueChange={(v) => setValue('accountId', v)}>
                  <SelectTrigger>
                    <SelectValue placeholder="选择账户" />
                  </SelectTrigger>
                  <SelectContent>
                    {accounts.map((acc: any) => (
                      <SelectItem key={acc.id} value={acc.id}>
                        {acc.icon} {acc.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Notes */}
            <div className="space-y-1.5">
              <Label>备注（可选）</Label>
              <Input {...register('notes')} placeholder="添加备注..." />
            </div>

            {/* Submit */}
            <Button
              type="submit"
              className="w-full"
              disabled={!amount || mutation.isPending}
              size="lg"
            >
              {mutation.isPending ? '保存中...' : '保存记录'}
            </Button>
          </form>
        </div>
      </SheetContent>
    </Sheet>
  );
}
