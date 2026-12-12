"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BRAND, NAV_ITEMS } from "@/lib/config/navigation";

export default function Breadcrumb() {
  const pathname = usePathname();
  const current = NAV_ITEMS.find(
    (item) => pathname === item.href || pathname.startsWith(`${item.href}/`),
  );

  return (
    <div className="sticky top-14 z-20 bg-teal px-3 py-2.5 text-xs text-white/85 sm:px-5">
      <nav aria-label="Breadcrumb" className="flex items-center gap-2">
        <Link href="/members" className="hover:text-white">
          {BRAND.panelLabel}
        </Link>
        {current ? (
          <>
            <span aria-hidden="true">/</span>
            <span className="font-medium text-white">{current.label}</span>
          </>
        ) : null}
      </nav>
    </div>
  );
}
