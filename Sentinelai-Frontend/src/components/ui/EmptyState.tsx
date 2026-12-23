import { ShieldCheck } from 'lucide-react';
export function EmptyState({
  title = 'No records found',
  description = 'Try adjusting your filters or search terms.',
}: {
  title?: string;
  description?: string;
}) {
  return (
    <div className="empty-state">
      <ShieldCheck size={22} />
      <strong>{title}</strong>
      <span>{description}</span>
    </div>
  );
}
