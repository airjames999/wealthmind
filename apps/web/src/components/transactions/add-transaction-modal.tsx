'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, TrendingUp, TrendingDown } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { useUIStore } from '@/store';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

interface AddTransactionModalProps {
  open: boolean;
  onClose: () => void;
}

const EXPENSE_CATEGORIES = ['餐饮', '购物', '交通', '居住', '娱乐', '医疗', '教育', '其他'];
const INCOME_CATEGORIES = ['工资', '奖金', '投资', '副业', '其他'];

export function AddTransactionModal({ open, onClose }: AddTransactionModalProps) {
  const qc = useQueryClient();
  const quickAddType = useUIStore((s) => s.quickAddType);
  const [type, setType] = useState<'INCOME' | 'EXPENSE'>('EXPENSE');
  const [amount, setAmount] = useState('');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [loading, setLoading] = useState(false);

  const categories = type === 'EXPENSE' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || isNaN(Number(amount))) {
      toast.error('请输入有效金额');
      return;
    }
    setLoading(true);
    try {
      await api.post('/transactions', {
        type,
        amount: Number(amount),
        title: title || (type === 'EXPENSE' ? '支出' : '收入'),
        categoryName: category || (type === 'EXPENSE' ? '其他' : '其他'),
        date: new Date().toISOString(),
      });
      toast.success('记录成功');
      qc.invalidateQueries({ queryKey: ['transactions'] });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
      setAmount('');
      setTitle('');
      setCategory('');
      onClose();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || '记录失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/30 backdrop-blur-sm z-50"
          />
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.95 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="fixed bottom-0 left-0 right-0 md:bottom-auto md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:max-w-md md:w-full z-50"
          >
            <div className="bg-white rounded-t-[28px] md:rounded-[24px] p-6 shadow-2xl">
              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-bold text-slate-900">记一笔</h2>
                <button
                  onClick={onClose}
                  className="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-slate-200 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Type toggle */}
              <div className="flex bg-slate-100 rounded-xl p-1 mb-5">
                {(['EXPENSE', 'INCOME'] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => { setType(t); setCategory(''); }}
                    className={cn(
                      'flex-1 flex items-center justify-center gap-1.5 py-2 text-sm font-medium rounded-lg transition-all duration-200',
                      type === t
                        ? t === 'EXPENSE'
                          ? 'bg-white text-red-500 shadow-sm'
                          : 'bg-white text-emerald-600 shadow-sm'
                        : 'text-slate-500 hover:text-slate-700',
                    )}
                  >
                    {t === 'EXPENSE' ? <TrendingDown className="w-4 h-4" /> : <TrendingUp className="w-4 h-4" />}
                    {t === 'EXPENSE' ? '支出' : '收入'}
                  </button>
                ))}
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Amount */}
                <div>
                  <label className="text-slate-700 text-sm font-medium block mb-1.5">金额</label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-medium">¥</span>
                    <input
                      type="number"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      placeholder="0.00"
                      step="0.01"
                      min="0"
                      className="w-full h-12 pl-8 pr-4 rounded-xl border border-slate-200 text-slate-900 text-xl font-bold tabular focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 bg-white"
                      required
                    />
                  </div>
                </div>

                {/* Title */}
                <div>
                  <label className="text-slate-700 text-sm font-medium block mb-1.5">备注</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder={type === 'EXPENSE' ? '支出备注（可选）' : '收入备注（可选）'}
                    className="w-full h-11 px-4 rounded-xl border border-slate-200 text-slate-900 text-sm focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 bg-white"
                  />
                </div>

                {/* Category */}
                <div>
                  <label className="text-slate-700 text-sm font-medium block mb-2">分类</label>
                  <div className="flex flex-wrap gap-2">
                    {categories.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setCategory(cat)}
                        className={cn(
                          'px-3 py-1.5 rounded-full text-xs font-medium transition-all',
                          category === cat
                            ? 'bg-blue-600 text-white'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200',
                        )}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading || !amount}
                  className="w-full h-12 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    '确认记录'
                  )}
                </button>
              </form>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
