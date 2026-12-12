import { toDate } from "./format";

const collator = new Intl.Collator("en", { sensitivity: "base", numeric: true });

/** Blank values always sort last, regardless of direction. */
function isBlank(value) {
  return value === null || value === undefined || value === "";
}

export function compareBy(column, a, b, direction) {
  const left = column.sortValue?.(a);
  const right = column.sortValue?.(b);

  if (isBlank(left) && isBlank(right)) return 0;
  if (isBlank(left)) return 1;
  if (isBlank(right)) return -1;

  let result;
  if (column.sortType === "number") {
    result = Number(left) - Number(right);
  } else if (column.sortType === "date") {
    result = (toDate(left)?.getTime() ?? 0) - (toDate(right)?.getTime() ?? 0);
  } else {
    result = collator.compare(String(left), String(right));
  }

  return direction === "desc" ? -result : result;
}
