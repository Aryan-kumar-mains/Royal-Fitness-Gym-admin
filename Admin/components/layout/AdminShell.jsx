"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import Breadcrumb from "./Breadcrumb";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

export default function AdminShell({ adminName, children }) {
  const pathname = usePathname();

  // Tying the open state to the route it was opened on closes the mobile
  // drawer on navigation without an effect.
  const [menu, setMenu] = useState({ path: null, isOpen: false });
  const isMenuOpen = menu.isOpen && menu.path === pathname;

  return (
    <div className="min-h-screen">
      <Topbar
        adminName={adminName}
        onMenuClick={() => setMenu({ path: pathname, isOpen: true })}
      />
      <Breadcrumb />
      <div className="flex">
        <Sidebar
          isOpen={isMenuOpen}
          onClose={() => setMenu({ path: pathname, isOpen: false })}
        />
        <main className="min-w-0 flex-1 px-3 py-5 sm:px-5 lg:px-6">{children}</main>
      </div>
    </div>
  );
}
