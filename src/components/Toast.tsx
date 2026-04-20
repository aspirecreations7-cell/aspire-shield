import { createContext, useContext, useState  } from "react";
import type { ReactNode } from 'react';
import type { ToastMessage } from '../types';
import { motion, AnimatePresence } from 'framer-motion';

interface ToastContextType {
  addToast: (message: string, type: ToastMessage['type']) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const ToastProvider = ({ children }: { children: ReactNode }) => {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = (message: string, type: ToastMessage['type']) => {
    const id = Math.random().toString(36).substr(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 5000);
  };

  return (
    <ToastContext.Provider value={{ addToast }}>
      {children}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 50, scale: 0.3 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.5, transition: { duration: 0.2 } }}
              className={`p-4 rounded-lg shadow-lg border backdrop-blur-md min-w-[300px] flex items-center gap-3 ${
                toast.type === 'error' ? 'bg-red-500/10 border-red-500/50 text-red-100' :
                toast.type === 'warning' ? 'bg-yellow-500/10 border-yellow-500/50 text-yellow-100' :
                toast.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/50 text-emerald-100' :
                'bg-cyan-500/10 border-cyan-500/50 text-cyan-100'
              }`}
            >
              <span className="font-medium">{toast.message}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used within ToastProvider');
  return context;
};
