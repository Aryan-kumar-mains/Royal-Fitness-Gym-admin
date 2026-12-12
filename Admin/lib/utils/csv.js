function escapeCell(value) {
  const text = value === null || value === undefined ? "" : String(value);
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/** Exports exactly the columns currently visible, in their on-screen order. */
export function downloadRowsAsCsv(rows, columns, fileName) {
  const exportable = columns.filter((column) => column.id !== "avatar");
  const header = exportable.map((column) => escapeCell(column.header));
  const body = rows.map((row) =>
    exportable.map((column) => escapeCell(column.display?.(row) ?? "")),
  );

  const csv = [header, ...body].map((line) => line.join(",")).join("\r\n");
  // The BOM keeps Excel from mangling the ₹ sign and other non-ASCII text.
  const blob = new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
