// import UsersView from "@/components/users/UsersView";
// import { ROLE } from "@/lib/api/users";

// export const metadata = { title: "Members — Royal Fitness Admin" };

// export default function MembersPage() {
//   return (
//     <UsersView view="members" role={ROLE.USER} title="Members" showTabs showStats />
//   );
// }

import { Suspense } from "react";
import UsersView from "@/components/users/UsersView";
import { ROLE } from "@/lib/api/users";

export const metadata = { title: "Members — Royal Fitness Admin" };

export default function MembersPage() {
  return (
    <Suspense fallback={null}>
      <UsersView view="members" role={ROLE.USER} title="Members" showTabs showStats />
    </Suspense>
  );
}