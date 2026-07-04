"use client";

import { useEffect, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  getAdminAgreementDetail,
  getAdminRepaymentSchedule,
  getAdminPaymentHistory,
  recordPayment,
} from "@/lib/actions/admin";
import {
  FaArrowLeft, FaSpinner, FaTimes, FaCheck, FaCalendarAlt,
  FaUser, FaMoneyBillWave, FaPercentage, FaClock, FaInfoCircle,
  FaCashRegister, FaHistory, FaRegCheckCircle, FaExclamationTriangle,
  FaCreditCard, FaPhone, FaEnvelope,
} from "react-icons/fa";

export default function RecordPaymentPage() {
  const params = useParams();
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [agreement, setAgreement] = useState<any | null>(null);
  const [schedule, setSchedule] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);

  const [submitting, setSubmitting] = useState(false);
  const submittedRef = useRef(false);
  const [actionSuccess, setActionSuccess] = useState("");
  const [actionError, setActionError] = useState("");
  const [sessionExpired, setSessionExpired] = useState(false);

  const [paymentForm, setPaymentForm] = useState({
    payment_date: new Date().toISOString().split("T")[0],
    amount_paid: "",
    payment_method: "cash",
    reference_number: "",
    notes: "",
  });

  const checkSessionExpired = (response: { success: boolean; status?: number }) => {
    if (response.status === 401) {
      setSessionExpired(true);
      setTimeout(() => router.push("/admin/login?expired=true"), 3000);
      return true;
    }
    return false;
  };

  const loadData = async (agreementId: number) => {
    setLoading(true);
    setError(null);

    const [agrRes, schedRes, payRes] = await Promise.all([
      getAdminAgreementDetail(agreementId),
      getAdminRepaymentSchedule(agreementId),
      getAdminPaymentHistory(agreementId),
    ]);

    if (checkSessionExpired(agrRes) || checkSessionExpired(schedRes) || checkSessionExpired(payRes)) {
      setLoading(false);
      return;
    }

    if (agrRes.success) setAgreement(agrRes.data);
    if (schedRes.success) setSchedule(schedRes.data as any[]);
    if (payRes.success) setPayments(payRes.data as any[]);

    if (!agrRes.success) {
      setError(agrRes.message || "Failed to load loan details.");
    }

    setLoading(false);
  };

  useEffect(() => {
    const id = params?.agreementId as string;
    if (!id) return;
    loadData(Number(id));
  }, [params?.agreementId]);

  const totalPaid = payments.reduce((sum: number, p: any) => sum + Number(p.amount_paid || 0), 0);
  const outstandingBalance = schedule.length > 0
    ? schedule
        .filter(s => s.status !== "paid")
        .reduce((sum: number, s: any) => sum + (Number(s.total_due || 0) - Number(s.paid_amount || 0)), 0)
    : (agreement ? Math.max(0, Number(agreement.total_repayment || 0) - totalPaid) : 0);
  const remainingBalance = outstandingBalance;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agreement || submittedRef.current) return;

    const amount = Number(paymentForm.amount_paid);
    if (!amount || amount <= 0) {
      setActionError("Payment amount must be greater than zero.");
      return;
    }

    if (amount > outstandingBalance) {
      setActionError(`Payment amount $${amount.toLocaleString()} exceeds the outstanding balance of $${outstandingBalance.toLocaleString()}.`);
      return;
    }

    setSubmitting(true);
    submittedRef.current = true;
    setActionError("");

    const res = await recordPayment(agreement.agreement_id, {
      amount_paid: amount,
      payment_method: paymentForm.payment_method,
      reference_number: paymentForm.reference_number || undefined,
      notes: paymentForm.notes || undefined,
      payment_date: paymentForm.payment_date
        ? new Date(paymentForm.payment_date).toISOString()
        : undefined,
    });

    if (checkSessionExpired(res)) {
      setSubmitting(false);
      submittedRef.current = false;
      return;
    }

    if (res.success) {
      setActionSuccess("Payment recorded successfully. Refreshing data...");
      setPaymentForm({
        payment_date: new Date().toISOString().split("T")[0],
        amount_paid: "",
        payment_method: "cash",
        reference_number: "",
        notes: "",
      });
      await loadData(agreement.agreement_id);
      setSubmitting(false);
      submittedRef.current = false;
    } else {
      setActionError(res.message || "Failed to record payment.");
      setSubmitting(false);
      submittedRef.current = false;
    }
  };

  const installmentStatusStyle = (status: string) => {
    switch (status) {
      case "paid":
        return "bg-emerald-100 text-emerald-700 border-emerald-200";
      case "partial":
        return "bg-amber-50 text-amber-700 border-amber-200";
      case "late":
      case "defaulted":
        return "bg-red-50 text-red-700 border-red-200";
      default:
        return "bg-slate-100 text-slate-600 border-slate-200";
    }
  };

  const isOverdue = (item: any) => {
    if (item.status === "paid" || item.status === "partial") return false;
    if (!item.due_date) return false;
    const dueDate = new Date(item.due_date);
    const today = new Date();
    return dueDate < today;
  };

  if (loading) {
    return (
      <div className="flex-1 p-6 flex items-center justify-center min-h-screen bg-slate-50">
        <div className="text-center">
          <FaSpinner className="animate-spin h-10 w-10 text-blue-600 mx-auto mb-4" />
          <p className="text-slate-500">Loading loan details...</p>
        </div>
      </div>
    );
  }

  if (sessionExpired) {
    return (
      <div className="flex-1 p-6 flex items-center justify-center min-h-screen bg-slate-50">
        <div className="text-center max-w-md">
          <div className="mx-auto w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
            <FaExclamationTriangle className="h-8 w-8 text-red-500" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 mb-2">Session Expired</h3>
          <p className="text-slate-500 mb-6">Your session has expired. You will be redirected to the login page...</p>
          <button onClick={() => router.push("/admin/login")}
            className="px-6 py-3 rounded-xl font-medium bg-blue-600 text-white hover:bg-blue-700 transition-colors">
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  if (error || !agreement) {
    return (
      <div className="flex-1 p-6 flex items-center justify-center min-h-screen bg-slate-50">
        <div className="text-center">
          <div className="mx-auto w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
            <FaTimes className="h-8 w-8 text-red-500" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 mb-2">Loan Not Found</h3>
          <p className="text-slate-500 mb-6">{error || "The loan could not be found."}</p>
          <button onClick={() => router.push("/admin/dashboard")}
            className="px-6 py-3 rounded-xl font-medium bg-blue-600 text-white hover:bg-blue-700 transition-colors">
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 p-4 md:p-8 bg-slate-50 min-h-screen">
      <div className="max-w-6xl mx-auto space-y-6">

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

        <div className="flex items-center gap-4">
          <button
            onClick={() => router.push("/admin/dashboard")}
            className="p-2.5 rounded-xl bg-white border border-slate-200 text-slate-500 hover:text-slate-700 hover:border-slate-300 transition-colors shadow-sm"
          >
            <FaArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-slate-900">Record Payment — Loan #{agreement.agreement_id}</h1>
              <span className={`px-2.5 py-1 text-xs font-semibold rounded-full border ${
                agreement.status === "disbursed" ? "bg-emerald-100 text-emerald-700 border-emerald-200" :
                agreement.status === "active" ? "bg-blue-100 text-blue-700 border-blue-200" :
                agreement.status === "completed" ? "bg-slate-100 text-slate-600 border-slate-200" : ""
              }`}>
                {agreement.status ? agreement.status.charAt(0).toUpperCase() + agreement.status.slice(1) : "N/A"}
              </span>
            </div>
            <p className="text-sm text-slate-500 mt-0.5">{agreement.client_name || "Unknown"}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Borrower Information */}
          <div className="bg-white border border-slate-200 shadow-sm rounded-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-50 text-blue-600"><FaUser className="h-4 w-4" /></div>
              <h3 className="font-semibold text-slate-900">Borrower Information</h3>
            </div>
            <div className="p-6 space-y-3">
              <div>
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Name</span>
                <p className="text-sm text-slate-700 font-medium">{agreement.client_name || "Unknown"}</p>
              </div>
              <div>
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Email</span>
                <p className="text-sm text-slate-700 flex items-center gap-2"><FaEnvelope className="text-slate-400 h-3 w-3" />{agreement.client_email || <span className="text-slate-400 italic">N/A</span>}</p>
              </div>
              <div>
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Phone</span>
                <p className="text-sm text-slate-700 flex items-center gap-2"><FaPhone className="text-slate-400 h-3 w-3" />{agreement.client_phone || <span className="text-slate-400 italic">N/A</span>}</p>
              </div>
              <div>
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Application ID</span>
                <p className="text-sm text-slate-700 font-mono text-xs">#{agreement.application_id}</p>
              </div>
            </div>
          </div>

          {/* Loan Information */}
          <div className="bg-white border border-slate-200 shadow-sm rounded-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-50 text-blue-600"><FaMoneyBillWave className="h-4 w-4" /></div>
              <h3 className="font-semibold text-slate-900">Loan Information</h3>
            </div>
            <div className="p-6 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Approved Amount</span>
                  <p className="text-sm font-semibold text-slate-900">${Number(agreement.approved_amount || 0).toLocaleString()}</p>
                </div>
                <div>
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Interest Rate</span>
                  <p className="text-sm text-slate-700">{agreement.interest_rate}%</p>
                </div>
                <div>
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Duration</span>
                  <p className="text-sm text-slate-700">{agreement.duration_months} months</p>
                </div>
                <div>
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Monthly Payment</span>
                  <p className="text-sm font-semibold text-slate-900">${Number(agreement.monthly_payment || 0).toLocaleString()}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Balance Summary */}
          <div className="bg-white border border-slate-200 shadow-sm rounded-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-50 text-blue-600"><FaCalendarAlt className="h-4 w-4" /></div>
              <h3 className="font-semibold text-slate-900">Balance Summary</h3>
            </div>
            <div className="p-6 space-y-3">
              <div className="flex justify-between items-center py-2 border-b border-slate-100">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Outstanding Balance</span>
                <span className="text-lg font-bold text-slate-900">${outstandingBalance.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-slate-100">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Paid</span>
                <span className="text-sm font-semibold text-emerald-600">${totalPaid.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-slate-100">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Remaining Balance</span>
                <span className="text-sm font-semibold text-slate-700">${remainingBalance.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Loan Status</span>
                <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                  agreement.status === "disbursed" ? "bg-emerald-50 text-emerald-700" :
                  agreement.status === "active" ? "bg-blue-50 text-blue-700" :
                  agreement.status === "completed" ? "bg-slate-100 text-slate-600" : ""
                }`}>
                  {agreement.status ? agreement.status.charAt(0).toUpperCase() + agreement.status.slice(1) : "N/A"}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Repayment Schedule */}
        <div className="bg-white border border-slate-200 shadow-sm rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-blue-50 text-blue-600"><FaCalendarAlt className="h-4 w-4" /></div>
            <h3 className="font-semibold text-slate-900">Repayment Schedule</h3>
          </div>
          {schedule.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-slate-500 bg-slate-50 uppercase">
                  <tr>
                    <th className="px-4 py-3 font-semibold">#</th>
                    <th className="px-4 py-3 font-semibold">Due Date</th>
                    <th className="px-4 py-3 font-semibold">Amount Due</th>
                    <th className="px-4 py-3 font-semibold">Amount Paid</th>
                    <th className="px-4 py-3 font-semibold">Remaining</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 font-semibold">Payment Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {schedule.map((item: any, idx: number) => {
                    const remaining = Math.max(0, (item.total_due || item.amount_due) - (item.paid_amount || 0));
                    return (
                      <tr key={idx} className={`hover:bg-slate-50 transition-colors ${
                        item.status === "paid" ? "bg-emerald-50/30" :
                        isOverdue(item) ? "bg-red-50/30" :
                        item.status === "partial" ? "bg-amber-50/30" : ""
                      }`}>
                        <td className="px-4 py-3 text-slate-600 font-semibold">{item.installment_number}</td>
                        <td className="px-4 py-3 text-slate-600">
                          {item.due_date ? new Date(item.due_date).toLocaleDateString() : "TBD"}
                          {isOverdue(item) && <span className="ml-2 text-[10px] text-red-600 font-bold">OVERDUE</span>}
                        </td>
                        <td className="px-4 py-3 font-semibold text-slate-900">${Number(item.total_due || item.amount_due).toLocaleString()}</td>
                        <td className="px-4 py-3 text-slate-600">${Number(item.paid_amount || 0).toLocaleString()}</td>
                        <td className="px-4 py-3 text-slate-700 font-semibold">${remaining.toLocaleString()}</td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${installmentStatusStyle(item.status)}`}>
                            {item.status.toUpperCase()}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-slate-600">
                          {item.paid_date ? new Date(item.paid_date).toLocaleDateString() : <span className="text-slate-400 italic">—</span>}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-12 text-center text-slate-400 italic">No repayment schedule available.</div>
          )}
        </div>

        {/* Payment History */}
        <div className="bg-white border border-slate-200 shadow-sm rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-blue-50 text-blue-600"><FaHistory className="h-4 w-4" /></div>
            <h3 className="font-semibold text-slate-900">Payment History</h3>
          </div>
          {payments.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-slate-500 bg-slate-50 uppercase">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Date</th>
                    <th className="px-4 py-3 font-semibold">Amount</th>
                    <th className="px-4 py-3 font-semibold">Method</th>
                    <th className="px-4 py-3 font-semibold">Reference</th>
                    <th className="px-4 py-3 font-semibold">Principal</th>
                    <th className="px-4 py-3 font-semibold">Interest</th>
                    <th className="px-4 py-3 font-semibold">Installments</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {payments.map((pay: any, idx: number) => (
                    <tr key={idx} className="hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-3 text-slate-600">{pay.payment_date ? new Date(pay.payment_date).toLocaleDateString() : "N/A"}</td>
                      <td className="px-4 py-3 font-semibold text-slate-900">${Number(pay.amount_paid).toLocaleString()}</td>
                      <td className="px-4 py-3 text-slate-600 capitalize">{pay.payment_method?.replace(/_/g, " ")}</td>
                      <td className="px-4 py-3 text-slate-500 font-mono text-xs">{pay.reference_number || <span className="text-slate-400 italic">—</span>}</td>
                      <td className="px-4 py-3 text-slate-600">${Number(pay.principal_paid || 0).toLocaleString()}</td>
                      <td className="px-4 py-3 text-slate-600">${Number(pay.interest_paid || 0).toLocaleString()}</td>
                      <td className="px-4 py-3 text-slate-600 text-xs">{pay.installments_covered || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-12 text-center text-slate-400 italic">No payments recorded yet.</div>
          )}
        </div>

        {/* Record Payment Form */}
        <div className="bg-white border border-slate-200 shadow-sm rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-blue-50 text-blue-600"><FaCashRegister className="h-4 w-4" /></div>
            <h3 className="font-semibold text-slate-900">Record Payment</h3>
          </div>
          <form ref={formRef} onSubmit={handleSubmit} className="p-6 space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Payment Date</label>
                <input
                  type="date"
                  required
                  value={paymentForm.payment_date}
                  onChange={(e) => setPaymentForm({ ...paymentForm, payment_date: e.target.value })}
                  className="block w-full px-4 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Amount Paid ($)</label>
                <input
                  type="number"
                  required
                  step="0.01"
                  min="0.01"
                  value={paymentForm.amount_paid}
                  onChange={(e) => setPaymentForm({ ...paymentForm, amount_paid: e.target.value })}
                  placeholder="e.g. 500.00"
                  disabled={submitting}
                  className="block w-full px-4 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Payment Method</label>
                <select
                  required
                  value={paymentForm.payment_method}
                  onChange={(e) => setPaymentForm({ ...paymentForm, payment_method: e.target.value })}
                  disabled={submitting}
                  className="block w-full px-4 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                >
                  <option value="cash">Cash</option>
                  <option value="bank transfer">Bank Transfer</option>
                  <option value="mobile money">Mobile Money</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Transaction Reference</label>
                <input
                  type="text"
                  value={paymentForm.reference_number}
                  onChange={(e) => setPaymentForm({ ...paymentForm, reference_number: e.target.value })}
                  placeholder="e.g. TXN987654321 (optional)"
                  disabled={submitting}
                  className="block w-full px-4 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Payment Notes</label>
              <textarea
                value={paymentForm.notes}
                onChange={(e) => setPaymentForm({ ...paymentForm, notes: e.target.value })}
                rows={2}
                placeholder="Any additional details (optional)"
                disabled={submitting}
                className="block w-full px-4 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
              />
            </div>
            <div className="pt-2 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => router.push("/admin/dashboard")}
                className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-white border border-slate-200 hover:bg-slate-50 text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting || !paymentForm.amount_paid || Number(paymentForm.amount_paid) <= 0}
                className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? <><FaSpinner className="animate-spin" /> Recording...</> : <><FaCashRegister /> Record Payment</>}
              </button>
            </div>
          </form>
        </div>

      </div>
    </div>
  );
}
