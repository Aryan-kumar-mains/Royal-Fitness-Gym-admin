"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import { NAV_ITEMS } from "@/lib/config/navigation";
import { cn } from "@/lib/utils";

function NavLinks({ onNavigate }) {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col py-2">
      {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
        const isActive = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "flex items-center gap-3 border-l-[3px] px-4 py-2.5 text-sm transition-colors",
              isActive
                ? "border-accent bg-row-alt font-semibold text-teal"
                : "border-transparent text-ink-soft hover:bg-canvas hover:text-ink",
            )}
          >
            <Icon size={18} aria-hidden="true" />
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export default function Sidebar({ isOpen, onClose }) {
  return (
    <>
      <aside className="hidden w-56 shrink-0 border-r border-line bg-surface lg:block">
        <div className="sticky top-[104px]">
          <NavLinks />
        </div>
      </aside>

      {/* Mobile drawer */}
      <div
        className={cn(
          "fixed inset-0 z-40 lg:hidden",
          isOpen ? "pointer-events-auto" : "pointer-events-none",
        )}
        aria-hidden={!isOpen}
      >
        <div
          onClick={onClose}
          className={cn(
            "absolute inset-0 bg-navy-dark/50 transition-opacity",
            isOpen ? "opacity-100" : "opacity-0",
          )}
        />
        <aside
          className={cn(
            "absolute inset-y-0 left-0 w-64 bg-surface shadow-xl transition-transform duration-200",
            isOpen ? "translate-x-0" : "-translate-x-full",
          )}
        >
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <span className="text-sm font-semibold text-teal">Menu</span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close menu"
              className="rounded p-1 text-ink-soft hover:bg-canvas"
            >
              <X size={18} />
            </button>
          </div>
          <NavLinks onNavigate={onClose} />
        </aside>
      </div>
    </>
  );
}
