"use client";

import { useMemo, useRef, useState } from "react";
import { Settings2 } from "lucide-react";
import Checkbox from "@/components/ui/Checkbox";
import IconButton from "@/components/ui/IconButton";
import { useOnClickOutside } from "@/components/ui/useOnClickOutside";

export default function ColumnSettingsMenu({
  columns,
  visibleIds,
  onToggle,
  onReset,
  onShowAll,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);
  useOnClickOutside(containerRef, () => setIsOpen(false), isOpen);

  const groups = useMemo(() => {
    const byGroup = new Map();
    columns.forEach((column) => {
      const key = column.group ?? "Other";
      if (!byGroup.has(key)) byGroup.set(key, []);
      byGroup.get(key).push(column);
    });
    return [...byGroup.entries()];
  }, [columns]);

  return (
    <div ref={containerRef} className="relative">
      <IconButton
        label="Choose columns"
        active={isOpen}
        aria-expanded={isOpen}
        aria-haspopup="true"
        onClick={() => setIsOpen((open) => !open)}
      >
        <Settings2 size={16} />
      </IconButton>

      {isOpen ? (
        <div className="absolute right-0 z-30 mt-2 max-h-[22rem] w-64 overflow-y-auto rounded-md border border-line bg-surface shadow-lg">
          <div className="sticky top-0 flex items-center justify-between border-b border-line bg-surface px-3 py-2">
            <span className="text-xs font-semibold tracking-wide text-ink uppercase">
              Columns
            </span>
            <div className="flex gap-2 text-xs">
              <button type="button" onClick={onShowAll} className="text-accent hover:underline">
                All
              </button>
              <button type="button" onClick={onReset} className="text-ink-soft hover:underline">
                Reset
              </button>
            </div>
          </div>

          {groups.map(([group, groupColumns]) => (
            <div key={group} className="border-b border-line last:border-b-0">
              <p className="px-3 pt-2 text-[11px] font-semibold tracking-wide text-ink-soft uppercase">
                {group}
              </p>
              {groupColumns.map((column) => (
                <label
                  key={column.id}
                  className="flex cursor-pointer items-center gap-2.5 px-3 py-1.5 text-sm hover:bg-canvas"
                >
                  <Checkbox
                    checked={visibleIds.includes(column.id) || Boolean(column.locked)}
                    disabled={Boolean(column.locked)}
                    onChange={() => onToggle(column.id)}
                  />
                  <span className={column.locked ? "text-ink-soft" : ""}>
                    {column.header}
                    {column.locked ? " (always shown)" : ""}
                  </span>
                </label>
              ))}
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
