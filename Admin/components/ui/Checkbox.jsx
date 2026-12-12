"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

export default function Checkbox({ indeterminate = false, className, ...props }) {
  const ref = useRef(null);

  useEffect(() => {
    if (ref.current) ref.current.indeterminate = indeterminate;
  }, [indeterminate]);

  return (
    <input
      ref={ref}
      type="checkbox"
      className={cn(
        "h-4 w-4 cursor-pointer rounded border-line accent-accent",
        className,
      )}
      {...props}
    />
  );
}
