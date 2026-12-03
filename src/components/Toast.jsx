import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export const ToastContainer = ({ toasts, onDismiss }) => {
  if (!toasts || toasts.length === 0) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none">
      {toasts.map((toast) => {
        const isSuccess = toast.type === 'success';
        const isError = toast.type === 'error';

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-3 p-4 rounded-xl shadow-lg border transition-all transform translate-y-0 duration-200 ${
              isSuccess
                ? 'bg-white border-[#DCFCE7] text-[#1E293B]'
                : isError
                ? 'bg-white border-[#FEE2E2] text-[#1E293B]'
                : 'bg-white border-[#E8F1FD] text-[#1E293B]'
            }`}
          >
            <div className="mt-0.5 flex-shrink-0">
              {isSuccess && <CheckCircle2 className="w-5 h-5 text-[#16A34A]" />}
              {isError && <AlertCircle className="w-5 h-5 text-[#EF4444]" />}
              {!isSuccess && !isError && <Info className="w-5 h-5 text-[#0A3981]" />}
            </div>
            <div className="flex-1 text-sm">
              <p className="font-semibold text-xs uppercase tracking-wider text-slate-500 mb-0.5">
                {isSuccess ? 'Berhasil' : isError ? 'Peringatan' : 'Informasi'}
              </p>
              <p className="text-slate-700 leading-snug">{toast.message}</p>
            </div>
            <button
              onClick={() => onDismiss(toast.id)}
              className="text-slate-400 hover:text-slate-600 p-1 rounded-lg transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
