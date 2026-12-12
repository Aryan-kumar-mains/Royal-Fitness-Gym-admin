"use client";

import { BellRing, Download } from "lucide-react";
import IconButton from "@/components/ui/IconButton";
import ColumnSettingsMenu from "./ColumnSettingsMenu";
import SearchInput from "./SearchInput";

export default function TableToolbar({
  searchTerm,
  onSearchChange,
  selectedCount,
  onSendReminder,
  onDownload,
  columns,
  visibleIds,
  onToggleColumn,
  onResetColumns,
  onShowAllColumns,
}) {
  const hasSelection = selectedCount > 0;

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-3">
        <SearchInput
          value={searchTerm}
          onChange={onSearchChange}
          placeholder="Search by name  ( / )"
        />
        {hasSelection ? (
          <span className="hidden text-xs text-ink-soft sm:inline">
            {selectedCount} selected
          </span>
        ) : null}
      </div>

      <div className="flex items-center gap-2 self-end sm:self-auto">
        <IconButton
          label={
            hasSelection
              ? `Send reminder to ${selectedCount} selected`
              : "Select rows to send a reminder"
          }
          disabled={!hasSelection}
          onClick={onSendReminder}
        >
          <BellRing size={16} />
        </IconButton>
        <IconButton
          label={hasSelection ? "Download selected rows" : "Download all rows"}
          onClick={onDownload}
        >
          <Download size={16} />
        </IconButton>
        <ColumnSettingsMenu
          columns={columns}
          visibleIds={visibleIds}
          onToggle={onToggleColumn}
          onReset={onResetColumns}
          onShowAll={onShowAllColumns}
        />
      </div>
    </div>
  );
}
