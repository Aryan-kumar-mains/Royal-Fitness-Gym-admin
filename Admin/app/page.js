// import { redirect } from "next/navigation";

// export default function Home() {
//   redirect("/members");
// }


"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/members");
  }, [router]);
  return null;
}