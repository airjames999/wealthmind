'use client';

import { useState, useRef } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import api from '@/lib/api';
import { toast } from 'sonner';
import { Upload, CheckCircle2, AlertCircle, FileText, X } from 'lucide-react';

type Platform = 'alipay' | 'wechat';

const PLATFORM_INFO = {
  alipay: {
    name: '支付宝',
    color: 'text-blue-600',
    bg: 'bg-blue-50',
    border: 'border-blue-200',
    activeBorder: 'border-blue-500 bg-blue-50',
    icon: '💙',
    steps: [
      '打开支付宝 App → 我的 → 账单',
      '右上角「···」→ 开具交易流水证明',
      '选择时间范围 → 申请开具 → 导出 CSV',
    ],
  },
  wechat: {
    name: '微信支付',
    color: 'text-green-600',
    bg: 'bg-green-50',
    border: 'border-green-200',
    activeBorder: 'border-green-500 bg-green-50',
    icon: '💚',
    steps: [
      '打开微信 → 我 → 服务 → 钱包',
      '右上角「···」→ 账单 → 常见问题',
      '「下载账单」→ 用于个人对账 → 导出 CSV',
    ],
  },
};

interface ImportBillDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ImportBillDialog({ open, onOpenChange }: ImportBillDialogProps) {
  const [platform, setPlatform] = useState<Platform>('alipay');
  const [file, setFile] = useState<File | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const qc = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (csvText: string) => {
      const res = await api.post(`/uploads/import/${platform}`, { csv: csvText });
      return res.data;
    },
    onSuccess: (data) => {
      toast.success(`导入成功！共导入 ${data.imported} 条记录`, {
        description: data.skipped > 0 ? `跳过 ${data.skipped} 条无效/退款记录` : undefined,
      });
      qc.invalidateQueries({ queryKey: ['transactions'] });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
      qc.invalidateQueries({ queryKey: ['tx-stats'] });
      setFile(null);
      onOpenChange(false);
    },
    onError: (err: any) => {
      const msg = err?.response?.data?.message || '导入失败，请检查文件格式';
      toast.error(msg);
    },
  });

  const handleFile = (f: File) => {
    if (!f.name.endsWith('.csv')) {
      toast.error('请上传 CSV 格式的账单文件');
      return;
    }
    setFile(f);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
  };

  const handleImport = async () => {
    if (!file) return;
    const text = await file.text();
    mutation.mutate(text);
  };

  const info = PLATFORM_INFO[platform];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>导入账单</DialogTitle>
          <DialogDescription>从微信或支付宝导出 CSV 账单，一键批量导入</DialogDescription>
        </DialogHeader>

        <div className="space-y-5 mt-2">
          {/* Platform selector */}
          <div className="grid grid-cols-2 gap-3">
            {(['alipay', 'wechat'] as Platform[]).map((p) => {
              const pi = PLATFORM_INFO[p];
              return (
                <button
                  key={p}
                  onClick={() => { setPlatform(p); setFile(null); }}
                  className={cn(
                    'flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all',
                    platform === p ? pi.activeBorder : 'border-slate-200 hover:border-slate-300',
                  )}
                >
                  <span className="text-2xl">{pi.icon}</span>
                  <span className={cn('text-sm font-semibold', platform === p ? pi.color : 'text-slate-600')}>
                    {pi.name}
                  </span>
                </button>
              );
            })}
          </div>

          {/* How to export guide */}
          <div className={cn('rounded-xl p-4 space-y-2', info.bg)}>
            <p className={cn('text-xs font-semibold', info.color)}>如何导出 {info.name} 账单？</p>
            {info.steps.map((step, i) => (
              <div key={i} className="flex items-start gap-2">
                <span className={cn('text-xs font-bold shrink-0 w-4', info.color)}>{i + 1}.</span>
                <span className="text-xs text-slate-600">{step}</span>
              </div>
            ))}
          </div>

          {/* File drop zone */}
          <div
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            onClick={() => !file && fileRef.current?.click()}
            className={cn(
              'relative rounded-xl border-2 border-dashed transition-all',
              file
                ? 'border-emerald-300 bg-emerald-50 p-4'
                : dragOver
                  ? 'border-blue-400 bg-blue-50 p-8 cursor-copy'
                  : 'border-slate-200 hover:border-slate-300 bg-slate-50 hover:bg-slate-100 p-8 cursor-pointer',
            )}
          >
            <input
              ref={fileRef}
              type="file"
              accept=".csv"
              className="hidden"
              onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }}
            />

            {file ? (
              <div className="flex items-center gap-3">
                <FileText className="w-8 h-8 text-emerald-500 shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-900 truncate">{file.name}</p>
                  <p className="text-xs text-slate-500">{(file.size / 1024).toFixed(1)} KB</p>
                </div>
                <button
                  onClick={(e) => { e.stopPropagation(); setFile(null); if (fileRef.current) fileRef.current.value = ''; }}
                  className="w-7 h-7 rounded-full hover:bg-slate-200 flex items-center justify-center text-slate-400 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2 text-slate-400">
                <Upload className="w-8 h-8" />
                <p className="text-sm font-medium">点击选择或拖拽 CSV 文件</p>
                <p className="text-xs">仅支持 .csv 格式</p>
              </div>
            )}
          </div>

          {/* Result feedback */}
          {mutation.isSuccess && (
            <div className="flex items-center gap-2 rounded-xl bg-emerald-50 p-3">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              <span className="text-sm text-emerald-700">导入完成</span>
            </div>
          )}
          {mutation.isError && (
            <div className="flex items-center gap-2 rounded-xl bg-red-50 p-3">
              <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
              <span className="text-sm text-red-700">
                {(mutation.error as any)?.response?.data?.message || '导入失败，请检查文件格式'}
              </span>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3">
            <Button variant="outline" className="flex-1" onClick={() => onOpenChange(false)}>
              取消
            </Button>
            <Button
              className="flex-1"
              disabled={!file || mutation.isPending}
              onClick={handleImport}
            >
              {mutation.isPending ? '导入中...' : '开始导入'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
