"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { getAdminAgreementDetail } from "@/lib/actions/admin";
import {
  FaArrowLeft, FaSpinner, FaTimes, FaFileContract, FaCheck, FaCalendarAlt,
  FaUser, FaMoneyBillWave, FaPercentage, FaClock, FaInfoCircle,
} from "react-icons/fa";

export default function AdminAgreementDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [agreement, setAgreement] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const id = params?.id as string;
    if (!id) return;
    getAdminAgreementDetail(Number(id)).then((res) => {
      if (res.success && res.data) {
        setAgreement(res.data);
      } else {
        setError(res.message || "Failed to load agreement.");
      }
      setLoading(false);
    });
  }, [params?.id]);

  if (loading) {
    return (
      <div className="flex-1 p-6 flex items-center justify-center min-h-screen">
        <div className="text-center">
          <FaSpinner className="animate-spin h-10 w-10 text-blue-600 mx-auto mb-4" />
          <p className="text-slate-500">Loading agreement...</p>
        </div>
      </div>
    );
  }

  if (error || !agreement) {
    return (
      <div className="flex-1 p-6 flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="mx-auto w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mb-4">
            <FaTimes className="h-8 w-8 text-red-500" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 mb-2">Agreement Not Found</h3>
          <p className="text-slate-500 mb-6">{error || "The agreement could not be found."}</p>
          <button onClick={() => router.push("/admin/dashboard")}
            className="px-6 py-3 rounded-xl font-medium bg-blue-600 text-white hover:bg-blue-700">Back to Dashboard</button>
        </div>
      </div>
    );
  }

  const statusColor: Record<string, string> = {
    approved: "bg-blue-50 text-blue-700 border-blue-200",
    disbursed: "bg-emerald-50 text-emerald-700 border-emerald-200",
    active: "bg-emerald-50 text-emerald-700 border-emerald-200",
    completed: "bg-slate-100 text-slate-600 border-slate-200",
    defaulted: "bg-red-50 text-red-700 border-red-200",
  };

  const signingColor: Record<string, string> = {
    pending: "bg-amber-50 text-amber-700 border-amber-200",
    signed: "bg-emerald-50 text-emerald-700 border-emerald-200",
    expired: "bg-red-50 text-red-700 border-red-200",
    revoked: "bg-slate-100 text-slate-600 border-slate-200",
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
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <button
            onClick={() => router.push("/admin/dashboard")}
            className="p-2.5 rounded-xl bg-white border border-slate-200 text-slate-500 hover:text-slate-700 hover:border-slate-300 transition-colors shadow-sm"
          >
            <FaArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-slate-900">Agreement #{agreement.agreement_id}</h1>
              <span className={`px-2.5 py-1 text-xs font-semibold rounded-full border ${statusColor[agreement.status] || "bg-slate-100 text-slate-600 border-slate-200"}`}>
                {agreement.status ? agreement.status.charAt(0).toUpperCase() + agreement.status.slice(1) : "N/A"}
              </span>
              <span className={`px-2.5 py-1 text-xs font-semibold rounded-full border ${signingColor[agreement.signing_status] || "bg-amber-50 text-amber-700 border-amber-200"}`}>
                {agreement.signing_status ? `Signing: ${agreement.signing_status.charAt(0).toUpperCase() + agreement.signing_status.slice(1)}` : "N/A"}
              </span>
            </div>
            <p className="text-sm text-slate-500 mt-0.5">{agreement.client_name || "Unknown"}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <SectionCard title="Agreement Terms" icon={<FaFileContract className="h-4 w-4" />}>
            <div className="grid grid-cols-2 gap-4">
              <InfoRow label="Approved Amount" value={agreement.approved_amount != null ? `$${Number(agreement.approved_amount).toLocaleString()}` : null} />
              <InfoRow label="Interest Rate" value={agreement.interest_rate != null ? `${agreement.interest_rate}%` : null} />
              <InfoRow label="Duration" value={agreement.duration_months ? `${agreement.duration_months} months` : null} />
              <InfoRow label="Monthly Payment" value={agreement.monthly_payment != null ? `$${Number(agreement.monthly_payment).toLocaleString()}` : null} />
              <InfoRow label="Total Repayment" value={agreement.total_repayment != null ? `$${Number(agreement.total_repayment).toLocaleString()}` : null} />
              <InfoRow label="Total Interest" value={agreement.total_interest != null ? `$${Number(agreement.total_interest).toLocaleString()}` : null} />
            </div>
          </SectionCard>

          <SectionCard title="Client Information" icon={<FaUser className="h-4 w-4" />}>
            <div className="grid grid-cols-2 gap-4">
              <InfoRow label="Client Name" value={agreement.client_name} />
              <InfoRow label="Email" value={agreement.client_email} />
              <InfoRow label="Phone" value={agreement.client_phone} />
              <InfoRow label="Application ID" value={`#${agreement.application_id}`} />
            </div>
          </SectionCard>

          <SectionCard title="Approval & Disbursement" icon={<FaMoneyBillWave className="h-4 w-4" />}>
            <div className="grid grid-cols-2 gap-4">
              <InfoRow label="Approved By" value={agreement.approved_by} />
              <InfoRow label="Disbursed By" value={agreement.disbursed_by} />
              <InfoRow label="Approval Date" value={agreement.approval_date ? new Date(agreement.approval_date).toLocaleString() : null} />
              <InfoRow label="Disbursement Date" value={agreement.disbursement_date ? new Date(agreement.disbursement_date).toLocaleString() : null} />
              <InfoRow label="First Payment" value={agreement.first_payment_date ? new Date(agreement.first_payment_date).toLocaleDateString() : null} />
              <InfoRow label="Final Payment" value={agreement.final_payment_date ? new Date(agreement.final_payment_date).toLocaleDateString() : null} />
              {agreement.completed_date && (
                <InfoRow label="Completed Date" value={new Date(agreement.completed_date).toLocaleDateString()} />
              )}
            </div>
          </SectionCard>

          <SectionCard title="Signature Information" icon={<FaCheck className="h-4 w-4" />}>
            {agreement.signature ? (
              <div className="grid grid-cols-2 gap-4">
                <InfoRow label="Signed By" value={agreement.signature.signed_name} />
                <InfoRow label="Signed At" value={agreement.signature.signed_at ? new Date(agreement.signature.signed_at).toLocaleString() : null} />
                <InfoRow label="IP Address" value={agreement.signature.ip_address} />
                <InfoRow label="User Agent" value={agreement.signature.user_agent} />
                <InfoRow label="Signature Type" value={agreement.signature.signature_type} />
              </div>
            ) : (
              <p className="text-sm text-slate-400 italic">No signature recorded for this agreement.</p>
            )}
          </SectionCard>
        </div>

        <SectionCard title="Approval Notes" icon={<FaInfoCircle className="h-4 w-4" />}>
          <p className="text-sm text-slate-700">{agreement.approval_notes || <span className="text-slate-400 italic">No approval notes.</span>}</p>
        </SectionCard>

        {agreement.schedule && agreement.schedule.length > 0 && (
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
                  {agreement.schedule.map((item: any, idx: number) => (
                    <tr key={idx} className="hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-3 text-slate-600">{item.installment_number}</td>
                      <td className="px-4 py-3 text-slate-600">{item.due_date ? new Date(item.due_date).toLocaleDateString() : "TBD"}</td>
                      <td className="px-4 py-3 font-semibold text-slate-900">${Number(item.amount_due).toLocaleString()}</td>
                      <td className="px-4 py-3 text-slate-600">${Number(item.principal_due).toLocaleString()}</td>
                      <td className="px-4 py-3 text-slate-600">${Number(item.interest_due).toLocaleString()}</td>
                      <td className="px-4 py-3 text-slate-600">${Number(item.late_fee || 0).toLocaleString()}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                          item.status === "paid" ? "bg-emerald-50 text-emerald-700" :
                          item.status === "late" ? "bg-red-50 text-red-700" :
                          item.status === "defaulted" ? "bg-red-50 text-red-700" :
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

        <SectionCard title="Metadata" icon={<FaClock className="h-4 w-4" />}>
          <div className="grid grid-cols-2 gap-4">
            <InfoRow label="Created At" value={agreement.created_at ? new Date(agreement.created_at).toLocaleString() : null} />
            <InfoRow label="Updated At" value={agreement.updated_at ? new Date(agreement.updated_at).toLocaleString() : null} />
            <InfoRow label="Application ID" value={`#${agreement.application_id}`} />
            <InfoRow label="User ID" value={agreement.user_id} />
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
