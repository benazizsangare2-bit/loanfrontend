"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  getAdminApplicationDetails,
  getAdminAgreementDetail,
  getAdminRepaymentSchedule,
  getAdminNextPayment,
  getAdminCurrentLateFees,
  getAdminPaymentHistory,
  getAdminSignatureStatus,
  getAdminSignedDocument,
  recordPayment,
  disburseLoan,
} from "@/lib/actions/admin";
import {
  FaArrowLeft, FaSpinner, FaTimes, FaFileContract, FaCheck, FaCalendarAlt,
  FaUser, FaMoneyBillWave, FaPercentage, FaClock, FaInfoCircle,
  FaDownload, FaFileAlt, FaCashRegister, FaHistory, FaRegCheckCircle,
  FaExclamationTriangle,
} from "react-icons/fa";

export default function AdminLoanDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [agreement, setAgreement] = useState<any | null>(null);
  const [schedule, setSchedule] = useState<any[]>([]);
  const [nextPayment, setNextPayment] = useState<any | null>(null);
  const [lateFees, setLateFees] = useState<any | null>(null);
  const [payments, setPayments] = useState<any[]>([]);
  const [signature, setSignature] = useState<any | null>(null);

  const [actionLoading, setActionLoading] = useState(false);
  const [actionSuccess, setActionSuccess] = useState("");
  const [actionError, setActionError] = useState("");
  const [sessionExpired, setSessionExpired] = useState(false);

  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showSignedDocModal, setShowSignedDocModal] = useState(false);
  const [signedDocData, setSignedDocData] = useState<any>(null);
  const [showDisburseModal, setShowDisburseModal] = useState(false);
  const [disburseNotes, setDisburseNotes] = useState("");
  const [paymentForm, setPaymentForm] = useState({
    amount_paid: "",
    payment_method: "Bank Transfer",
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

  useEffect(() => {
    const loadData = async () => {
      const id = params?.id as string;
      if (!id) return;

      setLoading(true);
      setError(null);

      let agreementId = Number(id);

      const appRes = await getAdminApplicationDetails(agreementId);
      if (checkSessionExpired(appRes)) return;
      if (appRes.success && appRes.data?.agreement_id) {
        agreementId = appRes.data.agreement_id;
      }

      const [agrRes, schedRes, nextRes, feesRes, payRes, sigRes] = await Promise.all([
        getAdminAgreementDetail(agreementId),
        getAdminRepaymentSchedule(agreementId),
        getAdminNextPayment(agreementId),
        getAdminCurrentLateFees(agreementId),
        getAdminPaymentHistory(agreementId),
        getAdminSignatureStatus(agreementId),
      ]);

      if (checkSessionExpired(agrRes) || checkSessionExpired(schedRes) || checkSessionExpired(nextRes) ||
          checkSessionExpired(feesRes) || checkSessionExpired(payRes) || checkSessionExpired(sigRes)) {
        return;
      }

      if (agrRes.success) setAgreement(agrRes.data);
      if (schedRes.success) setSchedule(schedRes.data as any[]);
      if (nextRes.success) setNextPayment(nextRes.data);
      if (feesRes.success) setLateFees(feesRes.data);
      if (payRes.success) setPayments(payRes.data as any[]);
      if (sigRes.success) setSignature(sigRes.data);

      if (!agrRes.success && !appRes.success) {
        setError("Failed to load loan details.");
      }

      setLoading(false);
    };

    loadData();
  }, [params?.id]);

  const handleDisburseClick = () => {
    setDisburseNotes("");
    setShowDisburseModal(true);
  };

  const handleDisburseConfirm = async () => {
    if (!agreement) return;
    setActionLoading(true);
    const res = await disburseLoan(agreement.agreement_id, disburseNotes || undefined);
    if (checkSessionExpired(res)) { setActionLoading(false); return; }
    if (res.success) {
      setActionSuccess("Loan disbursed successfully.");
      setShowDisburseModal(false);
      setDisburseNotes("");
      const agrRes = await getAdminAgreementDetail(agreement.agreement_id);
      if (agrRes.success) setAgreement(agrRes.data);
    } else {
      setActionError(res.message || "Disbursement failed.");
    }
    setActionLoading(false);
  };

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agreement) return;
    setActionLoading(true);
    const res = await recordPayment(agreement.agreement_id, {
      amount_paid: Number(paymentForm.amount_paid),
      payment_method: paymentForm.payment_method,
      reference_number: paymentForm.reference_number || undefined,
      notes: paymentForm.notes || undefined,
    });
    if (res.success) {
      setActionSuccess("Payment recorded.");
      setShowPaymentModal(false);
      setPaymentForm({ amount_paid: "", payment_method: "Bank Transfer", reference_number: "", notes: "" });
      const [payRes] = await Promise.all([getAdminPaymentHistory(agreement.agreement_id)]);
      if (payRes.success) setPayments(payRes.data as any[]);
    } else {
      setActionError(res.message || "Failed to record payment.");
    }
    setActionLoading(false);
  };

  const handleViewSignedDoc = async () => {
    if (!agreement) return;
    setActionLoading(true);
    const res = await getAdminSignedDocument(agreement.agreement_id);
    if (res.success) {
      setSignedDocData(res.data);
      setShowSignedDocModal(true);
    } else {
      setActionError(res.message || "Failed to fetch signed document.");
    }
    setActionLoading(false);
  };

  if (loading) {
    return (
      <div className="flex-1 p-6 flex items-center justify-center min-h-screen">
        <div className="text-center">
          <FaSpinner className="animate-spin h-10 w-10 text-blue-600 mx-auto mb-4" />
          <p className="text-slate-500">Loading loan details...</p>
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

  const statusColor: Record<string, string> = {
    approved: "bg-blue-100 text-blue-700 border-blue-200",
    disbursed: "bg-emerald-100 text-emerald-700 border-emerald-200",
    active: "bg-emerald-100 text-emerald-700 border-emerald-200",
    completed: "bg-slate-100 text-slate-600 border-slate-200",
    defaulted: "bg-red-100 text-red-700 border-red-200",
  };

  function InfoRow({ label, value }: { label: string; value: any }) {
    return (
      <div className="flex flex-col gap-0.5">
        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{label}</span>
        <span className="text-sm text-slate-700">{value ?? <span className="text-slate-400 italic">N/A</span>}</span>
      </div>
    );
  }

  function SectionCard({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
    return (
      <div className="bg-white border border-slate-200 shadow-sm rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center gap-3">
          <div className="p-2 rounded-lg bg-blue-50 text-blue-600">{icon}</div>
          <h3 className="font-semibold text-slate-900">{title}</h3>
        </div>
        <div className="p-6">{children}</div>
      </div>
    );
  }

  return (
    <div className="flex-1 p-4 md:p-8 bg-slate-50 min-h-screen">
      <div className="max-w-5xl mx-auto space-y-6">

        {actionSuccess && (
          <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-700 text-sm flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FaRegCheckCircle className="text-emerald-500" />
              <span>{actionSuccess}</span>
            </div>
            <button onClick={() => setActionSuccess("")} className="text-xs underline hover:text-emerald-900">Dismiss</button>
          </div>
        )}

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
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-slate-900">Loan #{agreement.agreement_id}</h1>
              <span className={`px-2.5 py-1 text-xs font-semibold rounded-full border ${statusColor[agreement.status] || "bg-slate-100 text-slate-600 border-slate-200"}`}>
                {agreement.status ? agreement.status.charAt(0).toUpperCase() + agreement.status.slice(1) : "N/A"}
              </span>
            </div>
            <p className="text-sm text-slate-500 mt-0.5">{agreement.client_name || "Unknown"}</p>
          </div>
          <div className="flex gap-2">
            {agreement.status === "approved" && (
              <button
                onClick={handleDisburseClick}
                disabled={actionLoading}
                className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs px-3.5 py-2 rounded-xl transition-all font-bold cursor-pointer disabled:opacity-50"
              >
                {actionLoading ? <FaSpinner className="animate-spin" /> : <><FaMoneyBillWave /> Disburse</>}
              </button>
            )}
            {(agreement.status === "disbursed" || agreement.status === "active") && (
              <>
                <button
                  onClick={() => setShowPaymentModal(true)}
                  className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs px-3.5 py-2 rounded-xl transition-all font-bold cursor-pointer"
                >
                  <FaCashRegister /> Record Payment
                </button>
                <button
                  onClick={handleViewSignedDoc}
                  className="inline-flex items-center gap-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs px-3.5 py-2 rounded-xl transition-all font-semibold cursor-pointer shadow-sm"
                >
                  <FaFileAlt /> Signed Doc
                </button>
                <button
                  onClick={() => window.open(`/api/agreements/${agreement.agreement_id}/download`, "_blank")}
                  className="inline-flex items-center gap-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs px-3.5 py-2 rounded-xl transition-all font-semibold cursor-pointer shadow-sm"
                >
                  <FaDownload /> Download
                </button>
              </>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <SectionCard title="Loan Information" icon={<FaMoneyBillWave className="h-4 w-4" />}>
            <div className="grid grid-cols-2 gap-4">
              <InfoRow label="Approved Amount" value={agreement.approved_amount != null ? `$${Number(agreement.approved_amount).toLocaleString()}` : null} />
              <InfoRow label="Interest Rate" value={agreement.interest_rate != null ? `${agreement.interest_rate}%` : null} />
              <InfoRow label="Duration" value={agreement.duration_months ? `${agreement.duration_months} months` : null} />
              <InfoRow label="Monthly Payment" value={agreement.monthly_payment != null ? `$${Number(agreement.monthly_payment).toLocaleString()}` : null} />
              <InfoRow label="Total Repayment" value={agreement.total_repayment != null ? `$${Number(agreement.total_repayment).toLocaleString()}` : null} />
              <InfoRow label="Total Interest" value={agreement.total_interest != null ? `$${Number(agreement.total_interest).toLocaleString()}` : null} />
            </div>
          </SectionCard>

          <SectionCard title="Borrower Information" icon={<FaUser className="h-4 w-4" />}>
            <div className="grid grid-cols-2 gap-4">
              <InfoRow label="Name" value={agreement.client_name} />
              <InfoRow label="Email" value={agreement.client_email} />
              <InfoRow label="Phone" value={agreement.client_phone} />
              <InfoRow label="Application ID" value={`#${agreement.application_id}`} />
            </div>
          </SectionCard>

          <SectionCard title="Disbursement Information" icon={<FaCalendarAlt className="h-4 w-4" />}>
            <div className="grid grid-cols-2 gap-4">
              <InfoRow label="Disbursement Date" value={agreement.disbursement_date ? new Date(agreement.disbursement_date).toLocaleString() : "Not disbursed"} />
              <InfoRow label="Disbursed By" value={agreement.disbursed_by} />
              <InfoRow label="Approval Date" value={agreement.approval_date ? new Date(agreement.approval_date).toLocaleString() : null} />
              <InfoRow label="Approved By" value={agreement.approved_by} />
              <InfoRow label="First Payment Date" value={agreement.first_payment_date ? new Date(agreement.first_payment_date).toLocaleDateString() : null} />
              <InfoRow label="Final Payment Date" value={agreement.final_payment_date ? new Date(agreement.final_payment_date).toLocaleDateString() : null} />
            </div>
          </SectionCard>

          <SectionCard title="Signature Information" icon={<FaCheck className="h-4 w-4" />}>
            {agreement.signature ? (
              <div className="grid grid-cols-2 gap-4">
                <InfoRow label="Signed By" value={agreement.signature.signed_name} />
                <InfoRow label="Signed At" value={agreement.signature.signed_at ? new Date(agreement.signature.signed_at).toLocaleString() : null} />
                <InfoRow label="IP Address" value={agreement.signature.ip_address} />
                <InfoRow label="Signature Type" value={agreement.signature.signature_type} />
              </div>
            ) : (
              <p className="text-sm text-slate-400 italic">No signature recorded for this agreement.</p>
            )}
          </SectionCard>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <SectionCard title="Outstanding Balance & Next Payment" icon={<FaMoneyBillWave className="h-4 w-4" />}>
            <div className="grid grid-cols-2 gap-4">
              <InfoRow label="Late Fees Accrued" value={lateFees?.total_late_fees != null ? `$${Number(lateFees.total_late_fees).toLocaleString()}` : "$0"} />
              <InfoRow label="Next Payment Due" value={nextPayment?.amount_due != null ? `$${Number(nextPayment.amount_due).toLocaleString()}` : "None"} />
              <InfoRow label="Next Due Date" value={nextPayment?.due_date ? new Date(nextPayment.due_date).toLocaleDateString() : "N/A"} />
              <InfoRow label="Overall Status" value={agreement.status ? agreement.status.charAt(0).toUpperCase() + agreement.status.slice(1) : "N/A"} />
            </div>
          </SectionCard>

          <SectionCard title="Payment History" icon={<FaHistory className="h-4 w-4" />}>
            {payments.length > 0 ? (
              <div className="divide-y divide-slate-100 max-h-[200px] overflow-y-auto">
                {payments.map((pay: any, idx: number) => (
                  <div key={idx} className="py-3 flex justify-between items-center text-sm">
                    <div>
                      <p className="font-semibold text-slate-700">${Number(pay.amount_paid).toLocaleString()}</p>
                      <p className="text-xs text-slate-400">{pay.payment_method} - Ref: {pay.reference_number || "None"}</p>
                    </div>
                    <span className="text-xs text-slate-400">
                      {pay.payment_date ? new Date(pay.payment_date).toLocaleDateString() : "N/A"}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-400 italic">No payments recorded for this loan.</p>
            )}
          </SectionCard>
        </div>

        {schedule.length > 0 && (
          <SectionCard title="Repayment Schedule" icon={<FaCalendarAlt className="h-4 w-4" />}>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-slate-500 bg-slate-50 uppercase">
                  <tr>
                    <th className="px-4 py-3 font-semibold">#</th>
                    <th className="px-4 py-3 font-semibold">Due Date</th>
                    <th className="px-4 py-3 font-semibold">Amount Due</th>
                    <th className="px-4 py-3 font-semibold">Principal</th>
                    <th className="px-4 py-3 font-semibold">Interest</th>
                    <th className="px-4 py-3 font-semibold">Late Fee</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 font-semibold">Paid</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {schedule.map((item: any, idx: number) => (
                    <tr key={idx} className="hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-3 text-slate-600">{item.installment_number}</td>
                      <td className="px-4 py-3 text-slate-600">{item.due_date ? new Date(item.due_date).toLocaleDateString() : "TBD"}</td>
                      <td className="px-4 py-3 font-semibold text-slate-900">${Number(item.amount_due).toLocaleString()}</td>
                      <td className="px-4 py-3 text-slate-600">${Number(item.principal_due).toLocaleString()}</td>
                      <td className="px-4 py-3 text-slate-600">${Number(item.interest_due).toLocaleString()}</td>
                      <td className="px-4 py-3 text-slate-600">${Number(item.late_fee || 0).toLocaleString()}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                          item.status === "paid" ? "bg-emerald-100 text-emerald-700" :
                          item.status === "late" ? "bg-red-100 text-red-700" :
                          item.status === "defaulted" ? "bg-red-100 text-red-700" :
                          "bg-slate-100 text-slate-600"
                        }`}>
                          {item.status.toUpperCase()}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-600">${Number(item.paid_amount || 0).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SectionCard>
        )}

        <SectionCard title="Loan Status History" icon={<FaClock className="h-4 w-4" />}>
          <div className="grid grid-cols-2 gap-4">
            <InfoRow label="Status" value={agreement.status ? agreement.status.charAt(0).toUpperCase() + agreement.status.slice(1) : "N/A"} />
            <InfoRow label="Signing Status" value={agreement.signing_status ? agreement.signing_status.charAt(0).toUpperCase() + agreement.signing_status.slice(1) : "N/A"} />
            <InfoRow label="Created At" value={agreement.created_at ? new Date(agreement.created_at).toLocaleString() : null} />
            <InfoRow label="Updated At" value={agreement.updated_at ? new Date(agreement.updated_at).toLocaleString() : null} />
            <InfoRow label="Application ID" value={`#${agreement.application_id}`} />
            <InfoRow label="User ID" value={agreement.user_id} />
          </div>
        </SectionCard>

      </div>

      {showPaymentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden">
            <div className="px-6 py-4 bg-white border-b border-slate-200 flex justify-between items-center">
              <h3 className="font-bold text-slate-900">Record Payment</h3>
              <button onClick={() => setShowPaymentModal(false)} className="text-slate-400 hover:text-slate-600"><FaTimes /></button>
            </div>
            <form onSubmit={handleRecordPayment} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Amount Paid ($)</label>
                <input type="number" required value={paymentForm.amount_paid}
                  onChange={(e) => setPaymentForm({ ...paymentForm, amount_paid: e.target.value })}
                  placeholder="e.g. 500"
                  className="block w-full px-4 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Payment Method</label>
                <select value={paymentForm.payment_method}
                  onChange={(e) => setPaymentForm({ ...paymentForm, payment_method: e.target.value })}
                  className="block w-full px-4 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm">
                  <option value="Bank Transfer">Bank Transfer</option>
                  <option value="Cash">Cash</option>
                  <option value="Mobile Money">Mobile Money</option>
                  <option value="Check">Check</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Reference Number</label>
                <input type="text" value={paymentForm.reference_number}
                  onChange={(e) => setPaymentForm({ ...paymentForm, reference_number: e.target.value })}
                  placeholder="e.g. TXN987654321"
                  className="block w-full px-4 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Notes</label>
                <textarea value={paymentForm.notes} rows={2}
                  onChange={(e) => setPaymentForm({ ...paymentForm, notes: e.target.value })}
                  placeholder="Any extra details"
                  className="block w-full px-4 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm" />
              </div>
              <div className="pt-2 flex justify-end gap-3">
                <button type="button" onClick={() => setShowPaymentModal(false)}
                  className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-white border border-slate-200 hover:bg-slate-50 text-slate-700">Cancel</button>
                <button type="submit" disabled={actionLoading}
                  className="px-5 py-2.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-1.5">
                  {actionLoading ? <FaSpinner className="animate-spin" /> : "Record Receipt"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showDisburseModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden">
            <div className="px-6 py-4 bg-white border-b border-slate-200 flex justify-between items-center">
              <h3 className="font-bold text-slate-900">Disburse Loan</h3>
              <button onClick={() => setShowDisburseModal(false)} className="text-slate-400 hover:text-slate-600"><FaTimes /></button>
            </div>
            <div className="p-6 space-y-4">
              <div className="text-sm text-slate-600">
                Disburse <strong>${Number(agreement?.approved_amount).toLocaleString()}</strong> to <strong>{agreement?.client_name}</strong>?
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

      {showSignedDocModal && signedDocData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-2xl bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden">
            <div className="px-6 py-4 bg-white border-b border-slate-200 flex justify-between items-center">
              <h3 className="font-bold text-slate-900 flex items-center gap-2"><FaFileAlt className="text-blue-600" /> Signed Agreement Document</h3>
              <button onClick={() => setShowSignedDocModal(false)} className="text-slate-400 hover:text-slate-600"><FaTimes /></button>
            </div>
            <div className="p-6 max-h-[70vh] overflow-y-auto space-y-4">
              {typeof signedDocData === "object" ? (
                Object.entries(signedDocData).map(([key, value]) => (
                  <div key={key} className="flex justify-between items-start p-3 rounded-xl bg-slate-50 border border-slate-200">
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{key.replace(/_/g, " ")}</span>
                    <span className="text-sm text-slate-900 text-right max-w-[60%] break-words">
                      {value instanceof Date ? value.toLocaleString() : String(value ?? "N/A")}
                    </span>
                  </div>
                ))
              ) : (
                <pre className="text-sm text-slate-700 whitespace-pre-wrap bg-slate-50 p-4 rounded-xl border border-slate-200">
                  {typeof signedDocData === "string" ? signedDocData : JSON.stringify(signedDocData, null, 2)}
                </pre>
              )}
            </div>
            <div className="px-6 py-4 border-t border-slate-200 flex justify-end">
              <button onClick={() => setShowSignedDocModal(false)}
                className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-white border border-slate-200 hover:bg-slate-50 text-slate-700">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
