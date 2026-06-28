import { redirect } from "next/navigation";
import Link from "next/link";
import { getMyApplications } from "@/lib/actions/loan";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { FaFileAlt, FaMoneyBillWave, FaClock, FaSearch } from "react-icons/fa";

export const dynamic = "force-dynamic";

export default async function UserApplicationsPage() {
  const appsRes = await getMyApplications();

  if (appsRes.status === 401) {
    redirect("/login?expired=true");
  }

  const applications = appsRes.success && Array.isArray(appsRes.data) ? appsRes.data : [];

  return (
    <div className="flex-1 p-6 md:p-10 bg-slate-50 dark:bg-slate-950">
      <div className="max-w-7xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">My Applications</h1>
          <p className="mt-1 text-slate-500 dark:text-slate-400">
            View all your loan applications and their current status.
          </p>
        </div>

        {applications.length === 0 ? (
          <div className="glass-panel p-12 text-center rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm bg-white dark:bg-slate-900/50">
            <div className="mx-auto w-16 h-16 bg-blue-50 dark:bg-blue-900/30 rounded-full flex items-center justify-center mb-4">
              <FaFileAlt className="h-8 w-8 text-blue-500" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">No applications yet</h3>
            <p className="text-slate-500 dark:text-slate-400 max-w-sm mx-auto mb-6">
              You haven&apos;t submitted any loan applications. Start a new one.
            </p>
            <Link
              href="/dashboard/apply"
              className="inline-flex items-center px-6 py-3 rounded-lg font-medium bg-slate-900 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100 transition-colors"
            >
              Apply for a Loan
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {applications.map((app: any) => {
              const statusKey = (app.status || "draft").toLowerCase();
              return (
                <Link
                  key={app.application_id}
                  href={(statusKey === "approved" || statusKey === "disbursed")
                    ? `/dashboard/user/loans/${app.agreement_id || app.application_id}`
                    : `/dashboard/user/applications/${app.application_id}`}
                  className="group block glass-panel rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm hover:shadow-md hover:border-blue-300 dark:hover:border-blue-700 transition-all overflow-hidden"
                >
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <StatusBadge status={statusKey} />
                      <span className="text-xs text-slate-400">
                        {new Date(app.created_at || Date.now()).toLocaleDateString()}
                      </span>
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400">
                          <FaMoneyBillWave className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="text-xs text-slate-500 dark:text-slate-400">Amount Requested</p>
                          <p className="text-lg font-bold text-slate-900 dark:text-white">
                            ${app.amount_requested?.toLocaleString() || "0"}
                          </p>
                        </div>
                      </div>

                      {app.loan_purpose && (
                        <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-2">
                          {app.loan_purpose}
                        </p>
                      )}
                    </div>

                    <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                      <span className="text-xs text-slate-400 flex items-center gap-1">
                        <FaClock className="h-3 w-3" />
                        {app.duration_requested ? `${app.duration_requested} months` : "N/A"}
                      </span>
                      <span className="text-sm font-medium text-blue-600 dark:text-blue-400 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
                        <FaSearch className="h-3 w-3" /> View Details
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
