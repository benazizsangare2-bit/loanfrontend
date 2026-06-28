"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  FaArrowLeft, FaCalendarAlt, FaMoneyBillWave, FaClock, FaCheckCircle,
  FaFileSignature, FaTimesCircle, FaDownload, FaHistory, FaExclamationTriangle,
  FaSpinner, FaArrowRight, FaHourglassHalf
} from "react-icons/fa";
import {
  getAgreementDetails,
  getRepaymentSchedule,
  getNextPayment,
  getPaymentHistory,
  getCurrentLateFees,
  getMyApplications,
  getSignatureStatus
} from "@/lib/actions/loan";
import { redirectIfUnauthorized } from "@/lib/utils/authRedirect";

type PageState = "loading" | "success" | "error";

interface LoanData {
  agreement: any;
  schedule: any[];
  nextPayment: any;
  payments: any[];
  lateFees: any;
  pendingApps: any[];
  signature: any;
}

export default function UserLoanAgreementPage() {
  const params = useParams();
  const router = useRouter();
  const loanId = Number(params?.id);

  const [state, setState] = useState<PageState>("loading");
  const [errorMsg, setErrorMsg] = useState("");
  const [data, setData] = useState<LoanData | null>(null);

  useEffect(() => {
    if (!loanId || isNaN(loanId)) {
      setState("error");
      setErrorMsg("Invalid loan agreement ID.");
      return;
    }

    const loadAllData = async () => {
      try {
        const [
          agrRes,
          scheduleRes,
          nextPayRes,
          historyRes,
          feesRes,
          appsRes,
          sigRes
        ] = await Promise.all([
          getAgreementDetails(loanId).catch(() => ({ success: false, data: null })),
          getRepaymentSchedule(loanId).catch(() => ({ success: false, data: [] })),
          getNextPayment(loanId).catch(() => ({ success: false, data: null })),
          getPaymentHistory(loanId).catch(() => ({ success: false, data: [] })),
          getCurrentLateFees(loanId).catch(() => ({ success: false, data: null })),
          getMyApplications().catch(() => ({ success: false, data: [] })),
          getSignatureStatus(loanId).catch(() => ({ success: false, data: null }))
        ]);

        if (redirectIfUnauthorized(agrRes as { success: boolean; status?: number }, router)) return;

        if (!agrRes.success) {
          setState("error");
          setErrorMsg("Failed to retrieve loan agreement details.");
          return;
        }

        const pendingApps = (appsRes.success && Array.isArray(appsRes.data))
          ? appsRes.data.filter((app: any) => app.status === "pending" || app.status === "under_review")
          : [];

        setData({
          agreement: agrRes.data,
          schedule: scheduleRes.success && Array.isArray(scheduleRes.data) ? scheduleRes.data : [],
          nextPayment: nextPayRes.success ? nextPayRes.data : null,
          payments: historyRes.success && Array.isArray(historyRes.data) ? historyRes.data : [],
          lateFees: feesRes.success ? feesRes.data : null,
          pendingApps,
          signature: sigRes.success ? sigRes.data : null,
        });

        setState("success");
      } catch (err) {
        console.error("Error loading loan data:", err);
        setState("error");
        setErrorMsg("An unexpected error occurred while loading loan details.");
      }
    };

    loadAllData();
  }, [loanId]);

  if (state === "loading") {
    return (
      <div className="flex-1 p-6 md:p-10 bg-slate-50 dark:bg-slate-950 flex items-center justify-center min-h-screen">
        <div className="text-center">
          <FaSpinner className="animate-spin h-10 w-10 text-blue-600 mx-auto mb-4" />
          <p className="text-slate-500">Loading loan dashboard details...</p>
        </div>
      </div>
    );
  }

  if (state === "error" || !data) {
    return (
      <div className="flex-1 p-6 md:p-10 bg-slate-50 dark:bg-slate-950 flex items-center justify-center min-h-screen">
        <div className="text-center space-y-4">
          <FaTimesCircle className="h-16 w-16 text-red-500 mx-auto" />
          <h3 className="text-xl font-bold text-slate-900 dark:text-white">Failed to Load Dashboard</h3>
          <p className="text-slate-500 dark:text-slate-400 max-w-sm mx-auto">{errorMsg}</p>
          <button
            onClick={() => router.push("/dashboard")}
            className="px-6 py-3 rounded-xl font-medium bg-slate-900 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100 transition-colors"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const { agreement, schedule, nextPayment, payments, lateFees, pendingApps, signature } = data;
  const isSigned = signature?.is_signed;
  const isDisbursed = agreement.disbursement_date !== null;

  return (
    <div className="flex-1 p-4 md:p-8 bg-slate-50 dark:bg-slate-950 min-h-screen">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.push("/dashboard")}
              className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:border-slate-300 dark:hover:border-slate-700 transition-colors shadow-sm"
            >
              <FaArrowLeft className="h-4 w-4" />
            </button>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Active Loan #{agreement.agreement_id}</h1>
                <span className={`px-3 py-1 text-xs font-semibold rounded-full ${
                  isDisbursed
                    ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400"
                    : isSigned
                    ? "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400"
                    : "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400"
                }`}>
                  {isDisbursed ? "Active / Disbursed" : isSigned ? "Signed / Approved" : "Pending Signature"}
                </span>
              </div>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                Approved Terms &amp; Schedules Dashboard
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {!isSigned && (
              <Link
                href={`/dashboard/user/agree/${agreement.agreement_id}`}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium bg-blue-600 text-white hover:bg-blue-700 transition-colors shadow-sm"
              >
                <FaFileSignature className="h-4 w-4" /> Sign Agreement
              </Link>
            )}
            {isSigned && (
              <>
                <Link
                  href={`/dashboard/user/agreements/${agreement.agreement_id}`}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors shadow-sm"
                >
                  <FaFileSignature className="h-4 w-4" /> View Agreement
                </Link>
                <button
                  onClick={() => window.open(`/api/agreements/${agreement.agreement_id}/download`, "_blank")}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors shadow-sm"
                >
                  <FaDownload className="h-4 w-4" /> Download Signed Copy
                </button>
              </>
            )}
          </div>
        </div>

        {/* Banners & Notifications */}
        {!isSigned && (
          <div className="p-4 rounded-xl border border-yellow-200 dark:border-yellow-800 bg-yellow-50 dark:bg-yellow-950/20 text-yellow-800 dark:text-yellow-300 flex items-start gap-3">
            <FaExclamationTriangle className="h-5 w-5 mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-semibold text-sm">Action Required: Sign Your Loan Agreement</p>
              <p className="text-xs mt-1 text-yellow-700 dark:text-yellow-400">
                Your application has been accepted with terms shown below. You must electronically sign the agreement before funds can be disbursed.
              </p>
              <Link href={`/dashboard/user/agree/${agreement.agreement_id}`} className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 mt-2 hover:underline">
                Go to signing sheet <FaArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </div>
        )}

        {/* Quick Stats overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="glass-panel p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Approved Loan</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
              ${Number(agreement.approved_amount || 0).toLocaleString()}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Duration: {agreement.duration_months || 0} months</p>
          </div>

          <div className="glass-panel p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Interest Rate</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{agreement.interest_rate || 0}%</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Fixed Annual Rate</p>
          </div>

          <div className="glass-panel p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Next Payment</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
              {nextPayment?.amount_due != null ? `$${Number(nextPayment.amount_due).toLocaleString()}` : "None"}
            </p>
            {nextPayment?.due_date && (
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Due: {new Date(nextPayment.due_date).toLocaleDateString()}</p>
            )}
          </div>

          <div className="glass-panel p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Accrued Late Fees</p>
            <p className="text-2xl font-bold text-red-600 dark:text-red-400 mt-1">
              ${lateFees?.total_late_fee_due != null ? Number(lateFees.total_late_fee_due).toLocaleString() : "0"}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Subject to late charge rate</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main content - Agreement details & schedules */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Agreement Terms Details */}
            <div className="glass-panel rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm">
              <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center gap-3">
                <div className="p-2 rounded-lg bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400">
                  <FaFileSignature className="h-4 w-4" />
                </div>
                <h3 className="font-semibold text-slate-900 dark:text-white">Loan Agreement Terms</h3>
              </div>
              <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Principal &amp; Payments</h4>
                  <div className="space-y-2.5">
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500">Approved Loan Amount:</span>
                      <span className="font-semibold text-slate-900 dark:text-white">${Number(agreement.approved_amount || 0).toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500">Monthly Installment:</span>
                      <span className="font-semibold text-slate-900 dark:text-white">${Number(agreement.monthly_payment || 0).toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500">Total Repayment Amount:</span>
                      <span className="font-semibold text-slate-900 dark:text-white">${Number(agreement.total_repayment || 0).toLocaleString()}</span>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Key Timestamps &amp; Dates</h4>
                  <div className="space-y-2.5">
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500">Disbursement Date:</span>
                      <span className="font-medium text-slate-900 dark:text-slate-200">
                        {agreement.disbursement_date ? new Date(agreement.disbursement_date).toLocaleDateString() : "Pending disbursement"}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500">First Repayment Date:</span>
                      <span className="font-medium text-slate-900 dark:text-slate-200">
                        {agreement.first_payment_date ? new Date(agreement.first_payment_date).toLocaleDateString() : "Pending disbursement"}
                      </span>
                    </div>
                    {signature?.signed_at && (
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-500">Signature Date:</span>
                        <span className="font-medium text-slate-900 dark:text-slate-200">
                          {new Date(signature.signed_at).toLocaleString()}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Repayment Schedule */}
            <div className="glass-panel rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm">
              <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center gap-3">
                <div className="p-2 rounded-lg bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400">
                  <FaCalendarAlt className="h-4 w-4" />
                </div>
                <h3 className="font-semibold text-slate-900 dark:text-white">Repayment Schedule</h3>
              </div>
              <div className="p-0">
                {schedule.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/50 uppercase">
                        <tr>
                          <th className="px-6 py-3 font-medium">#</th>
                          <th className="px-6 py-3 font-medium">Due Date</th>
                          <th className="px-6 py-3 font-medium">Amount Due</th>
                          <th className="px-6 py-3 font-medium">Principal</th>
                          <th className="px-6 py-3 font-medium">Interest</th>
                          <th className="px-6 py-3 font-medium">Remaining</th>
                          <th className="px-6 py-3 font-medium">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                        {schedule.map((item: any, idx: number) => (
                          <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                            <td className="px-6 py-4 text-slate-900 dark:text-slate-300 font-semibold">{item.installment_number}</td>
                            <td className="px-6 py-4 text-slate-900 dark:text-slate-300">
                              {new Date(item.due_date).toLocaleDateString()}
                            </td>
                            <td className="px-6 py-4 text-slate-900 dark:text-slate-300 font-semibold">
                              ${Number(item.amount_due).toLocaleString()}
                            </td>
                            <td className="px-6 py-4 text-slate-500 dark:text-slate-400">
                              ${Number(item.principal_due || 0).toLocaleString()}
                            </td>
                            <td className="px-6 py-4 text-slate-500 dark:text-slate-400">
                              ${Number(item.interest_due || 0).toLocaleString()}
                            </td>
                            <td className="px-6 py-4 text-slate-500 dark:text-slate-400">
                              ${Number(item.remaining_principal || 0).toLocaleString()}
                            </td>
                            <td className="px-6 py-4">
                              <span className={`px-2 py-0.5 text-xs font-semibold rounded-full ${
                                item.status === "paid"
                                  ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                                  : item.status === "late"
                                  ? "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
                                  : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400"
                              }`}>
                                {item.status.toUpperCase()}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="p-8 text-center text-slate-400 italic">
                    Repayment schedule will be generated once the loan is disbursed.
                  </div>
                )}
              </div>
            </div>

          </div>

          {/* Sidebar content - Payment history & other applications */}
          <div className="space-y-8">
            
            {/* Payment History */}
            <div className="glass-panel rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm">
              <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center gap-3">
                <div className="p-2 rounded-lg bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400">
                  <FaHistory className="h-4 w-4" />
                </div>
                <h3 className="font-semibold text-slate-900 dark:text-white">Payment History</h3>
              </div>
              <div className="p-6">
                {payments.length > 0 ? (
                  <div className="space-y-4">
                    {payments.map((pay: any, idx: number) => (
                      <div key={idx} className="flex justify-between items-start border-b border-slate-100 dark:border-slate-800 pb-3 last:border-0 last:pb-0">
                        <div>
                          <p className="text-sm font-semibold text-slate-950 dark:text-slate-100">${Number(pay.amount_paid).toLocaleString()}</p>
                          <p className="text-xs text-slate-400 mt-0.5">{pay.payment_method} - Ref: {pay.reference_number || "N/A"}</p>
                        </div>
                        <span className="text-xs text-slate-500">{new Date(pay.payment_date || Date.now()).toLocaleDateString()}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-slate-400 italic text-center py-4">No payments recorded yet.</p>
                )}
              </div>
            </div>

            {/* Other Pending Applications */}
            <div className="glass-panel rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm">
              <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center gap-3">
                <div className="p-2 rounded-lg bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400">
                  <FaHourglassHalf className="h-4 w-4 text-yellow-500" />
                </div>
                <h3 className="font-semibold text-slate-900 dark:text-white">Pending Applications</h3>
              </div>
              <div className="p-6">
                {pendingApps.length > 0 ? (
                  <div className="space-y-4">
                    {pendingApps.map((app: any) => (
                      <div key={app.application_id} className="flex justify-between items-center text-sm">
                        <div>
                          <p className="font-medium text-slate-900 dark:text-slate-200">App #{app.application_id}</p>
                          <p className="text-xs text-slate-400 mt-0.5">Requested: ${Number(app.amount_requested).toLocaleString()}</p>
                        </div>
                        <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400 capitalize">
                          {app.status.replace("_", " ")}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-slate-400 italic text-center py-4">No other pending applications.</p>
                )}
              </div>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
