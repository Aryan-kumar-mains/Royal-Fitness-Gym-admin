"use client";

import { useCallback, useMemo, useReducer } from "react";
import { compareBy } from "@/lib/utils/sort";

export const PAGE_SIZE_OPTIONS = [10, 25, 50, 100];

const EMPTY_SELECTION = new Set();

function createInitialState({ initialPageSize, selectionScope }) {
  return {
    sort: { columnId: null, direction: "asc" },
    pageSize: initialPageSize,
    pageState: { deps: null, page: 1 },
    selection: { scope: selectionScope, ids: EMPTY_SELECTION },
  };
}

function tableReducer(state, action) {
  switch (action.type) {
    case "TOGGLE_SORT": {
      const { columnId } = action;
      if (state.sort.columnId !== columnId) {
        return { ...state, sort: { columnId, direction: "asc" } };
      }
      if (state.sort.direction === "asc") {
        return { ...state, sort: { columnId, direction: "desc" } };
      }
      return { ...state, sort: { columnId: null, direction: "asc" } };
    }
    case "SET_PAGE":
      return {
        ...state,
        pageState: { deps: action.deps, page: action.page },
      };
    case "SET_PAGE_SIZE":
      return {
        ...state,
        pageSize: action.pageSize,
      };
    case "TOGGLE_ROW": {
      const base =
        state.selection.scope === action.scope ? state.selection.ids : EMPTY_SELECTION;
      const next = new Set(base);
      if (next.has(action.id)) next.delete(action.id);
      else next.add(action.id);
      return {
        ...state,
        selection: { scope: action.scope, ids: next },
      };
    }
    case "TOGGLE_PAGE_SELECTION": {
      const base =
        state.selection.scope === action.scope ? state.selection.ids : EMPTY_SELECTION;
      const next = new Set(base);
      if (action.pageIds.every((id) => next.has(id))) {
        action.pageIds.forEach((id) => next.delete(id));
      } else {
        action.pageIds.forEach((id) => next.add(id));
      }
      return {
        ...state,
        selection: { scope: action.scope, ids: next },
      };
    }
    default:
      return state;
  }
}

/**
 * Client-side search, sort, pagination and row selection over an already
 * fetched list. Selection survives paging and sorting because it is keyed by
 * user id, and resets when `selectionScope` changes (e.g. switching tabs).
 */
export function useDataTable({
  rows,
  columns,
  searchTerm,
  selectionScope = "all",
  initialPageSize = 10,
}) {
  const [state, dispatch] = useReducer(
    tableReducer,
    { initialPageSize, selectionScope },
    createInitialState,
  );

  const { sort, pageSize, pageState, selection } = state;

  const filteredRows = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return rows;
    return rows.filter((row) => row.fullName.toLowerCase().includes(term));
  }, [rows, searchTerm]);

  const sortedRows = useMemo(() => {
    if (!sort.columnId) return filteredRows;
    const column = columns.find((item) => item.id === sort.columnId);
    if (!column?.sortValue) return filteredRows;
    return [...filteredRows].sort((a, b) => compareBy(column, a, b, sort.direction));
  }, [filteredRows, columns, sort]);

  const totalPages = Math.max(1, Math.ceil(sortedRows.length / pageSize));

  // A narrower result set shouldn't strand the user on an empty page, so the
  // page number is only kept while the inputs behind it are unchanged.
  const pageDeps = pageState.deps;
  const isPageCurrent =
    pageDeps !== null &&
    pageDeps[0] === searchTerm &&
    pageDeps[1] === pageSize &&
    pageDeps[2] === rows;
  const page = Math.min(isPageCurrent ? pageState.page : 1, totalPages);

  const setPage = useCallback(
    (next) =>
      dispatch({
        type: "SET_PAGE",
        deps: [searchTerm, pageSize, rows],
        page: next,
      }),
    [searchTerm, pageSize, rows],
  );

  const setPageSize = useCallback(
    (nextSize) => dispatch({ type: "SET_PAGE_SIZE", pageSize: nextSize }),
    [],
  );

  const pageRows = useMemo(() => {
    const start = (page - 1) * pageSize;
    return sortedRows.slice(start, start + pageSize);
  }, [sortedRows, page, pageSize]);

  const toggleSort = useCallback(
    (columnId) => dispatch({ type: "TOGGLE_SORT", columnId }),
    [],
  );

  const selectedIds =
    selection.scope === selectionScope ? selection.ids : EMPTY_SELECTION;

  const toggleRow = useCallback(
    (id) => dispatch({ type: "TOGGLE_ROW", id, scope: selectionScope }),
    [selectionScope],
  );

  const pageIds = useMemo(() => pageRows.map((row) => row.id), [pageRows]);
  const allOnPageSelected =
    pageIds.length > 0 && pageIds.every((id) => selectedIds.has(id));
  const someOnPageSelected =
    !allOnPageSelected && pageIds.some((id) => selectedIds.has(id));

  const togglePageSelection = useCallback(
    () =>
      dispatch({
        type: "TOGGLE_PAGE_SELECTION",
        pageIds,
        scope: selectionScope,
      }),
    [pageIds, selectionScope],
  );

  const selectedRows = useMemo(
    () => sortedRows.filter((row) => selectedIds.has(row.id)),
    [sortedRows, selectedIds],
  );

  return {
    sort,
    toggleSort,
    page,
    setPage,
    pageSize,
    setPageSize,
    totalPages,
    pageRows,
    sortedRows,
    filteredCount: sortedRows.length,
    selectedIds,
    selectedRows,
    toggleRow,
    togglePageSelection,
    allOnPageSelected,
    someOnPageSelected,
  };
}
