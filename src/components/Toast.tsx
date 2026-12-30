import { Check } from 'lucide-react';

interface ToastProps {
  message: string | null;
}

export function Toast({ message }: ToastProps) {
  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 left-1/2 z-[70] -translate-x-1/2 md:bottom-6 animate-soft-in"
    >
      <div className="flex items-center gap-2 rounded-lg bg-[#111827] px-4 py-2.5 text-sm font-medium text-white shadow-lg whitespace-nowrap">
        <Check className="h-4 w-4 text-[#34D399]" aria-hidden="true" />
        <span>{message}</span>
      </div>
    </div>
  );
}
