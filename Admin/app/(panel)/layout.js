// import AdminShell from "@/components/layout/AdminShell";

// export default function PanelLayout({ children }) {
//   // Swap this for the signed-in admin once auth is wired up.
//   return <AdminShell adminName="Aryan Kumar">{children}</AdminShell>;
// }

import { Suspense } from "react";
import AdminShell from "@/components/layout/AdminShell";

export default function PanelLayout({ children }) {
  // Swap this for the signed-in admin once auth is wired up.
  return (
    <AdminShell adminName="Aryan Kumar">
      <Suspense fallback={null}>{children}</Suspense>
    </AdminShell>
  );
}