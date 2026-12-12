"use client";

import { ArrowDown, ArrowUp } from "lucide-react";
import Checkbox from "@/components/ui/Checkbox";
import { cn } from "@/lib/utils";
import SortableHeader from "./SortableHeader";
import UserAvatar from "./UserAvatar";

function renderCell(column, row) {
  return column.cell ? column.cell(row) : column.display(row);
}

export default function UsersTable({
  columns,
  rows,
  sort,
  onToggleSort,
  selectedIds,
  onToggleRow,
  onTogglePageSelection,
  allOnPageSelected,
  someOnPageSelected,
}) {
  const sortableColumns = columns.filter(
    (column) => column.sortable !== false && column.sortValue,
  );

  return (
    <>
      {/* Desktop: full table, horizontally scrollable when many columns are shown. */}
      <div className="scroll-slim hidden overflow-x-auto md:block">
        <table className="w-full min-w-max border-collapse text-sm">
          <thead>
            <tr className="bg-teal text-left text-white">
              <th scope="col" className="w-10 px-3 py-2.5">
                <Checkbox
                  checked={allOnPageSelected}
                  indeterminate={someOnPageSelected}
                  onChange={onTogglePageSelection}
                  aria-label="Select all rows on this page"
                />
              </th>
              {columns.map((column) => (
                <th
                  key={column.id}
                  scope="col"
                  style={{ minWidth: column.width }}
                  className={cn(
                    "border-l border-white/15 px-3 py-2.5 text-xs font-semibold whitespace-nowrap",
                    column.align === "right" && "text-right",
                    column.align === "center" && "text-center",
                  )}
                >
                  <SortableHeader column={column} sort={sort} onToggle={onToggleSort} />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => {
              const isSelected = selectedIds.has(row.id);
              return (
                <tr
                  key={row.id}
                  className={cn(
                    "border-b border-line transition-colors",
                    index % 2 === 1 ? "bg-row-alt" : "bg-surface",
                    isSelected && "bg-row-hover",
                    "hover:bg-row-hover",
                  )}
                >
                  <td className="px-3 py-2.5">
                    <Checkbox
                      checked={isSelected}
                      onChange={() => onToggleRow(row.id)}
                      aria-label={`Select ${row.fullName}`}
                    />
                  </td>
                  {columns.map((column) => (
                    <td
                      key={column.id}
                      className={cn(
                        "px-3 py-2.5 align-middle",
                        column.align === "right" && "text-right",
                        column.align === "center" && "text-center",
                      )}
                    >
                      {renderCell(column, row)}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile: select-all + sort bar, followed by stacked label/value cards. */}
      <div className="md:hidden">
        <div className="flex items-center justify-between gap-2 border-b border-line bg-teal px-3 py-2 text-xs text-white">
          <label className="flex cursor-pointer items-center gap-2 font-medium">
            <Checkbox
              checked={allOnPageSelected}
              indeterminate={someOnPageSelected}
              onChange={onTogglePageSelection}
              aria-label="Select all rows on this page"
            />
            <span>Select all</span>
          </label>

          <div className="flex items-center gap-1.5">
            <label htmlFor="mobile-sort-select" className="sr-only">
              Sort by column
            </label>
            <select
              id="mobile-sort-select"
              value={sort.columnId ?? ""}
              onChange={(event) => {
                const nextId = event.target.value;
                if (!nextId) {
                  // Clear sort by cycling if needed or passing current id
                  if (sort.columnId) {
                    if (sort.direction === "asc") {
                      onToggleSort(sort.columnId);
                      onToggleSort(sort.columnId);
                    } else {
                      onToggleSort(sort.columnId);
                    }
                  }
                  return;
                }
                onToggleSort(nextId);
              }}
              className="h-7 max-w-[150px] rounded border border-white/25 bg-navy px-2 text-xs text-white outline-none focus:border-accent"
            >
              <option value="">Sort by…</option>
              {sortableColumns.map((column) => (
                <option key={column.id} value={column.id}>
                  {column.header}
                </option>
              ))}
            </select>

            {sort.columnId ? (
              <button
                type="button"
                onClick={() => onToggleSort(sort.columnId)}
                aria-label={`Sort direction: ${sort.direction === "asc" ? "ascending" : "descending"}`}
                title={sort.direction === "asc" ? "Ascending (click to reverse)" : "Descending (click to clear)"}
                className="inline-flex h-7 w-7 items-center justify-center rounded border border-white/25 bg-navy text-white hover:border-accent"
              >
                {sort.direction === "asc" ? <ArrowUp size={13} /> : <ArrowDown size={13} />}
              </button>
            ) : null}
          </div>
        </div>

        <ul className="divide-y divide-line">
          {rows.map((row) => {
            const isSelected = selectedIds.has(row.id);
            const detailColumns = columns.filter(
              (column) => column.id !== "avatar" && column.id !== "fullName",
            );

            return (
              <li key={row.id} className={cn("p-3", isSelected && "bg-row-hover")}>
                <div className="flex items-start gap-3">
                  <Checkbox
                    checked={isSelected}
                    onChange={() => onToggleRow(row.id)}
                    aria-label={`Select ${row.fullName}`}
                    className="mt-1"
                  />
                  <UserAvatar user={row} size={36} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{row.fullName}</p>
                    <dl className="mt-1.5 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-xs">
                      {detailColumns.map((column) => (
                        <div key={column.id} className="contents">
                          <dt className="text-ink-soft">{column.header}</dt>
                          <dd className="min-w-0 text-right break-words">
                            {renderCell(column, row)}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </>
  );
}
