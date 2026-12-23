import { Search, X } from 'lucide-react';
import { searchSchema } from '../../lib/validation';
export function SearchInput({
  value,
  onChange,
  placeholder = 'Search records...',
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <label className="search-input">
      <Search size={15} />
      <input
        value={value}
        onChange={(e) => {
          const parsed = searchSchema.safeParse(e.target.value);
          if (parsed.success) onChange(parsed.data);
        }}
        placeholder={placeholder}
        maxLength={100}
        autoComplete="off"
        spellCheck={false}
      />
      {value && (
        <button type="button" aria-label="Clear search" onClick={() => onChange('')}>
          <X size={14} />
        </button>
      )}
    </label>
  );
}
