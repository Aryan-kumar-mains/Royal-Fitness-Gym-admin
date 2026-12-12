"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { AlertCircle, Plus, RefreshCw } from "lucide-react";
import Spinner from "@/components/ui/Spinner";
import { useDataTable } from "@/lib/hooks/useDataTable";
import { useColumnVisibility } from "@/lib/hooks/useColumnVisibility";
import { useDebouncedValue } from "@/lib/hooks/useDebouncedValue";
import { useUsers } from "@/lib/hooks/useUsers";
import { STATUS } from "@/lib/api/normalizeUser";
import { downloadRowsAsCsv } from "@/lib/utils/csv";
import { daysUntil, formatCurrency } from "@/lib/utils/format";
import { getColumns, getDefaultVisible } from "./columns";
import EmptyState from "./EmptyState";
import Pagination from "./Pagination";
import StatsBar from "./StatsBar";
import StatusTabs from "./StatusTabs";
import TableToolbar from "./TableToolbar";
import UsersTable from "./UsersTable";
import AlertBox from "../ui/AlertBox";
import { useRouter, useSearchParams } from "next/navigation";


const EXPIRY_WINDOW_DAYS = 7;

export default function UsersView({
  view,
  role,
  title,
  showTabs = false,
  showStats = false,
}) {
  const { users, isLoading, error, reload } = useUsers(role);
  const router = useRouter();
  const searchParams = useSearchParams();
  const [createdName, setCreatedName] = useState(null);

  const [activeTab, setActiveTab] = useState(STATUS.ACTIVE);
  const [searchInput, setSearchInput] = useState("");
  const [notice, setNotice] = useState("");
  const searchTerm = useDebouncedValue(searchInput, 250);

  const columns = useMemo(() => getColumns(view), [view]);
  const defaultVisible = useMemo(() => getDefaultVisible(view), [view]);
  const { visibleIds, visibleColumns, toggle, reset, showAll } = useColumnVisibility(
    `rfg-admin:columns:${view}`,
    columns,
    defaultVisible,
  );

  useEffect(() => {
    const name = searchParams.get("created");
    if (name) {
      setCreatedName(name);
      router.replace("/members", { scroll: false });
    }
  }, [searchParams, router]);
  useEffect(() => {
    if (!createdName) return undefined;
    const timer = setTimeout(() => setCreatedName(null), 5000);
    return () => clearTimeout(timer);
  }, [createdName]);

  const activeUsers = useMemo(
    () => users.filter((user) => user.status === STATUS.ACTIVE),
    [users],
  );
  const inactiveUsers = useMemo(
    () => users.filter((user) => user.status === STATUS.INACTIVE),
    [users],
  );

  const rows = useMemo(() => {
    if (!showTabs) return users;
    return activeTab === STATUS.ACTIVE ? activeUsers : inactiveUsers;
  }, [showTabs, users, activeTab, activeUsers, inactiveUsers]);

  // Scoping selection to the tab means rows picked under Active don't linger
  // invisibly once the admin switches to Inactive.
  const table = useDataTable({
    rows,
    columns: visibleColumns,
    searchTerm,
    selectionScope: showTabs ? activeTab : "all",
  });

  const stats = useMemo(() => {
    console.log("activeUsers :: ", activeUsers);
    const expiringSoon = activeUsers.filter((user) => {
      const days = daysUntil(user.membershipEndDate);
      return days !== null && days >= 0 && days <= EXPIRY_WINDOW_DAYS;
    }).length;

    const planValue = activeUsers.reduce(
      (total, user) => total + (Number(user.membershipPrice) || 0),
      0,
    );

    return [
      { label: "Total Members", value: users.length },
      { label: "Active", value: activeUsers.length },
      { label: `Expiring in ${EXPIRY_WINDOW_DAYS} days`, value: expiringSoon },
      { label: "Active Plan Value", value: formatCurrency(planValue) },
    ];
  }, [users, activeUsers]);

  const handleDownload = useCallback(() => {
    const exportRows = table.selectedRows.length > 0 ? table.selectedRows : table.sortedRows;
    if (exportRows.length === 0) {
      setNotice("There is nothing to download.");
      return;
    }
    const suffix = showTabs ? `-${activeTab}` : "";
    const stamp = new Date().toISOString().slice(0, 10);
    downloadRowsAsCsv(exportRows, visibleColumns, `${view}${suffix}-${stamp}.csv`);
  }, [table.selectedRows, table.sortedRows, visibleColumns, view, showTabs, activeTab]);

  const handleSendReminder = useCallback(() => {
    // Wire this to the reminder Lambda once that endpoint exists.
    setNotice(
      `Reminder queued for ${table.selectedRows.length} member(s). Backend endpoint is not connected yet.`,
    );
  }, [table.selectedRows.length]);

  useEffect(() => {
    if (!notice) return undefined;
    const timer = setTimeout(() => setNotice(""), 4000);
    return () => clearTimeout(timer);
  }, [notice]);

  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-semibold sm:text-2xl">{title}</h1>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={reload}
            disabled={isLoading}
            aria-label={`Refresh ${title.toLowerCase()}`}
            title="Refresh"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-line bg-surface hover:border-accent hover:text-accent disabled:opacity-50"
          >
            <RefreshCw size={16} className={isLoading ? "animate-spin" : ""} />
          </button>
          {view === "members" ? (
            <Link
              href="/members/new"
              aria-label="Add member"
              title="Add member"
              className="inline-flex h-9 w-9 items-center justify-center rounded-md bg-teal text-white hover:bg-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <Plus size={18} />
            </Link>
          ) : null}
        </div>
      </div>

      {showStats ? <StatsBar stats={stats} /> : null}

      {showTabs ? (
        <StatusTabs
          activeId={activeTab}
          onChange={setActiveTab}
          tabs={[
            { id: STATUS.ACTIVE, label: "Active Members", count: activeUsers.length },
            { id: STATUS.INACTIVE, label: "Inactive Members", count: inactiveUsers.length },
          ]}
        />
      ) : null}

      <TableToolbar
        searchTerm={searchInput}
        onSearchChange={setSearchInput}
        selectedCount={table.selectedRows.length}
        onSendReminder={handleSendReminder}
        onDownload={handleDownload}
        columns={columns}
        visibleIds={visibleIds}
        onToggleColumn={toggle}
        onResetColumns={reset}
        onShowAllColumns={showAll}
      />

      {notice ? (
        <p role="status" className="rounded-md bg-row-alt px-3 py-2 text-sm text-teal">
          {notice}
        </p>
      ) : null}

      <div className="overflow-hidden rounded-md border border-line bg-surface">
        {isLoading ? (
          <div className="flex items-center justify-center gap-2 py-16 text-sm text-ink-soft">
            <Spinner />
            Loading {title.toLowerCase()}…
          </div>
        ) : error ? (
          <div className="flex flex-col items-center gap-3 px-4 py-14 text-center">
            <AlertCircle size={28} aria-hidden="true" className="text-danger" />
            <p className="max-w-md text-sm">{error}</p>
            <button
              type="button"
              onClick={reload}
              className="inline-flex items-center gap-1.5 rounded-md border border-line px-3 py-1.5 text-sm hover:border-accent hover:text-accent"
            >
              <RefreshCw size={14} />
              Try again
            </button>
          </div>
        ) : table.pageRows.length === 0 ? (
          <EmptyState
            title={searchTerm ? `No match for “${searchTerm}”` : `No ${title.toLowerCase()} yet`}
            description={
              searchTerm ? "Try a different name." : "Records will appear here once added."
            }
          />
        ) : (
          <>
            <UsersTable
              columns={visibleColumns}
              rows={table.pageRows}
              sort={table.sort}
              onToggleSort={table.toggleSort}
              selectedIds={table.selectedIds}
              onToggleRow={table.toggleRow}
              onTogglePageSelection={table.togglePageSelection}
              allOnPageSelected={table.allOnPageSelected}
              someOnPageSelected={table.someOnPageSelected}
            />
            <Pagination
              page={table.page}
              totalPages={table.totalPages}
              pageSize={table.pageSize}
              onPageChange={table.setPage}
              onPageSizeChange={table.setPageSize}
              totalRows={table.filteredCount}
            />
          </>
        )}
      </div>
      {createdName ? (
        <AlertBox
          type="success"
          title="Member created"
          message={`${createdName} has been added successfully.`}
          onClose={() => setCreatedName(null)}
        />
      ) : null}
    </section>
  );
}
