const DAY_MS = 24 * 60 * 60 * 1000;

export function toDate(value) {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** Renders as DD-MM-YYYY to match the rest of the panel. */
export function formatDate(value) {
  const date = toDate(value);
  if (!date) return "—";
  const dd = String(date.getDate()).padStart(2, "0");
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  return `${dd}-${mm}-${date.getFullYear()}`;
}

export function formatDateTime(value) {
  const date = toDate(value);
  if (!date) return "—";
  return `${formatDate(date)} ${date.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  })}`;
}

/** Whole days from today to `value`; negative once the date has passed. */
export function daysUntil(value) {
  const date = toDate(value);
  if (!date) return null;
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const target = new Date(date);
  target.setHours(0, 0, 0, 0);
  return Math.round((target - startOfToday) / DAY_MS);
}

export function formatRelativeDays(value) {
  const days = daysUntil(value);
  if (days === null) return "";
  if (days === 0) return "today";
  if (days > 0) return `in ${days}d`;
  return `${Math.abs(days)}d ago`;
}

export function formatCurrency(value) {
  if (value === null || value === undefined || value === "") return "—";
  const amount = Number(value);
  if (Number.isNaN(amount)) return "—";
  return `₹${amount.toLocaleString("en-IN")}`;
}

export function formatPhone(value) {
  if (!value) return "—";
  return String(value);
}

export function formatText(value) {
  if (value === null || value === undefined || value === "") return "—";
  return String(value);
}

export function formatBoolean(value) {
  return value ? "Yes" : "No";
}

export function titleCase(value) {
  if (!value) return "—";
  return String(value)
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

const MEMBERSHIP_LABELS = {
  monthly: "1 Month",
  quarterly: "3 Month",
  halfyearly: "6 Month",
  yearly: "12 Month",
};

/** Plan keys are stored as monthly/quarterly/... but shown as "3 Month" etc. */
export function formatMembershipType(value) {
  if (!value) return "—";
  const key = String(value).toLowerCase().replace(/[\s_-]/g, "");
  return MEMBERSHIP_LABELS[key] ?? titleCase(value);
}

export function initialsOf(name) {
  if (!name) return "?";
  const parts = String(name).trim().split(/\s+/).slice(0, 2);
  return parts.map((part) => part[0]?.toUpperCase() ?? "").join("") || "?";
}

const AVATAR_PALETTE = [
  { bg: "#fde8e8", fg: "#b03a3a" },
  { bg: "#e6f4ea", fg: "#1f7a46" },
  { bg: "#e8eefd", fg: "#2f4fa8" },
  { bg: "#fdf2e0", fg: "#9a6a12" },
  { bg: "#f0e8fb", fg: "#6b3fa0" },
  { bg: "#e0f3f6", fg: "#13697d" },
];

/** Stable colour per user so avatars don't reshuffle between renders. */
export function avatarColor(seed) {
  const text = String(seed ?? "");
  let hash = 0;
  for (let i = 0; i < text.length; i += 1) {
    hash = (hash * 31 + text.charCodeAt(i)) % 100000;
  }
  return AVATAR_PALETTE[hash % AVATAR_PALETTE.length];
}
