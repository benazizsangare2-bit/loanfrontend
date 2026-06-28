"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { getAgreementDocument, getSignatureStatus } from "@/lib/actions/loan";
import { redirectIfUnauthorized } from "@/lib/utils/authRedirect";
import { LoadingState, ErrorState } from "@/components/ui/AsyncState";
import {
  FaArrowLeft, FaPrint, FaDownload, FaCheckCircle, FaTimesCircle,
  FaSpinner
} from "react-icons/fa";

export default function AgreementViewPage() {
  const params = useParams();
  const router = useRouter();
  const agreementId = Number(params?.agreement_id);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [doc, setDoc] = useState<any>(null);
  const [sig, setSig] = useState<any>(null);

  useEffect(() => {
    if (!agreementId || isNaN(agreementId)) {
      setError("Invalid agreement ID.");
      setLoading(false);
      return;
    }

    const load = async () => {
      const docRes: any = await getAgreementDocument(agreementId);
      if (redirectIfUnauthorized(docRes, router)) return;
      const sigRes: any = await getSignatureStatus(agreementId);
      if (!docRes.success) {
        setError(docRes.message || "Failed to load agreement.");
        setLoading(false);
        return;
      }
      setDoc(docRes.data);
      setSig(sigRes.success ? sigRes.data : null);
      setLoading(false);
    };
    load();
  }, [agreementId]);

  const handlePrint = () => window.print();
  const handleDownload = () => {
    window.open(`/api/agreements/${agreementId}/download`, "_blank");
  };

  if (loading) {
    return <LoadingState message="Loading agreement..." />;
  }

  if (error || !doc) {
    return (
      <ErrorState
        message={error || "Agreement not found."}
        action={
          <button onClick={() => router.back()} className="px-6 py-3 rounded-lg font-medium bg-blue-600 text-white hover:bg-blue-700 transition-colors">
            Go Back
          </button>
        }
      />
    );
  }

  const isSigned = doc.is_signed || sig?.is_signed;
  const signature = doc.signature || sig;

  return (
    <div className="flex-1 p-4 md:p-8 bg-slate-50 dark:bg-slate-950 min-h-screen">
      <div className="max-w-4xl mx-auto space-y-6" id="agreement-view-content">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
          <div className="flex items-center gap-4">
            <button onClick={() => router.back()} className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors shadow-sm">
              <FaArrowLeft className="h-4 w-4" />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Loan Agreement #{agreementId}</h1>
              <p className="text-sm text-slate-500 dark:text-slate-400">Signed agreement - Read only view</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={handlePrint} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors shadow-sm">
              <FaPrint className="h-4 w-4" /> Print
            </button>
            {isSigned && (
              <button onClick={handleDownload} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium bg-blue-600 text-white hover:bg-blue-700 transition-colors shadow-sm">
                <FaDownload className="h-4 w-4" /> Download
              </button>
            )}
          </div>
        </div>

        {/* Signature Status Banner */}
        {isSigned ? (
          <div className="p-4 rounded-xl border border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-950/20 flex items-start gap-3 print:bg-green-50">
            <FaCheckCircle className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-semibold text-sm text-green-800 dark:text-green-300">Electronically Signed</p>
              <p className="text-xs text-green-700 dark:text-green-400 mt-1">
                Signed by {signature?.signed_name || doc.client_name || "Client"}
                {signature?.signed_at ? ` on ${new Date(signature.signed_at).toLocaleString()}` : ""}
                {signature?.ip_address ? ` from IP ${signature.ip_address}` : ""}
              </p>
            </div>
          </div>
        ) : (
          <div className="p-4 rounded-xl border border-yellow-200 dark:border-yellow-800 bg-yellow-50 dark:bg-yellow-950/20 flex items-start gap-3">
            <FaTimesCircle className="h-5 w-5 text-yellow-500 mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-semibold text-sm text-yellow-800 dark:text-yellow-300">Not Yet Signed</p>
              <p className="text-xs text-yellow-700 dark:text-yellow-400 mt-1">
                This agreement has not been signed yet.
              </p>
            </div>
          </div>
        )}

        {/* Agreement Document */}
        <div className="glass-panel rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
          <div className="px-8 py-6 border-b border-slate-100 dark:border-slate-800 text-center">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">LOAN AGREEMENT</h2>
            <p className="text-sm text-slate-500 mt-1">Agreement #{agreementId}</p>
          </div>

          <div className="p-8 space-y-8">
            {/* Parties */}
            <div className="grid grid-cols-2 gap-6">
              <div>
                <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Lender</h4>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">Julien Financial Services</p>
              </div>
              <div>
                <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Borrower</h4>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">{doc.client_name || "N/A"}</p>
                {doc.client_email && <p className="text-xs text-slate-500">{doc.client_email}</p>}
                {doc.client_phone && <p className="text-xs text-slate-500">{doc.client_phone}</p>}
              </div>
            </div>

            {/* Terms */}
            <div>
              <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Loan Terms</h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                  <p className="text-xs text-slate-500 dark:text-slate-400">Approved Amount</p>
                  <p className="text-lg font-bold text-slate-900 dark:text-white">${Number(doc.approved_amount || 0).toLocaleString()}</p>
                </div>
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                  <p className="text-xs text-slate-500 dark:text-slate-400">Interest Rate</p>
                  <p className="text-lg font-bold text-slate-900 dark:text-white">{doc.interest_rate || 0}%</p>
                </div>
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                  <p className="text-xs text-slate-500 dark:text-slate-400">Monthly Payment</p>
                  <p className="text-lg font-bold text-slate-900 dark:text-white">${Number(doc.monthly_payment || 0).toLocaleString()}</p>
                </div>
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                  <p className="text-xs text-slate-500 dark:text-slate-400">Total Repayment</p>
                  <p className="text-lg font-bold text-slate-900 dark:text-white">${Number(doc.total_repayment || 0).toLocaleString()}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-4">
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                  <p className="text-xs text-slate-500 dark:text-slate-400">Duration</p>
                  <p className="text-lg font-bold text-slate-900 dark:text-white">{doc.duration_months || 0} months</p>
                </div>
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                  <p className="text-xs text-slate-500 dark:text-slate-400">Approval Date</p>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">{doc.approval_date ? new Date(doc.approval_date).toLocaleDateString() : "N/A"}</p>
                </div>
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                  <p className="text-xs text-slate-500 dark:text-slate-400">Disbursement Date</p>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">{doc.disbursement_date ? new Date(doc.disbursement_date).toLocaleDateString() : "Pending"}</p>
                </div>
              </div>
            </div>

            {/* Terms & Conditions */}
            <div>
              <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Terms &amp; Conditions</h4>
              <div className="p-4 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900/50 text-sm text-slate-600 dark:text-slate-400 space-y-3">
                <p><strong>1. Loan Agreement</strong></p>
                <p>The Borrower agrees to repay the loan amount of ${Number(doc.approved_amount || 0).toLocaleString()} plus applicable interest at the rate of {doc.interest_rate || 0}% per annum, according to the repayment schedule.</p>
                <p><strong>2. Repayment</strong></p>
                <p>Monthly installments of ${Number(doc.monthly_payment || 0).toLocaleString()} are due on the dates specified in the repayment schedule. The total repayment amount is ${Number(doc.total_repayment || 0).toLocaleString()} over {doc.duration_months || 0} months.</p>
                <p><strong>3. Late Payment</strong></p>
                <p>Late payments may incur additional fees as determined by the lender&apos;s late fee policy.</p>
                <p><strong>4. Default</strong></p>
                <p>Failure to meet repayment obligations may result in legal action to recover the outstanding amount.</p>
                <p><strong>5. Governing Law</strong></p>
                <p>This agreement shall be governed by and construed in accordance with applicable laws.</p>
              </div>
            </div>

            {/* Signature Block */}
            <div className="border-t border-slate-200 dark:border-slate-700 pt-6">
              <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4">Signatures</h4>
              <div className="grid grid-cols-2 gap-8">
                <div className="space-y-2">
                  <p className="text-xs text-slate-500 uppercase">Lender</p>
                  <div className="h-16 border-b border-slate-300 dark:border-slate-600" />
                  <p className="text-sm font-medium text-slate-900 dark:text-white">Julien Financial Services</p>
                  <p className="text-xs text-slate-500">{doc.approval_date ? new Date(doc.approval_date).toLocaleDateString() : ""}</p>
                </div>
                <div className="space-y-2">
                  <p className="text-xs text-slate-500 uppercase">Borrower</p>
                  {isSigned ? (
                    <>
                      <div className="h-16 border-b border-slate-300 dark:border-slate-600 flex items-end pb-1">
                        <p className="text-lg font-script text-slate-900 dark:text-white">{signature?.signed_name || doc.client_name}</p>
                      </div>
                      <p className="text-sm font-medium text-slate-900 dark:text-white">{doc.client_name}</p>
                      <p className="text-xs text-slate-500">
                        Signed electronically on {signature?.signed_at ? new Date(signature.signed_at).toLocaleString() : "N/A"}
                      </p>
                    </>
                  ) : (
                    <>
                      <div className="h-16 border-b border-slate-300 dark:border-slate-600" />
                      <p className="text-sm text-slate-400 italic">Not yet signed</p>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx global>{`
        @media print {
          body { background: white !important; }
          .print\\:hidden { display: none !important; }
          #agreement-view-content { max-width: 100% !important; }
        }
      `}</style>
    </div>
  );
}
