import { ShieldCheck } from 'lucide-react';

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="brand-mark">
        <ShieldCheck size={20} strokeWidth={1.8} />
      </span>
      {!compact && (
        <span className="brand-word">
          SENTINEL<span>AI</span>
        </span>
      )}
    </div>
  );
}
