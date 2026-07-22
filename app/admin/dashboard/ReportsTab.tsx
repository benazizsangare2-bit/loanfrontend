"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  LineChart, Line,
} from "recharts";
import {
  getStatisticsSummary, getStatusDistribution, getMonthlyApplications,
  getMonthlyDisbursements, getMonthlyRepayments, getTopBorrowers,
  getPortfolioSummary, getAuditLogs, getPaymentsReport, getLoansReport,
  getRejectionAnalysis,
} from "@/lib/actions/admin";
import {
  FaChartPie, FaChartLine, FaChartBar, FaDownload, FaFileExport,
  FaSpinner, FaExclamationTriangle, FaRegCheckCircle, FaUsers,
  FaMoneyBillWave, FaHandHoldingUsd, FaPercentage, FaTimes,
} from "react-icons/fa";

type ReportTab = "dashboard" | "payments" | "loans" | "audit" | "rejection";

export default function ReportsTab() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [sessionExpired, setSessionExpired] = useState(false);

  const checkSessionExpired = (res: any) => {
    if (res.status === 401) {
      setSessionExpired(true);
      setTimeout(() => router.push("/admin/login?expired=true"), 3000);
      return true;
    }
    return false;
  };

  const [summary, setSummary] = useState<any>(null);
  const [statusDist, setStatusDist] = useState<any[]>([]);
  const [monthlyApps, setMonthlyApps] = useState<any[]>([]);
  const [monthlyDisb, setMonthlyDisb] = useState<any[]>([]);
  const [monthlyRepay, setMonthlyRepay] = useState<any[]>([]);
  const [topBorrowers, setTopBorrowers] = useState<any[]>([]);
  const [portfolio, setPortfolio] = useState<any>(null);
  const [activeReportTab, setActiveReportTab] = useState<ReportTab>("dashboard");

  const [paymentsReport, setPaymentsReport] = useState<any>(null);
  const [loansReport, setLoansReport] = useState<any>(null);
  const [auditLogs, setAuditLogs] = useState<any>(null);
  const [rejectionAnalysis, setRejectionAnalysis] = useState<any>(null);

  const [reportSearchStatus, setReportSearchStatus] = useState("");
  const [reportStartDate, setReportStartDate] = useState("");
  const [reportEndDate, setReportEndDate] = useState("");

  const loadData = async () => {
    setLoading(true);
    const responses = await Promise.all([
      getStatisticsSummary(),
      getStatusDistribution(),
      getMonthlyApplications(),
      getMonthlyDisbursements(),
      getMonthlyRepayments(),
      getTopBorrowers(),
      getPortfolioSummary(),
    ]);

    for (const res of responses) {
      if (checkSessionExpired(res)) return;
    }

    const [summaryRes, statusRes, appsRes, disbRes, repayRes,
      topRes, portfolioRes] = responses;

    if (summaryRes.success) setSummary(summaryRes.data);
    if (statusRes.success) setStatusDist(statusRes.data as any[]);
    if (appsRes.success) setMonthlyApps(appsRes.data as any[]);
    if (disbRes.success) setMonthlyDisb(disbRes.data as any[]);
    if (repayRes.success) setMonthlyRepay(repayRes.data as any[]);
    if (topRes.success) setTopBorrowers(topRes.data as any[]);
    if (portfolioRes.success) setPortfolio(portfolioRes.data);

    setLoading(false);
  };

  const loadReport = async (tab: ReportTab) => {
    setActiveReportTab(tab);
    const params: any = {};
    if (reportSearchStatus) params.status = reportSearchStatus;
    if (reportStartDate) params.start_date = reportStartDate;
    if (reportEndDate) params.end_date = reportEndDate;

    if (tab === "payments") {
      const res = await getPaymentsReport(params);
      if (checkSessionExpired(res)) return;
      if (res.success) setPaymentsReport(res.data);
    } else if (tab === "loans") {
      const res = await getLoansReport(params);
      if (checkSessionExpired(res)) return;
      if (res.success) setLoansReport(res.data);
    } else if (tab === "audit") {
      const res = await getAuditLogs(params);
      if (checkSessionExpired(res)) return;
      if (res.success) setAuditLogs(res.data);
    } else if (tab === "rejection") {
      const res = await getRejectionAnalysis();
      if (checkSessionExpired(res)) return;
      if (res.success) setRejectionAnalysis(res.data);
    }
  };

  const downloadCSV = (rows: any[], filename: string) => {
    if (!rows || rows.length === 0) return;
    const headers = Object.keys(rows[0]);
    const csvContent = [
      headers.join(","),
      ...rows.map((row) => headers.map((h) => `"${row[h] ?? ""}"`).join(",")),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${filename}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const formatMonth = (year: number, month: number) => {
    const d = new Date(year, month - 1);
    return d.toLocaleString("default", { month: "short", year: "2-digit" });
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <FaSpinner className="animate-spin h-8 w-8 text-blue-600" />
      </div>
    );
  }

  if (sessionExpired) {
    return (
      <div className="p-6 rounded-2xl border border-red-300 bg-red-100 text-red-800 text-sm flex items-center justify-between shadow-lg">
        <div className="flex items-center gap-3">
          <FaExclamationTriangle className="text-red-600 h-5 w-5 flex-shrink-0" />
          <div>
            <p className="font-bold">Your session has expired.</p>
            <p className="text-xs mt-1 text-red-600">Redirecting to login page...</p>
          </div>
        </div>
      </div>
    );
  }

  const formatCurrency = (val: number) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(val);

  const summaryCards = summary ? [
    { label: "Total Applications", value: summary.total_applications ?? 0, icon: FaFileExport, color: "bg-blue-50 text-blue-600 border-blue-200" },
    { label: "Active Loans", value: summary.total_active ?? 0, icon: FaChartPie, color: "bg-emerald-50 text-emerald-600 border-emerald-200" },
    { label: "Completed", value: summary.total_completed ?? 0, icon: FaRegCheckCircle, color: "bg-purple-50 text-purple-600 border-purple-200" },
    { label: "Defaulted", value: summary.total_defaulted ?? 0, icon: FaExclamationTriangle, color: "bg-red-50 text-red-600 border-red-200" },
    { label: "Rejected", value: summary.total_rejected ?? 0, icon: FaTimes, color: "bg-rose-50 text-rose-600 border-rose-200" },
    { label: "Disbursed", value: formatCurrency(summary.total_amount_disbursed ?? 0), icon: FaMoneyBillWave, color: "bg-cyan-50 text-cyan-600 border-cyan-200" },
    { label: "Repaid", value: formatCurrency(summary.total_amount_repaid ?? 0), icon: FaHandHoldingUsd, color: "bg-green-50 text-green-600 border-green-200" },
    { label: "Outstanding", value: formatCurrency(summary.total_amount_outstanding ?? 0), icon: FaChartLine, color: "bg-amber-50 text-amber-600 border-amber-200" },
    { label: "Interest Earned", value: formatCurrency(summary.total_interest_earned ?? 0), icon: FaPercentage, color: "bg-indigo-50 text-indigo-600 border-indigo-200" },
  ] : [];

  const portfolioCards = portfolio ? [
    { label: "Recovery Rate", value: `${portfolio.recovery_rate_percentage ?? 0}%`, icon: FaPercentage, color: "bg-emerald-50 text-emerald-600 border-emerald-200" },
    { label: "Portfolio at Risk", value: formatCurrency(portfolio.portfolio_at_risk ?? 0), icon: FaExclamationTriangle, color: "bg-red-50 text-red-600 border-red-200" },
    { label: "Late Fees Collected", value: formatCurrency(portfolio.total_late_fees_collected ?? 0), icon: FaMoneyBillWave, color: "bg-amber-50 text-amber-600 border-amber-200" },
    { label: "Active Loans Count", value: portfolio.active_loans_count ?? 0, icon: FaUsers, color: "bg-blue-50 text-blue-600 border-blue-200" },
  ] : [];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Reports & Analytics</h2>
        <p className="text-sm text-slate-500">Dashboard overview, charts, and exportable reports</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {summaryCards.map((card) => (
          <div key={card.label} className={`rounded-2xl border p-4 ${card.color}`}>
            <div className="flex items-center gap-2 mb-2">
              <card.icon className="h-4 w-4" />
              <span className="text-xs font-semibold uppercase tracking-wider opacity-75">{card.label}</span>
            </div>
            <p className="text-xl font-bold">{card.value}</p>
          </div>
        ))}
      </div>

      {/* Portfolio Cards */}
      {portfolioCards.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {portfolioCards.map((card) => (
            <div key={card.label} className={`rounded-2xl border p-4 ${card.color}`}>
              <div className="flex items-center gap-2 mb-2">
                <card.icon className="h-4 w-4" />
                <span className="text-xs font-semibold uppercase tracking-wider opacity-75">{card.label}</span>
              </div>
              <p className="text-xl font-bold">{card.value}</p>
            </div>
          ))}
        </div>
      )}

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Status Distribution Pie Chart */}
        <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-6">
          <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
            <FaChartPie className="text-blue-500" /> Loan Status Distribution
          </h3>
          {statusDist.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie data={statusDist} dataKey="count" nameKey="status" cx="50%" cy="50%" outerRadius={100} label={({ payload }: any) => `${payload.status} (${payload.count})`}>
                  {statusDist.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color || "#6c757d"} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-slate-400 italic text-sm text-center py-10">No data available</p>
          )}
        </div>

        {/* Monthly Trends - Applications, Disbursements, Repayments */}
        <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-6">
          <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
            <FaChartLine className="text-blue-500" /> Monthly Trends (12 Months)
          </h3>
          {monthlyApps.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={monthlyApps.map((m) => ({
                month: formatMonth(m.year, m.month),
                applications: m.count,
              }))}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Line type="monotone" dataKey="applications" stroke="#3b82f6" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-slate-400 italic text-sm text-center py-10">No data available</p>
          )}
        </div>

        {/* Monthly Disbursements */}
        <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-6">
          <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
            <FaChartBar className="text-blue-500" /> Monthly Disbursements
          </h3>
          {monthlyDisb.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={monthlyDisb.map((m) => ({
                month: formatMonth(m.year, m.month),
                amount: m.amount,
              }))}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(value: any) => formatCurrency(Number(value) || 0)} />
                <Bar dataKey="amount" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-slate-400 italic text-sm text-center py-10">No data available</p>
          )}
        </div>

        {/* Monthly Repayments */}
        <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-6">
          <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
            <FaChartBar className="text-blue-500" /> Monthly Repayments
          </h3>
          {monthlyRepay.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={monthlyRepay.map((m) => ({
                month: formatMonth(m.year, m.month),
                amount: m.amount,
              }))}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(value: any) => formatCurrency(Number(value) || 0)} />
                <Bar dataKey="amount" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-slate-400 italic text-sm text-center py-10">No data available</p>
          )}
        </div>
      </div>

      {/* Top Borrowers */}
      <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-bold text-slate-900 flex items-center gap-2">
            <FaUsers className="text-blue-500" /> Top Borrowers
          </h3>
          {topBorrowers.length > 0 && (
            <button
              onClick={() => downloadCSV(topBorrowers, "top-borrowers")}
              className="inline-flex items-center gap-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs px-3 py-1.5 rounded-lg transition-colors"
            >
              <FaDownload /> CSV
            </button>
          )}
        </div>
        {topBorrowers.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-slate-500 bg-slate-50 uppercase">
                <tr>
                  <th className="px-4 py-3 font-semibold">Name</th>
                  <th className="px-4 py-3 font-semibold">Email</th>
                  <th className="px-4 py-3 font-semibold">Loans</th>
                  <th className="px-4 py-3 font-semibold">Borrowed</th>
                  <th className="px-4 py-3 font-semibold">Repaid</th>
                  <th className="px-4 py-3 font-semibold">Outstanding</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                {topBorrowers.map((b: any) => (
                  <tr key={b.user_id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium text-slate-900">{b.name}</td>
                    <td className="px-4 py-3 text-slate-600">{b.email}</td>
                    <td className="px-4 py-3 text-slate-700">{b.total_loans}</td>
                    <td className="px-4 py-3 font-semibold text-slate-700">{formatCurrency(b.total_borrowed)}</td>
                    <td className="px-4 py-3 font-semibold text-emerald-600">{formatCurrency(b.total_repaid)}</td>
                    <td className="px-4 py-3 font-semibold text-amber-600">{formatCurrency(b.outstanding)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-slate-400 italic text-sm text-center py-6">No borrower data available</p>
        )}
      </div>

      {/* Report Generation Section */}
      <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-6">
        <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
          <FaFileExport className="text-blue-500" /> Report Generator
        </h3>

        <div className="flex flex-wrap gap-3 mb-4">
          <select
            value={reportSearchStatus}
            onChange={(e) => setReportSearchStatus(e.target.value)}
            className="px-3 py-2 rounded-xl bg-white border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Statuses</option>
            <option value="approved">Approved</option>
            <option value="disbursed">Disbursed</option>
            <option value="active">Active</option>
            <option value="completed">Completed</option>
            <option value="defaulted">Defaulted</option>
          </select>
          <input
            type="date"
            value={reportStartDate}
            onChange={(e) => setReportStartDate(e.target.value)}
            className="px-3 py-2 rounded-xl bg-white border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Start Date"
          />
          <input
            type="date"
            value={reportEndDate}
            onChange={(e) => setReportEndDate(e.target.value)}
            className="px-3 py-2 rounded-xl bg-white border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="End Date"
          />
        </div>

        <div className="flex gap-3 mb-6">
          <button
            onClick={() => loadReport("payments")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeReportTab === "payments"
                ? "bg-blue-600 text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            Payments Report
          </button>
          <button
            onClick={() => loadReport("loans")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeReportTab === "loans"
                ? "bg-blue-600 text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            Loans Report
          </button>
          <button
            onClick={() => loadReport("audit")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeReportTab === "audit"
                ? "bg-blue-600 text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            Audit Logs
          </button>
          <button
            onClick={() => loadReport("rejection")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeReportTab === "rejection"
                ? "bg-red-600 text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            Rejection Analysis
          </button>
        </div>

        {/* Payments Report */}
        {activeReportTab === "payments" && paymentsReport && (
          <div>
            <div className="flex justify-between items-center mb-3">
              <p className="text-sm text-slate-500">Total Payments: {paymentsReport.total ?? 0}</p>
              {paymentsReport.payments?.length > 0 && (
                <button
                  onClick={() => downloadCSV(paymentsReport.payments, "payments-report")}
                  className="inline-flex items-center gap-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs px-3 py-1.5 rounded-lg transition-colors"
                >
                  <FaDownload /> CSV
                </button>
              )}
            </div>
            {paymentsReport.payments?.length > 0 ? (
              <div className="overflow-x-auto max-h-80 overflow-y-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs text-slate-500 bg-slate-50 uppercase sticky top-0">
                    <tr>
                      <th className="px-4 py-3 font-semibold">ID</th>
                      <th className="px-4 py-3 font-semibold">Client</th>
                      <th className="px-4 py-3 font-semibold">Amount</th>
                      <th className="px-4 py-3 font-semibold">Principal</th>
                      <th className="px-4 py-3 font-semibold">Interest</th>
                      <th className="px-4 py-3 font-semibold">Penalty</th>
                      <th className="px-4 py-3 font-semibold">Method</th>
                      <th className="px-4 py-3 font-semibold">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {paymentsReport.payments.map((p: any) => (
                      <tr key={p.payment_id} className="hover:bg-slate-50">
                        <td className="px-4 py-3 text-slate-500 font-mono text-xs">#{p.payment_id}</td>
                        <td className="px-4 py-3 font-medium text-slate-900">{p.client_name}</td>
                        <td className="px-4 py-3 font-semibold text-slate-700">{formatCurrency(p.amount_paid)}</td>
                        <td className="px-4 py-3 text-slate-600">{formatCurrency(p.principal_paid)}</td>
                        <td className="px-4 py-3 text-slate-600">{formatCurrency(p.interest_paid)}</td>
                        <td className="px-4 py-3 text-slate-600">{formatCurrency(p.penalty_paid)}</td>
                        <td className="px-4 py-3 text-slate-600 capitalize">{p.payment_method}</td>
                        <td className="px-4 py-3 text-slate-600 text-xs">{p.payment_date ? new Date(p.payment_date).toLocaleDateString() : "N/A"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-slate-400 italic text-sm text-center py-6">No payments found. Adjust filters and try again.</p>
            )}
          </div>
        )}

        {/* Loans Report */}
        {activeReportTab === "loans" && loansReport && (
          <div>
            <div className="flex justify-between items-center mb-3">
              <p className="text-sm text-slate-500">Total Loans: {loansReport.total ?? 0}</p>
              {loansReport.loans?.length > 0 && (
                <button
                  onClick={() => downloadCSV(loansReport.loans, "loans-report")}
                  className="inline-flex items-center gap-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs px-3 py-1.5 rounded-lg transition-colors"
                >
                  <FaDownload /> CSV
                </button>
              )}
            </div>
            {loansReport.loans?.length > 0 ? (
              <div className="overflow-x-auto max-h-80 overflow-y-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs text-slate-500 bg-slate-50 uppercase sticky top-0">
                    <tr>
                      <th className="px-4 py-3 font-semibold">ID</th>
                      <th className="px-4 py-3 font-semibold">Client</th>
                      <th className="px-4 py-3 font-semibold">Amount</th>
                      <th className="px-4 py-3 font-semibold">Total Repayment</th>
                      <th className="px-4 py-3 font-semibold">Paid</th>
                      <th className="px-4 py-3 font-semibold">Outstanding</th>
                      <th className="px-4 py-3 font-semibold">Status</th>
                      <th className="px-4 py-3 font-semibold">Disbursed</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {loansReport.loans.map((l: any) => (
                      <tr key={l.agreement_id} className="hover:bg-slate-50">
                        <td className="px-4 py-3 text-slate-500 font-mono text-xs">#{l.agreement_id}</td>
                        <td className="px-4 py-3 font-medium text-slate-900">{l.client_name}</td>
                        <td className="px-4 py-3 font-semibold text-slate-700">{formatCurrency(l.approved_amount)}</td>
                        <td className="px-4 py-3 text-slate-600">{formatCurrency(l.total_repayment)}</td>
                        <td className="px-4 py-3 font-semibold text-emerald-600">{formatCurrency(l.total_paid)}</td>
                        <td className="px-4 py-3 font-semibold text-amber-600">{formatCurrency(l.outstanding)}</td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                            l.status === "active" || l.status === "disbursed" ? "bg-emerald-50 text-emerald-700" :
                            l.status === "completed" ? "bg-slate-100 text-slate-600" :
                            l.status === "defaulted" ? "bg-red-50 text-red-700" :
                            "bg-blue-50 text-blue-700"
                          }`}>
                            {l.status?.charAt(0).toUpperCase() + l.status?.slice(1)}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-slate-600 text-xs">
                          {l.disbursement_date ? new Date(l.disbursement_date).toLocaleDateString() : "N/A"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-slate-400 italic text-sm text-center py-6">No loans found. Adjust filters and try again.</p>
            )}
          </div>
        )}

        {/* Rejection Analysis */}
        {activeReportTab === "rejection" && rejectionAnalysis && (
          <div>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="rounded-2xl border border-red-200 bg-red-50 p-4">
                <span className="text-xs font-semibold uppercase tracking-wider text-red-600">Total Rejected</span>
                <p className="text-2xl font-bold text-red-700 mt-1">{rejectionAnalysis.total_rejected ?? 0}</p>
              </div>
              <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
                <span className="text-xs font-semibold uppercase tracking-wider text-amber-600">Total Amount Requested</span>
                <p className="text-2xl font-bold text-amber-700 mt-1">{formatCurrency(rejectionAnalysis.total_rejected_amount ?? 0)}</p>
              </div>
            </div>

            {rejectionAnalysis.reasons_distribution?.length > 0 && (
              <div className="mb-6">
                <h4 className="text-sm font-bold text-slate-700 mb-3">Rejection Reasons Breakdown</h4>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="text-xs text-slate-500 bg-slate-50 uppercase">
                      <tr>
                        <th className="px-4 py-3 font-semibold">Reason</th>
                        <th className="px-4 py-3 font-semibold">Count</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {rejectionAnalysis.reasons_distribution.map((r: any, i: number) => (
                        <tr key={i} className="hover:bg-slate-50">
                          <td className="px-4 py-3 text-slate-700">{r.reason}</td>
                          <td className="px-4 py-3 font-semibold text-slate-700">{r.count}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {rejectionAnalysis.recent_rejections?.length > 0 && (
              <div>
                <div className="flex justify-between items-center mb-3">
                  <h4 className="text-sm font-bold text-slate-700">Recent Rejections</h4>
                  <button
                    onClick={() => downloadCSV(rejectionAnalysis.recent_rejections, "recent-rejections")}
                    className="inline-flex items-center gap-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs px-3 py-1.5 rounded-lg transition-colors"
                  >
                    <FaDownload /> CSV
                  </button>
                </div>
                <div className="overflow-x-auto max-h-80 overflow-y-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="text-xs text-slate-500 bg-slate-50 uppercase sticky top-0">
                      <tr>
                        <th className="px-4 py-3 font-semibold">ID</th>
                        <th className="px-4 py-3 font-semibold">Applicant</th>
                        <th className="px-4 py-3 font-semibold">Amount Requested</th>
                        <th className="px-4 py-3 font-semibold">Rejection Reason</th>
                        <th className="px-4 py-3 font-semibold">Review Notes</th>
                        <th className="px-4 py-3 font-semibold">Reviewed By</th>
                        <th className="px-4 py-3 font-semibold">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {rejectionAnalysis.recent_rejections.map((app: any) => (
                        <tr key={app.application_id} className="hover:bg-slate-50">
                          <td className="px-4 py-3 text-slate-500 font-mono text-xs">#{app.application_id}</td>
                          <td className="px-4 py-3 font-medium text-slate-900">{app.full_name || "N/A"}</td>
                          <td className="px-4 py-3 text-slate-700">{formatCurrency(app.amount_requested ?? 0)}</td>
                          <td className="px-4 py-3 text-red-700 text-xs max-w-xs">{app.rejection_reason}</td>
                          <td className="px-4 py-3 text-slate-500 text-xs max-w-xs">{app.review_notes || "—"}</td>
                          <td className="px-4 py-3 text-slate-600">{app.reviewed_by || "—"}</td>
                          <td className="px-4 py-3 text-slate-500 text-xs">{app.reviewed_at ? new Date(app.reviewed_at).toLocaleDateString() : "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {!rejectionAnalysis.reasons_distribution?.length && !rejectionAnalysis.recent_rejections?.length && (
              <p className="text-slate-400 italic text-sm text-center py-6">No rejection data available.</p>
            )}
          </div>
        )}

        {/* Audit Logs Report */}
        {activeReportTab === "audit" && auditLogs && (
          <div>
            <div className="flex justify-between items-center mb-3">
              <p className="text-sm text-slate-500">Total Audit Entries: {auditLogs.total ?? 0}</p>
              {auditLogs.logs?.length > 0 && (
                <button
                  onClick={() => downloadCSV(auditLogs.logs, "audit-logs")}
                  className="inline-flex items-center gap-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs px-3 py-1.5 rounded-lg transition-colors"
                >
                  <FaDownload /> CSV
                </button>
              )}
            </div>
            {auditLogs.logs?.length > 0 ? (
              <div className="overflow-x-auto max-h-80 overflow-y-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs text-slate-500 bg-slate-50 uppercase sticky top-0">
                    <tr>
                      <th className="px-4 py-3 font-semibold">ID</th>
                      <th className="px-4 py-3 font-semibold">Action</th>
                      <th className="px-4 py-3 font-semibold">Performed By</th>
                      <th className="px-4 py-3 font-semibold">Target</th>
                      <th className="px-4 py-3 font-semibold">Target ID</th>
                      <th className="px-4 py-3 font-semibold">Details</th>
                      <th className="px-4 py-3 font-semibold">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {auditLogs.logs.map((log: any) => (
                      <tr key={log.log_id} className="hover:bg-slate-50">
                        <td className="px-4 py-3 text-slate-500 font-mono text-xs">#{log.log_id}</td>
                        <td className="px-4 py-3">
                          <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-slate-100 text-slate-700">
                            {log.action?.replace(/_/g, " ")}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-slate-700">{log.performed_by}</td>
                        <td className="px-4 py-3 text-slate-600">{log.target_type}</td>
                        <td className="px-4 py-3 text-slate-600">{log.target_id}</td>
                        <td className="px-4 py-3 text-slate-600 text-xs max-w-xs truncate">{log.details}</td>
                        <td className="px-4 py-3 text-slate-600 text-xs">
                          {log.created_at ? new Date(log.created_at).toLocaleString() : "N/A"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-slate-400 italic text-sm text-center py-6">No audit logs found.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
