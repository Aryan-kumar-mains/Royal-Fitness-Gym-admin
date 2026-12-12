import { LayoutDashboard } from "lucide-react";

export const metadata = { title: "Dashboard — Royal Fitness Admin" };

export default function DashboardPage() {
  return (
    <section className="flex flex-col gap-4">
      <h1 className="text-xl font-semibold sm:text-2xl">Dashboard</h1>
      <div className="flex flex-col items-center gap-3 rounded-md border border-line bg-surface px-4 py-20 text-center">
        <LayoutDashboard size={32} aria-hidden="true" className="text-accent" />
        <p className="text-lg font-semibold text-teal">Coming soon</p>
        <p className="max-w-sm text-sm text-ink-soft">
          Membership trends, revenue and attendance insights will live here.
        </p>
      </div>
    </section>
  );
}
