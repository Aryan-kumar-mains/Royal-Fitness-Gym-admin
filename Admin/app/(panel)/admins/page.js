// import UsersView from "@/components/users/UsersView";
// import { ROLE } from "@/lib/api/users";

// export const metadata = { title: "Admin — Royal Fitness Admin" };

// export default function AdminsPage() {
//   return <UsersView view="admins" role={ROLE.ADMIN} title="Admin" />;
// }


import UsersView from "@/components/users/UsersView";
import { ROLE } from "@/lib/api/users";

export const metadata = { title: "Admin — Royal Fitness Admin" };

export default function AdminsPage() {
  return <UsersView view="admins" role={ROLE.ADMIN} title="Admin" />;
}