import { useApp } from '@/context/AppContext';
import { CheckCircle, XCircle, AlertTriangle, Info, X } from 'lucide-react';

const iconMap = {
  success: CheckCircle,
  error: XCircle,
  warning: AlertTriangle,
  info: Info,
};

const colorMap = {
  success: 'border-l-[#4A6741] text-[#4A6741]',
  error: 'border-l-[#B85C38] text-[#B85C38]',
  warning: 'border-l-[#C4953A] text-[#C4953A]',
  info: 'border-l-[#5B8BA0] text-[#5B8BA0]',
};

export default function ToastContainer() {
  const { toasts, removeToast } = useApp();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-4 right-4 z-[9999] flex flex-col gap-3">
      {toasts.map(toast => {
        const Icon = iconMap[toast.type];
        return (
          <div
            key={toast.id}
            className={`animate-slide-in flex items-start gap-3 bg-white rounded-xl shadow-[0_8px_32px_rgba(45,41,38,0.12)] px-4 py-3 border-l-4 min-w-[320px] max-w-[420px] ${colorMap[toast.type]}`}
          >
            <Icon size={20} className="mt-0.5 shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="font-inter font-medium text-sm text-[#2D2926]">{toast.title}</p>
              {toast.message && (
                <p className="font-inter text-xs text-[#6B6560] mt-0.5">{toast.message}</p>
              )}
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              className="shrink-0 text-[#9A9590] hover:text-[#2D2926] transition-colors"
            >
              <X size={16} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
