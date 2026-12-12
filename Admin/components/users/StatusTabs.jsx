"use client";

import { cn } from "@/lib/utils";

export default function StatusTabs({ tabs, activeId, onChange }) {
  return (
    <div
      role="tablist"
      className="flex gap-5 overflow-x-auto overflow-y-hidden border-b border-line"
    >
      {tabs.map((tab) => {
        const isActive = tab.id === activeId;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(tab.id)}
            className={cn(
              "-mb-px flex shrink-0 items-center gap-2 border-b-2 px-0.5 py-2.5 text-sm transition-colors",
              isActive
                ? "border-accent font-semibold text-teal"
                : "border-transparent text-ink-soft hover:text-ink",
            )}
          >
            {tab.label}
            <span
              className={cn(
                "rounded px-1.5 py-0.5 text-xs",
                isActive ? "bg-row-alt text-teal" : "bg-canvas text-ink-soft",
              )}
            >
              {tab.count}
            </span>
          </button>
        );
      })}
    </div>
  );
}
