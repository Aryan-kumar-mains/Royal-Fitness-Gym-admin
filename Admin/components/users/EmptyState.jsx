import { SearchX } from "lucide-react";

export default function EmptyState({ title, description }) {
  return (
    <div className="flex flex-col items-center gap-2 px-4 py-14 text-center">
      <SearchX size={28} aria-hidden="true" className="text-ink-soft" />
      <p className="text-sm font-medium">{title}</p>
      {description ? <p className="text-xs text-ink-soft">{description}</p> : null}
    </div>
  );
}
