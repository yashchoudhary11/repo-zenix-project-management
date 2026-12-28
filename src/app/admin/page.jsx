import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { getCurrentUser } from "@/lib/session";
import { getAdminDashboardData } from "@/actions/admin";
import { AdminDashboardClient } from "@/components/AdminDashboardClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  if (user.role !== "ADMIN") {
    return (
      <div className="max-w-md mx-auto py-16">
        <div className="glass-panel rounded-3xl p-8 text-center space-y-4">
          <div className="mx-auto h-12 w-12 rounded-2xl bg-rose-500/15 border border-rose-400/30 flex items-center justify-center text-rose-300">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="text-xl font-bold text-white">Admin Access Required</h1>
          <p className="text-sm text-slate-400">
            Your account does not have administrator privileges. Sign in with the
            admin account to access moderation controls.
          </p>
          <Link
            href="/"
            className="btn-gradient inline-flex items-center justify-center px-5 py-2.5 rounded-xl text-sm"
          >
            Back to Feed
          </Link>
        </div>
      </div>
    );
  }

  const data = await getAdminDashboardData();
  if (!data) {
    redirect("/");
  }

  return <AdminDashboardClient data={data} currentAdminId={user.id} />;
}
