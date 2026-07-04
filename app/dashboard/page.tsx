import { redirect } from "next/navigation";
import { getMyApplications, getDraftApplication, getMyActiveLoans } from "@/lib/actions/loan";
import { getCurrentUser } from "@/lib/actions/auth";
import { StatusBadge } from "@/components/ui/StatusBadge";
import Link from "next/link";
import { FaFileAlt, FaMoneyBillWave, FaCalendarAlt, FaPlus, FaPlay, FaChevronRight } from "react-icons/fa";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const [appsRes, draftRes, userRes, activeLoansRes] = await Promise.all([
    getMyApplications(),
    getDraftApplication(),
    getCurrentUser(),
    getMyActiveLoans(),
  ]);

  if (userRes.status === 401 || appsRes.status === 401 || draftRes.status === 401 || activeLoansRes.status === 401) {
    redirect("/login?expired=true");
  }

  const applications = appsRes.success ? appsRes.data : [];
  const draft = draftRes.success && draftRes.data ? draftRes.data : null;
  const userName = userRes.success && userRes.data ? userRes.data.name : "";
  const activeLoans = activeLoansRes.success && Array.isArray(activeLoansRes.data) ? activeLoansRes.data : [];
  const totalBorrowed = activeLoans.reduce((sum: number, loan: any) => sum + (loan.approved_amount || 0), 0);
  const nextLoan: any = activeLoans.length > 0 ? activeLoans.find((l: any) => l.next_payment) || activeLoans[0] : null;
  const nextPaymentAmount = nextLoan?.next_payment?.amount_due || 0;
  const nextPaymentDate = nextLoan?.next_payment?.due_date || null;

  const hasActivities = (Array.isArray(applications) && applications.length > 0) || draft;

  return (
    <div className="flex-1 p-6 md:p-10 bg-slate-50 dark:bg-slate-950">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">Client Dashboard</h1>
            <p className="mt-1 text-slate-500 dark:text-slate-400">Welcome back{userName ? `, ${userName}` : ""}. Here is an overview of your loans.</p>
          </div>
          
          <div className="flex items-center gap-3">
            {draft ? (
              <Link 
                href={`/dashboard/apply`} 
                className="inline-flex items-center justify-center px-5 py-2.5 rounded-lg font-medium bg-blue-600 text-white hover:bg-blue-700 transition-colors shadow-sm"
              >
                <FaPlay className="mr-2 h-4 w-4" /> Resume Application
              </Link>
            ) : (
              <Link 
                href="/dashboard/apply" 
                className="inline-flex items-center justify-center px-5 py-2.5 rounded-lg font-medium bg-blue-600 text-white hover:bg-blue-700 transition-colors shadow-sm"
              >
                <FaPlus className="mr-2 h-4 w-4" /> Start New Application
              </Link>
            )}
          </div>
        </div>

        {/* Fallback for new user */}
        {!hasActivities ? (
          <div className="glass-panel p-12 text-center rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm bg-white dark:bg-slate-900/50">
            <div className="mx-auto w-16 h-16 bg-blue-50 dark:bg-blue-900/30 rounded-full flex items-center justify-center mb-4">
              <FaFileAlt className="h-8 w-8 text-blue-500" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">No active loans</h3>
            <p className="text-slate-500 dark:text-slate-400 max-w-sm mx-auto mb-6">
              You haven't applied for any loans yet. Start a new application to get the financial support you need.
            </p>
            <Link 
              href="/dashboard/apply" 
              className="inline-flex items-center justify-center px-6 py-3 rounded-lg font-medium bg-slate-900 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100 transition-colors"
            >
              Apply for a Loan Now
            </Link>
          </div>
        ) : (
          <>
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="glass-panel p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-start space-x-4">
                <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400">
                  <FaFileAlt className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Active Loans</p>
                  <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{activeLoans.length}</p>
                </div>
              </div>

              <div className="glass-panel p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-start space-x-4">
                <div className="p-3 rounded-lg bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-400">
                  <FaMoneyBillWave className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Total Borrowed</p>
                  <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">${totalBorrowed.toLocaleString()}</p>
                </div>
              </div>

              <div className="glass-panel p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-start space-x-4">
                <div className="p-3 rounded-lg bg-orange-50 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400">
                  <FaCalendarAlt className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Next Payment</p>
                  <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
                    {nextPaymentAmount > 0 ? `$${Number(nextPaymentAmount).toLocaleString()}` : "None"}
                  </p>
                  {nextPaymentDate && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Due: {new Date(nextPaymentDate).toLocaleDateString()}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Recent Applications Table */}
            <div className="glass-panel rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm">
              <div className="px-6 py-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Recent Applications</h3>
                <Link href="/dashboard/user" className="text-sm font-medium text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300">
                  View All Applications &rarr;
                </Link>
              </div>
              
              {Array.isArray(applications) && applications.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/50 uppercase">
                      <tr>
                        <th className="px-6 py-4 font-medium">Date</th>
                        <th className="px-6 py-4 font-medium">Amount Requested</th>
                        <th className="px-6 py-4 font-medium">Status</th>
                        <th className="px-6 py-4 font-medium text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                      {applications.slice(0, 5).map((app: any, idx: number) => (
                        <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                          <td className="px-6 py-4 whitespace-nowrap text-slate-900 dark:text-slate-300">
                            {new Date(app.created_at || Date.now()).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-slate-900 dark:text-slate-300 font-medium">
                            ${app.amount_requested?.toLocaleString() || "0"}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <StatusBadge status={app.status || "draft"} />
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right space-x-3">
                            {(app.status === "approved" || app.status === "disbursed") && (
                              <Link href={`/dashboard/user/loans/${app.agreement_id || app.application_id}`} className="inline-flex items-center gap-1 text-emerald-600 hover:text-emerald-800 dark:text-emerald-450 dark:hover:text-emerald-350 font-semibold mr-3">
                                View Loan &amp; Payments <FaChevronRight className="h-3 w-3" />
                              </Link>
                            )}
                            <Link href={`/dashboard/user/applications/${app.application_id}`} className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 font-medium">
                              View Details <FaChevronRight className="h-3 w-3" />
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="px-6 py-10 text-center">
                  <p className="text-slate-500 dark:text-slate-400">No applications found.</p>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
