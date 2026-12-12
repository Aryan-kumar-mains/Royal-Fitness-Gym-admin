"use client";

import { AlertCircle, CheckCircle2, Info, AlertTriangle, X } from "lucide-react";
import { cn } from "@/lib/utils";

const VARIANTS = {
  success: {
    container: "border-success/40 bg-success/10 text-success",
    Icon: CheckCircle2,
    role: "status",
  },
  error: {
    container: "border-danger/40 bg-danger/10 text-danger",
    Icon: AlertCircle,
    role: "alert",
  },
  warning: {
    container: "border-warning/40 bg-warning/10 text-warning",
    Icon: AlertTriangle,
    role: "alert",
  },
  info: {
    container: "border-teal/30 bg-row-alt text-teal",
    Icon: Info,
    role: "status",
  },
};

export default function AlertBox({
  type = "info",
  title,
  message,
  onClose,
  action,
  className,
}) {
  if (!message && !title) return null;

  const { container, Icon, role } = VARIANTS[type] ?? VARIANTS.info;

  return (
    <div
      role={role}
      className={cn(
        "flex items-start justify-between gap-3 rounded-md border px-4 py-3 text-sm",
        container,
        className,
      )}
    >
      <div className="flex items-start gap-2.5">
        <Icon size={18} aria-hidden="true" className="mt-0.5 shrink-0" />
        <div className="flex flex-col gap-0.5">
          {title ? <p className="font-semibold">{title}</p> : null}
          {message ? <p>{message}</p> : null}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {action}
        {onClose ? (
          <button
            type="button"
            onClick={onClose}
            aria-label="Dismiss alert"
            className="rounded p-0.5 opacity-80 hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <X size={16} aria-hidden="true" />
          </button>
        ) : null}
      </div>
    </div>
  );
}