"use client";

import { Dumbbell, Menu } from "lucide-react";
import { BRAND } from "@/lib/config/navigation";
import { initialsOf } from "@/lib/utils/format";

export default function Topbar({ onMenuClick, adminName }) {
  return (
    <header className="sticky top-0 z-30 bg-navy text-white">
      <div className="flex h-14 items-center justify-between px-3 sm:px-5">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onMenuClick}
            aria-label="Open menu"
            className="rounded p-1.5 hover:bg-white/10 lg:hidden"
          >
            <Menu size={20} />
          </button>
          <Dumbbell size={20} aria-hidden="true" className="text-accent" />
          <span className="text-sm font-semibold tracking-[0.18em]">{BRAND.name}</span>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="hidden text-xs font-medium tracking-[0.12em] uppercase sm:inline">
            {adminName}
          </span>
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent text-xs font-semibold">
            {initialsOf(adminName)}
          </span>
        </div>
      </div>
    </header>
  );
}
