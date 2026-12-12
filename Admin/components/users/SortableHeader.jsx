"use client";

import { ChevronDown, ChevronUp, ChevronsUpDown } from "lucide-react";

export default function SortableHeader({ column, sort, onToggle }) {
  if (column.sortable === false || !column.sortValue) {
    return <span>{column.header}</span>;
  }

  const isSorted = sort.columnId === column.id;
  const Icon = !isSorted ? ChevronsUpDown : sort.direction === "asc" ? ChevronUp : ChevronDown;

  return (
    <button
      type="button"
      onClick={() => onToggle(column.id)}
      aria-label={`Sort by ${column.header}`}
      className="flex w-full items-center gap-1.5 text-left hover:text-white"
    >
      <span>{column.header}</span>
      <Icon size={13} aria-hidden="true" className={isSorted ? "opacity-100" : "opacity-50"} />
    </button>
  );
}
