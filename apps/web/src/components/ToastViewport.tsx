import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { toastVariants } from '../lib/motion';
import type { Toast } from '../hooks/useToast';

const appearances = {
  success: { Icon: CheckCircle2, tone: 'text-risk-low' },
  error: { Icon: AlertTriangle, tone: 'text-risk-critical' },
  info: { Icon: Info, tone: 'text-accent-brand' },
};

function ToastBody({ toast, onDismiss }: { toast: Toast; onDismiss: (id: string) => void }) {
  const { Icon, tone } = appearances[toast.type];
  return (
    <>
      <Icon className={`size-5 shrink-0 ${tone}`} aria-hidden="true" />
      <p className="min-w-0 flex-1 text-sm">{toast.message}</p>
      <button type="button" onClick={() => onDismiss(toast.id)} aria-label="Dismiss notification" className="icon-control">
        <X size={16} aria-hidden="true" />
      </button>
    </>
  );
}

export function ToastViewport({ toasts, onDismiss }: { toasts: Toast[]; onDismiss: (id: string) => void }) {
  const reduceMotion = useReducedMotion();
  return (
    <div aria-live="polite" className="pointer-events-none fixed bottom-4 right-4 z-50 flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2">
      {reduceMotion ? (
        toasts.map((toast) => (
          <div key={toast.id} className="sheet pointer-events-auto flex items-center gap-3 p-3 shadow-floating">
            <ToastBody toast={toast} onDismiss={onDismiss} />
          </div>
        ))
      ) : (
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div key={toast.id} variants={toastVariants} initial="hidden" animate="visible" exit="exit" className="sheet pointer-events-auto flex items-center gap-3 p-3 shadow-floating">
              <ToastBody toast={toast} onDismiss={onDismiss} />
            </motion.div>
          ))}
        </AnimatePresence>
      )}
    </div>
  );
}
