"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  getCurrentStaff,
  logoutStaff,
  getPendingApplications,
  getAllApplications,
  getAdminApplicationDetails,
  disburseLoan,
  recalculateLateFees,
  getAdminAgreements,
  getLoansForPayment,
} from "@/lib/actions/admin";
import {
  FaClipboardList, FaFileContract, FaRegCheckCircle,
  FaCalculator, FaSignOutAlt, FaEye, FaCheck, FaTimes, FaSearch,
  FaSpinner, FaInfoCircle, FaExclamationTriangle,
  FaUserPlus, FaFileSignature, FaClock, FaCashRegister, FaChartBar,
} from "react-icons/fa";
import ReportsTab from "./ReportsTab";

type Tab = "applications" | "disbursements" | "loans" | "system" | "agreements" | "record-payments" | "reports";

export default function AdminDashboardPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<Tab>("applications");
  const [staffName, setStaffName] = useState("");
  const [globalLoading, setGlobalLoading] = useState(true);

  const [pendingApps, setPendingApps] = useState<any[]>([]);
  const [allApps, setAllApps] = useState<any[]>([]);
  const [agreements, setAgreements] = useState<any[]>([]);
  const [loansForPayment, setLoansForPayment] = useState<any[]>([]);

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [sortField, setSortField] = useState<string>("submitted_at");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState("");
  const [actionSuccess, setActionSuccess] = useState("");
  const [sessionExpired, setSessionExpired] = useState(false);

  const [showDisburseModal, setShowDisburseModal] = useState(false);
  const [disburseTarget, setDisburseTarget] = useState<any>(null);
  const [disburseNotes, setDisburseNotes] = useState("");

  useEffect(() => {
    const init = async () => {
      const staffRes = await getCurrentStaff();
      if (!staffRes.success || staffRes.status === 401) {
        router.push("/admin/login?expired=true");
        return;
      }
      setStaffName(staffRes.data?.name || staffRes.data?.employee_name || "Administrator");
      await refreshData();
      setGlobalLoading(false);
    };
    init();
  }, [router]);

  const checkSessionExpired = (response: { success: boolean; status?: number }) => {
    if (response.status === 401) {
      setSessionExpired(true);
      return true;
    }
    return false;
  };

  const redirectSessionExpired = () => {
    setSessionExpired(true);
    setTimeout(() => {
      router.push("/admin/login?expired=true");
    }, 3000);
  };

  const refreshData = async () => {
    const [pendingRes, allRes, agreementsRes, loansForPaymentRes] = await Promise.all([
      getPendingApplications(),
      getAllApplications(),
      getAdminAgreements(),
      getLoansForPayment(),
    ]);
    if (checkSessionExpired(pendingRes) || checkSessionExpired(allRes) || checkSessionExpired(agreementsRes) || checkSessionExpired(loansForPaymentRes)) {
      redirectSessionExpired();
      return;
    }
    if (pendingRes.success) setPendingApps(pendingRes.data as any[]);
    if (allRes.success) setAllApps(allRes.data as any[]);
    if (agreementsRes.success) setAgreements(agreementsRes.data as any[]);
    if (loansForPaymentRes.success) setLoansForPayment(loansForPaymentRes.data as any[]);
  };

  const handleLogout = async () => {
    await logoutStaff();
    router.push("/admin/login");
  };

  const handleViewAppDetails = async (appId: number) => {
    router.push(`/admin/dashboard/applications/${appId}`);
  };

  const resolveAgreementId = async (loan: any): Promise<number | null> => {
    if (loan.agreement_id) return loan.agreement_id;
    if (loan.application_id) {
      const detailRes = await getAdminApplicationDetails(loan.application_id);
      if (detailRes.success) {
        return detailRes.data?.agreement_id ?? null;
      }
    }
    return null;
  };

  const handleDisburseClick = async (loan: any) => {
    const loanId = await resolveAgreementId(loan);
    if (!loanId) {
      setActionError("No agreement ID found for this loan.");
      return;
    }
    setDisburseTarget({ ...loan, agreementId: loanId });
    setDisburseNotes("");
    setShowDisburseModal(true);
  };

  const handleDisburseConfirm = async () => {
    if (!disburseTarget) return;
    setActionLoading(true);
    const res = await disburseLoan(disburseTarget.agreementId, disburseNotes || undefined);
    if (checkSessionExpired(res)) {
      redirectSessionExpired();
      setActionLoading(false);
      return;
    }
    if (res.success) {
      setActionSuccess("Loan disburse successful. Repayment schedule generated.");
      setShowDisburseModal(false);
      setDisburseTarget(null);
      setDisburseNotes("");
      await refreshData();
    } else {
      setActionError(res.message || "Disbursement failed.");
    }
    setActionLoading(false);
  };

  const handleRecalculateFees = async () => {
    setActionLoading(true);
    const res = await recalculateLateFees();
    if (checkSessionExpired(res)) {
      redirectSessionExpired();
      setActionLoading(false);
      return;
    }
    if (res.success) {
      setActionSuccess("Late fees recalculated for all active loans.");
    } else {
      setActionError(res.message || "Late fee recalculation failed.");
    }
    setActionLoading(false);
  };

  const handleViewAgreementDetail = (agreementId: number) => {
    router.push(`/admin/dashboard/agreements/${agreementId}`);
  };

  if (globalLoading) {
    return (
      <div className="flex-1 p-6 flex items-center justify-center bg-slate-50 min-h-screen">
        <div className="text-center">
          <FaSpinner className="animate-spin h-10 w-10 text-blue-600 mx-auto mb-4" />
          <p className="text-slate-500">Loading admin portal...</p>
        </div>
      </div>
    );
  }

  const approvedLoans = allApps.filter((app) => app.status === "approved");
  const disbursedApplicationIds = new Set(
    agreements
      .filter((agr: any) => ["disbursed", "active", "completed"].includes(agr.status))
      .map((agr: any) => agr.application_id)
  );
  const disbursementLoans = approvedLoans.filter(
    (app) => !disbursedApplicationIds.has(app.application_id)
  );
  const activeLoans = allApps.filter(
    (app) => app.status === "disbursed" || disbursedApplicationIds.has(app.application_id)
  );

  const sortedFilteredApps = allApps
    .filter((app) => {
      const matchesSearch = searchTerm
        ? (app.full_name || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
          String(app.application_id).includes(searchTerm)
        : true;
      const matchesStatus = statusFilter ? app.status === statusFilter : true;
      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => {
      let valA = a[sortField];
      let valB = b[sortField];
      if (!valA) return 1;
      if (!valB) return -1;
      if (sortField === "amount_requested") {
        return sortDir === "desc" ? Number(valB) - Number(valA) : Number(valA) - Number(valB);
      }
      return sortDir === "desc"
        ? new Date(valB).getTime() - new Date(valA).getTime()
        : new Date(valA).getTime() - new Date(valB).getTime();
    });

  const toggleSort = (field: string) => {
    if (sortField === field) {
      setSortDir(sortDir === "desc" ? "asc" : "desc");
    } else {
      setSortField(field);
      setSortDir("desc");
    }
  };

  const statusOptions = [...new Set(allApps.map((a) => a.status).filter(Boolean))];

  const statusBadge = (status: string) => {
    const map: Record<string, string> = {
      draft: "bg-slate-100 text-slate-600 border-slate-200",
      pending: "bg-amber-50 text-amber-700 border-amber-200",
      under_review: "bg-blue-50 text-blue-700 border-blue-200",
      approved: "bg-emerald-50 text-emerald-700 border-emerald-200",
      rejected: "bg-red-50 text-red-700 border-red-200",
      disbursed: "bg-emerald-50 text-emerald-700 border-emerald-200",
    };
    const cls = map[status] || map.draft;
    return (
      <span className={`px-2.5 py-1 text-xs font-semibold rounded-full border ${cls}`}>
        {status?.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}
      </span>
    );
  };

  return (
    <div className="flex-1 flex flex-col md:flex-row bg-slate-50 text-slate-900 h-screen">

      {/* Sidebar Navigation */}
      <aside className="w-full md:w-64 bg-white border-r border-slate-200 flex flex-col">
        <div className="p-6 border-b border-slate-200 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 font-bold text-lg">
            {staffName[0]?.toUpperCase() || "A"}
          </div>
          <div>
            <p className="font-semibold text-sm truncate text-slate-900">{staffName}</p>
            <p className="text-xs text-blue-600">Loan Manager</p>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          <button
            onClick={() => setActiveTab("applications")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
              activeTab === "applications"
                ? "bg-blue-600 text-white font-semibold"
                : "text-slate-600 hover:bg-blue-50 hover:text-blue-700"
            }`}
          >
            <FaClipboardList />
            <span>All Applications</span>
            <span className="ml-auto bg-blue-50 text-blue-600 text-xs font-bold px-2 py-0.5 rounded-full">
              {allApps.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab("disbursements")}
            className={`w-full flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
              activeTab === "disbursements"
                ? "bg-blue-600 text-white font-semibold"
                : "text-slate-600 hover:bg-blue-50 hover:text-blue-700"
            }`}
          >
            <FaFileContract />
            <span>Approved / Disburse</span>
            {approvedLoans.length > 0 && (
              <span className="ml-auto bg-emerald-50 text-emerald-600 text-xs font-bold px-2 py-0.5 rounded-full">
                {approvedLoans.length}
              </span>
            )}
          </button>

          <button
            onClick={() => { setActiveTab("loans"); }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
              activeTab === "loans"
                ? "bg-blue-600 text-white font-semibold"
                : "text-slate-600 hover:bg-blue-50 hover:text-blue-700"
            }`}
          >
            <FaRegCheckCircle />
            <span>Active Loans Manager</span>
          </button>

          <button
            onClick={() => { setActiveTab("record-payments"); }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
              activeTab === "record-payments"
                ? "bg-blue-600 text-white font-semibold"
                : "text-slate-600 hover:bg-blue-50 hover:text-blue-700"
            }`}
          >
            <FaCashRegister />
            <span>Record Payments</span>
            {loansForPayment.length > 0 && (
              <span className="ml-auto bg-emerald-50 text-emerald-600 text-xs font-bold px-2 py-0.5 rounded-full">
                {loansForPayment.length}
              </span>
            )}
          </button>

          <button
            onClick={() => { setActiveTab("reports"); }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
              activeTab === "reports"
                ? "bg-blue-600 text-white font-semibold"
                : "text-slate-600 hover:bg-blue-50 hover:text-blue-700"
            }`}
          >
            <FaChartBar />
            <span>Reports & Analytics</span>
          </button>

          <button
            onClick={() => { setActiveTab("agreements"); }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
              activeTab === "agreements"
                ? "bg-blue-600 text-white font-semibold"
                : "text-slate-600 hover:bg-blue-50 hover:text-blue-700"
            }`}
          >
            <FaFileSignature />
            <span>Loan Agreements</span>
            {agreements.length > 0 && (
              <span className="ml-auto bg-blue-50 text-blue-600 text-xs font-bold px-2 py-0.5 rounded-full">
                {agreements.length}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab("system")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
              activeTab === "system"
                ? "bg-blue-600 text-white font-semibold"
                : "text-slate-600 hover:bg-blue-50 hover:text-blue-700"
            }`}
          >
            <FaCalculator />
            <span>Global Controls</span>
          </button>

          <div className="pt-2 mt-2 border-t border-slate-200">
            <Link
              href="/admin/dashboard/register"
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all text-slate-600 hover:bg-blue-50 hover:text-blue-700"
            >
              <FaUserPlus />
              <span>Register Staff</span>
            </Link>
          </div>
        </nav>

        <div className="p-4 border-t border-slate-200">
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold border border-slate-200 hover:bg-red-50 hover:border-red-200 hover:text-red-600 transition-all cursor-pointer text-slate-600"
          >
            <FaSignOutAlt />
            <span>Exit Portal</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 md:p-8 space-y-6 overflow-y-auto">

        {/* Global Feedback Banners */}
        {sessionExpired && (
          <div className="p-6 rounded-2xl border border-red-300 bg-red-100 text-red-800 text-sm flex items-center justify-between shadow-lg" role="alert">
            <div className="flex items-center gap-3">
              <FaExclamationTriangle className="text-red-600 h-5 w-5 flex-shrink-0" />
              <div>
                <p className="font-bold">Your session has expired. Please sign in again.</p>
                <p className="text-xs mt-1 text-red-600">Redirecting to login page...</p>
              </div>
            </div>
            <button
              onClick={() => router.push("/admin/login")}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-red-600 text-white hover:bg-red-700 transition-colors flex-shrink-0"
            >
              Sign In Now
            </button>
          </div>
        )}

        {actionSuccess && (
          <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-700 text-sm flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FaRegCheckCircle className="text-emerald-500" />
              <span>{actionSuccess}</span>
            </div>
            <button onClick={() => setActionSuccess("")} className="text-xs underline hover:text-emerald-900">Dismiss</button>
          </div>
        )}

        {actionError && (
          <div className="p-4 rounded-xl border border-red-200 bg-red-50 text-red-700 text-sm flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FaExclamationTriangle className="text-red-500" />
              <span>{actionError}</span>
            </div>
            <button onClick={() => setActionError("")} className="text-xs underline hover:text-red-900">Dismiss</button>
          </div>
        )}

        {/* Tab 1: All Applications */}
        {activeTab === "applications" && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-slate-900 tracking-tight">All Applications</h2>
              <p className="text-sm text-slate-500">Search, filter, and inspect all loan applications</p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FaSearch className="text-slate-400 h-4 w-4" />
                </div>
                <input
                  type="text"
                  placeholder="Search by applicant name or ID..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="block w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                />
              </div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-4 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              >
                <option value="">All Statuses</option>
                {statusOptions.map((s) => (
                  <option key={s} value={s}>
                    {s.replace(/_/g, " ").replace(/\b\w/g, (c: string) => c.toUpperCase())}
                  </option>
                ))}
              </select>
            </div>

            <div className="bg-white border border-slate-200 shadow-sm rounded-2xl overflow-hidden">
              {sortedFilteredApps.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="text-xs text-slate-500 bg-slate-50 uppercase">
                      <tr>
                        <th className="px-6 py-4 font-semibold cursor-pointer select-none" onClick={() => toggleSort("application_id")}>
                          ID {sortField === "application_id" && (sortDir === "desc" ? "↓" : "↑")}
                        </th>
                        <th className="px-6 py-4 font-semibold cursor-pointer select-none" onClick={() => toggleSort("full_name")}>
                          Applicant {sortField === "full_name" && (sortDir === "desc" ? "↓" : "↑")}
                        </th>
                        <th className="px-6 py-4 font-semibold cursor-pointer select-none" onClick={() => toggleSort("submitted_at")}>
                          Date Submitted {sortField === "submitted_at" && (sortDir === "desc" ? "↓" : "↑")}
                        </th>
                        <th className="px-6 py-4 font-semibold cursor-pointer select-none" onClick={() => toggleSort("amount_requested")}>
                          Amount {sortField === "amount_requested" && (sortDir === "desc" ? "↓" : "↑")}
                        </th>
                        <th className="px-6 py-4 font-semibold">Status</th>
                        <th className="px-6 py-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {sortedFilteredApps.map((app) => (
                        <tr key={app.application_id} className="hover:bg-slate-50 transition-colors">
                          <td className="px-6 py-4 whitespace-nowrap text-slate-500 font-mono text-xs">#{app.application_id}</td>
                          <td className="px-6 py-4 whitespace-nowrap font-medium text-slate-900">{app.full_name || "Unknown"}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-slate-600">
                            {app.submitted_at ? new Date(app.submitted_at).toLocaleDateString() : new Date(app.created_at).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap font-semibold text-slate-700">
                            ${Number(app.amount_requested || 0).toLocaleString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">{statusBadge(app.status)}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-right">
                            <button
                              onClick={() => handleViewAppDetails(app.application_id)}
                              className="inline-flex items-center gap-1 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                            >
                              <FaEye /> Inspect
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="p-12 text-center text-slate-400 italic">
                  {searchTerm || statusFilter
                    ? "No applications match your search criteria."
                    : "No applications in the system yet."}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 2: Approved & Disbursements */}
        {activeTab === "disbursements" && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Approved Loans &amp; Disbursement</h2>
              <p className="text-sm text-slate-500">Disburse funds for loans that have been approved and signed by the client</p>
            </div>

            <div className="bg-white border border-slate-200 shadow-sm rounded-2xl overflow-hidden">
              {disbursementLoans.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="text-xs text-slate-500 bg-slate-50 uppercase">
                      <tr>
                        <th className="px-6 py-4 font-semibold">Agreement ID</th>
                        <th className="px-6 py-4 font-semibold">Client</th>
                        <th className="px-6 py-4 font-semibold">Approved Amt</th>
                        <th className="px-6 py-4 font-semibold">Signature Status</th>
                        <th className="px-6 py-4 font-semibold">Disbursed Date</th>
                        <th className="px-6 py-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {disbursementLoans.map((loan) => (
                        <tr key={loan.application_id} className="hover:bg-slate-50 transition-colors">
                          <td className="px-6 py-4 whitespace-nowrap text-slate-700 font-semibold">#{loan.application_id}</td>
                          <td className="px-6 py-4 whitespace-nowrap font-medium text-slate-900">{loan.full_name}</td>
                          <td className="px-6 py-4 whitespace-nowrap font-bold text-slate-700">
                            ${Number(loan.amount_requested).toLocaleString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="inline-flex items-center gap-1.5 text-xs text-emerald-600">
                              <FaCheck className="text-[10px]" /> Signed
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-slate-600">Pending</td>
                          <td className="px-6 py-4 whitespace-nowrap text-right">
                            <button
                              onClick={() => handleDisburseClick(loan)}
                              disabled={actionLoading}
                              className="inline-flex items-center gap-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs px-3.5 py-2 rounded-lg font-bold transition-all cursor-pointer disabled:opacity-50"
                            >
                              Disburse Cash
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="p-12 text-center text-slate-400 italic">No approved loans ready for disbursement.</div>
              )}
            </div>
          </div>
        )}

        {/* Tab 3: Active Loans Manager */}
        {activeTab === "loans" && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Active Loans Manager</h2>
              <p className="text-sm text-slate-500">Click a loan to view full details, record payments, and manage the loan lifecycle</p>
            </div>

            <div className="bg-white border border-slate-200 shadow-sm rounded-2xl overflow-hidden">
              <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center gap-2">
                <FaSearch className="text-slate-400" />
                <input
                  type="text"
                  placeholder="Search by client..."
                  className="w-full bg-transparent border-0 text-xs placeholder-slate-400 focus:ring-0 focus:outline-none text-slate-700"
                />
              </div>
              <div className="divide-y divide-slate-200 max-h-[70vh] overflow-y-auto">
                {activeLoans.map((loan) => (
                  <button
                    key={loan.application_id}
                    onClick={() => {
                      const id = loan.agreement_id || loan.application_id;
                      router.push(`/admin/dashboard/loans/${id}`);
                    }}
                    className="w-full text-left p-4 hover:bg-slate-50 transition-colors flex flex-col gap-1.5"
                  >
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-sm text-slate-900">#{loan.application_id} {loan.full_name}</span>
                      <span className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase tracking-wider ${
                        loan.status === "disbursed" ? "bg-emerald-50 text-emerald-700" : "bg-blue-50 text-blue-700"
                      }`}>
                        {loan.status}
                      </span>
                    </div>
                    <div className="flex justify-between text-xs text-slate-500">
                      <span>Amt: ${Number(loan.amount_requested).toLocaleString()}</span>
                      <span>Term: {loan.duration_requested} mos</span>
                    </div>
                  </button>
                ))}
                {activeLoans.length === 0 && (
                  <div className="p-12 text-center text-slate-400 italic text-sm">No active loans found.</div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: Record Payments */}
        {activeTab === "record-payments" && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Record Payments</h2>
              <p className="text-sm text-slate-500">Select a loan to record a payment. Only disbursed and active loans with outstanding balances are shown.</p>
            </div>

            <div className="bg-white border border-slate-200 shadow-sm rounded-2xl overflow-hidden">
              {loansForPayment.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="text-xs text-slate-500 bg-slate-50 uppercase">
                      <tr>
                        <th className="px-6 py-4 font-semibold">Loan ID</th>
                        <th className="px-6 py-4 font-semibold">Borrower</th>
                        <th className="px-6 py-4 font-semibold">Loan Amount</th>
                        <th className="px-6 py-4 font-semibold">Outstanding Balance</th>
                        <th className="px-6 py-4 font-semibold">Next Due Date</th>
                        <th className="px-6 py-4 font-semibold">Next Installment</th>
                        <th className="px-6 py-4 font-semibold">Remaining</th>
                        <th className="px-6 py-4 font-semibold">Status</th>
                        <th className="px-6 py-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {loansForPayment.map((loan: any) => (
                        <tr key={loan.agreement_id} className="hover:bg-slate-50 transition-colors">
                          <td className="px-6 py-4 whitespace-nowrap text-slate-700 font-semibold font-mono text-xs">#{loan.agreement_id}</td>
                          <td className="px-6 py-4 whitespace-nowrap font-medium text-slate-900">{loan.client_name}</td>
                          <td className="px-6 py-4 whitespace-nowrap font-semibold text-slate-700">${Number(loan.approved_amount).toLocaleString()}</td>
                          <td className="px-6 py-4 whitespace-nowrap font-bold text-slate-900">${Number(loan.outstanding_balance).toLocaleString()}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-slate-600">
                            {loan.next_due_date ? new Date(loan.next_due_date).toLocaleDateString() : <span className="text-slate-400 italic">N/A</span>}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap font-semibold text-slate-700">
                            ${Number(loan.next_installment_amount).toLocaleString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-slate-600">{loan.remaining_installments}</td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                              loan.status === "disbursed" ? "bg-emerald-50 text-emerald-700" : "bg-blue-50 text-blue-700"
                            }`}>
                              {loan.status ? loan.status.charAt(0).toUpperCase() + loan.status.slice(1) : "N/A"}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right">
                            <button
                              onClick={() => router.push(`/admin/dashboard/record-payments/${loan.agreement_id}`)}
                              className="inline-flex items-center gap-1 bg-blue-600 hover:bg-blue-700 text-white text-xs px-3.5 py-2 rounded-lg font-bold transition-all cursor-pointer"
                            >
                              <FaCashRegister /> Record Payment
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="p-12 text-center text-slate-400 italic">No loans eligible for payment recording at this time.</div>
              )}
            </div>
          </div>
        )}

        {/* Tab 5: Reports & Analytics */}
        {activeTab === "reports" && <ReportsTab />}

        {/* Tab 6: Agreements */}
        {activeTab === "agreements" && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Loan Agreements</h2>
              <p className="text-sm text-slate-500">All loan agreement records and signature status</p>
            </div>

            <div className="bg-white border border-slate-200 shadow-sm rounded-2xl overflow-hidden">
              {agreements.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="text-xs text-slate-500 bg-slate-50 uppercase">
                      <tr>
                        <th className="px-6 py-4 font-semibold">Agreement ID</th>
                        <th className="px-6 py-4 font-semibold">Client</th>
                        <th className="px-6 py-4 font-semibold">Amount</th>
                        <th className="px-6 py-4 font-semibold">Status</th>
                        <th className="px-6 py-4 font-semibold">Signing Status</th>
                        <th className="px-6 py-4 font-semibold">Created</th>
                        <th className="px-6 py-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {agreements.map((agr: any) => (
                        <tr key={agr.agreement_id} className="hover:bg-slate-50 transition-colors">
                          <td className="px-6 py-4 whitespace-nowrap text-slate-700 font-semibold">#{agr.agreement_id}</td>
                          <td className="px-6 py-4 whitespace-nowrap font-medium text-slate-900">{agr.client_name || "Unknown"}</td>
                          <td className="px-6 py-4 whitespace-nowrap font-bold text-slate-700">
                            ${Number(agr.approved_amount).toLocaleString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                              agr.status === "active" || agr.status === "disbursed" ? "bg-emerald-50 text-emerald-700" :
                              agr.status === "approved" ? "bg-blue-50 text-blue-700" :
                              agr.status === "completed" ? "bg-slate-100 text-slate-600" :
                              agr.status === "defaulted" ? "bg-red-50 text-red-700" :
                              "bg-slate-100 text-slate-600"
                            }`}>
                              {agr.status ? agr.status.charAt(0).toUpperCase() + agr.status.slice(1) : "N/A"}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            {agr.is_signed ? (
                              <span className="inline-flex items-center gap-1 text-xs text-emerald-600">
                                <FaCheck className="text-[10px]" /> Signed
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-xs text-amber-600">
                                <FaClock className="text-[10px]" /> Pending
                              </span>
                            )}
                            {agr.signature?.signed_name && (
                              <p className="text-[10px] text-slate-400 mt-0.5">by {agr.signature.signed_name}</p>
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-slate-600 text-xs">
                            {agr.created_at ? new Date(agr.created_at).toLocaleDateString() : "N/A"}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right">
                            <button
                              onClick={() => handleViewAgreementDetail(agr.agreement_id)}
                              className="inline-flex items-center gap-1 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                            >
                              <FaEye /> View
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="p-12 text-center text-slate-400 italic">No loan agreements found.</div>
              )}
            </div>
          </div>
        )}

        {/* Tab 6: Global Controls */}
        {activeTab === "system" && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Global Controls &amp; Actions</h2>
              <p className="text-sm text-slate-500">Trigger system recalculations, update late penalty logs, and access audit details</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-6 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-lg bg-blue-50 text-blue-600 border border-blue-200">
                    <FaCalculator className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">Recalculate Late Fees</h3>
                    <p className="text-xs text-slate-500 mt-0.5">Manually recalculate late penalties for all active loans in the database</p>
                  </div>
                </div>
                <div className="pt-2">
                  <button
                    onClick={handleRecalculateFees}
                    disabled={actionLoading}
                    className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs px-4 py-2.5 rounded-xl font-bold transition-all cursor-pointer"
                  >
                    {actionLoading ? <FaSpinner className="animate-spin" /> : "Run Late Fee Recalculator"}
                  </button>
                </div>
              </div>

              <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-6 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-lg bg-slate-50 text-slate-500 border border-slate-200">
                    <FaInfoCircle className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">Staff Audit &amp; Permissions</h3>
                    <p className="text-xs text-slate-500 mt-0.5">View your current administrative privileges and hired date logs</p>
                  </div>
                </div>
                <div className="text-xs text-slate-500 space-y-2 border-t border-slate-200 pt-3">
                  <div className="flex justify-between">
                    <span>Role Position:</span>
                    <span className="font-semibold text-slate-700">Staff Underwriter / Disburser</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Approve Permissions:</span>
                    <span className="font-semibold text-emerald-600">Granted</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Disburse Permissions:</span>
                    <span className="font-semibold text-emerald-600">Granted</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Disbursement Notes Modal */}
        {showDisburseModal && disburseTarget && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden">
              <div className="px-6 py-4 bg-white border-b border-slate-200 flex justify-between items-center">
                <h3 className="font-bold text-slate-900">Disburse Loan</h3>
                <button onClick={() => setShowDisburseModal(false)} className="text-slate-400 hover:text-slate-600"><FaTimes /></button>
              </div>
              <div className="p-6 space-y-4">
                <div className="text-sm text-slate-600">
                  Disburse <strong>${Number(disburseTarget.amount_requested).toLocaleString()}</strong> to <strong>{disburseTarget.full_name}</strong>?
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Disbursement Notes</label>
                  <textarea
                    value={disburseNotes}
                    onChange={(e) => setDisburseNotes(e.target.value)}
                    rows={3}
                    placeholder="Optional notes about this disbursement..."
                    className="block w-full px-4 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  />
                </div>
                <div className="pt-2 flex justify-end gap-3">
                  <button
                    onClick={() => setShowDisburseModal(false)}
                    className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-white border border-slate-200 hover:bg-slate-50 text-slate-700"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleDisburseConfirm}
                    disabled={actionLoading}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white disabled:opacity-50"
                  >
                    {actionLoading ? <FaSpinner className="animate-spin" /> : "Confirm Disbursement"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

      </main>

    </div>
  );
}
