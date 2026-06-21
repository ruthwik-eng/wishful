/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect } from 'react';
import { CheckCircle2, Sparkles, AlertCircle } from 'lucide-react';

interface ToastProps {
  message: string | null;
  type?: 'success' | 'info' | 'sparkle';
  duration?: number;
  onClose: () => void;
}

export default function Toast({ message, type = 'success', duration = 3000, onClose }: ToastProps) {
  useEffect(() => {
    if (!message) return;

    const timer = setTimeout(() => {
      onClose();
    }, duration);

    return () => clearTimeout(timer);
  }, [message, duration, onClose]);

  if (!message) return null;

  return (
    <div
      id="toast-notification-banner"
      className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 px-5 py-3.5 bg-slate-900/90 text-white rounded-2xl shadow-2xl border border-white/20 backdrop-blur-md animate-fade-in-up hover:scale-103 transition-transform cursor-pointer select-none max-w-sm w-full mx-auto"
      onClick={onClose}
    >
      {/* Dynamic graphic emblem based on notification type */}
      {type === 'success' && (
        <div className="bg-emerald-500 rounded-full p-1.5 text-white shadow-sm flex items-center justify-center shrink-0">
          <CheckCircle2 size={16} />
        </div>
      )}
      {type === 'info' && (
        <div className="bg-blue-500 rounded-full p-1.5 text-white shadow-sm flex items-center justify-center shrink-0">
          <AlertCircle size={16} />
        </div>
      )}
      {type === 'sparkle' && (
        <div className="bg-amber-400 rounded-full p-1.5 text-slate-900 shadow-sm flex items-center justify-center shrink-0 animate-spin" style={{ animationDuration: '6s' }}>
          <Sparkles size={16} className="fill-slate-900" />
        </div>
      )}

      {/* Message structure */}
      <div className="flex flex-col min-w-0 pr-1">
        <span className="text-xs font-sans font-semibold tracking-wide text-stone-300 uppercase">
          {type === 'success' ? 'Completed Successfully' : type === 'info' ? 'System Notice' : 'Celebration Sparkle'}
        </span>
        <p className="text-sm font-sans font-medium text-stone-100 truncate mt-0.5">
          {message}
        </p>
      </div>
    </div>
  );
}
