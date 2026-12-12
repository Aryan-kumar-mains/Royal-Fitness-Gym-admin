"use client";

import { useEffect, useRef } from "react";
import { Search, X } from "lucide-react";

export default function SearchInput({ value, onChange, placeholder }) {
  const inputRef = useRef(null);

  // "/" jumps to search, matching the hint shown in the placeholder.
  useEffect(() => {
    function onKeyDown(event) {
      if (event.key !== "/" || event.metaKey || event.ctrlKey) return;
      const tag = document.activeElement?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      event.preventDefault();
      inputRef.current?.focus();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <div className="relative w-full sm:max-w-xs">
      <Search
        size={16}
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-ink-soft"
      />
      <input
        ref={inputRef}
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="h-9 w-full rounded-md border border-line bg-surface pr-8 pl-9 text-sm outline-none placeholder:text-ink-soft focus:border-accent"
      />
      {value ? (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Clear search"
          className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-0.5 text-ink-soft hover:text-ink"
        >
          <X size={14} />
        </button>
      ) : null}
    </div>
  );
}
