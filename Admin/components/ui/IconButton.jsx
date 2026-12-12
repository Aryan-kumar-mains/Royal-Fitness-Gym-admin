"use client";

import { forwardRef } from "react";
import { cn } from "@/lib/utils";

const IconButton = forwardRef(function IconButton(
  { label, active = false, className, children, ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      type="button"
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex h-9 w-9 items-center justify-center rounded-md border border-line bg-surface text-ink-soft transition-colors",
        "hover:border-accent hover:text-accent",
        "disabled:cursor-not-allowed disabled:border-line disabled:bg-canvas disabled:text-line disabled:hover:text-line",
        active && "border-accent bg-row-alt text-accent",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
});

export default IconButton;
