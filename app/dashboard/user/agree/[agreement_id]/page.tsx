"use client";

import { useEffect, useState } from "react";
import { useParams, useSearchParams, useRouter } from "next/navigation";
import { getSignatureStatus, getAgreementDetails, signAgreement } from "@/lib/actions/loan";
import SignaturePad, { SignatureType } from "@/components/loan/SignaturePad";
import { FaCheckCircle, FaTimesCircle, FaDownload, FaHome, FaClock, FaFileSignature, FaSpinner, FaHourglassHalf } from "react-icons/fa";

type PageState = "loading" | "pending" | "signed" | "error" | "submitting" | "success";

interface StatusData {
  is_signed?: boolean;
  signing_status?: string;
  signed_by?: string;
  signed_at?: string;
  amount?: number;
  amount_requested?: number;
  duration?: number;
  duration_requested?: number;
  interest_rate?: number;
  monthly_payment?: number;
  total_repayment?: number;
  disbursement_date?: string;
  first_payment_date?: string;
}

export default function AgreementSigningPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();

  const rawId = params?.agreement_id;
  const agreementId = Number(rawId);
  const token = searchParams?.get("token") || "";

  const [pageState, setPageState] = useState<PageState>(() => {
    if (!rawId || isNaN(agreementId)) return "error";
    return "loading";
  });
  const [statusData, setStatusData] = useState<StatusData | null>(null);
  const [errorMsg, setErrorMsg] = useState(() => {
    if (!rawId || isNaN(agreementId)) return "Invalid agreement ID.";
    return "";
  });

  const [signatureType, setSignatureType] = useState<SignatureType>("draw");
  const [typedName, setTypedName] = useState("");
  const [drawnDataUrl, setDrawnDataUrl] = useState<string | null>(null);
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  const [countdown, setCountdown] = useState(10);

  useEffect(() => {
    if (!agreementId || isNaN(agreementId)) return;

    Promise.all([
      getSignatureStatus(agreementId),
      getAgreementDetails(agreementId).catch(() => ({ success: false as const, data: null })),
    ]).then(([sigRes, agrRes]) => {
      if (!sigRes.success) {
        setPageState("error");
        setErrorMsg(sigRes.message || "Failed to load agreement.");
        return;
      }

      const data: StatusData = {
        ...sigRes.data,
        ...(agrRes.success && agrRes.data ? agrRes.data : {}),
      };
      setStatusData(data);

      if (data.is_signed) {
        setPageState("signed");
      } else if (data.signing_status === "expired") {
        setPageState("error");
        setErrorMsg("This signing link has expired. Please request a new one.");
      } else {
        setPageState("pending");
      }
    });
  }, [agreementId]);

  useEffect(() => {
    if (pageState !== "success") return;
    if (countdown <= 0) {
      router.push("/dashboard");
      return;
    }
    const t = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [pageState, countdown, router]);

  const getSignedName = (): string => {
    if (signatureType === "draw") return "Signed electronically";
    if (signatureType === "typed") return typedName.trim();
    return statusData?.signed_by || "Agreed electronically";
  };

  const isValid = (): boolean => {
    if (!agreedToTerms) return false;
    if (signatureType === "draw") return !!drawnDataUrl;
    if (signatureType === "typed") return typedName.trim().split(/\s+/).length >= 2 && typedName.trim().length >= 3;
    return true;
  };

  const handleSubmit = async () => {
    if (!isValid()) return;

    const name = getSignedName();

    setPageState("submitting");

    try {
      const res = await signAgreement(agreementId, {
        signed_name: name,
        agreed_to_terms: true,
      });

      if (res.success) {
        setPageState("success");
      } else {
        setPageState("pending");
        setErrorMsg(res.message || "Failed to sign agreement.");
      }
    } catch {
      setPageState("pending");
      setErrorMsg("Network error. Please try again.");
    }
  };

  // Function used to download the signed agreement form on pdf format

  const handleDownload = () => {
    window.open(`/api/agreements/${agreementId}/download`, "_blank");
  };

  const renderHeader = () => (
    <div className="text-center space-y-2">
      <div className="mx-auto w-16 h-16 rounded-full bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center">
        <FaFileSignature className="h-7 w-7 text-blue-600 dark:text-blue-400" />
      </div>
      <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Sign Loan Agreement</h1>
      <p className="text-sm text-slate-500 dark:text-slate-400">
        Agreement #{agreementId}
      </p>
    </div>
  );

  const renderLoading = () => (
    <div className="flex-1 p-6 flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600 mx-auto mb-4" />
        <p className="text-slate-500">Loading agreement...</p>
      </div>
    </div>
  );

  const renderSigned = () => (
    <div className="flex-1 p-4 md:p-8 bg-slate-50 dark:bg-slate-950">
      <div className="max-w-lg mx-auto space-y-6">
        {renderHeader()}
        <div className="p-8 rounded-2xl border border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-900/20 text-center space-y-3">
          <FaCheckCircle className="mx-auto h-12 w-12 text-green-500" />
          <h2 className="text-xl font-bold text-green-800 dark:text-green-300">Agreement Already Signed</h2>
          <p className="text-sm text-green-700 dark:text-green-400">
            This agreement was signed{statusData?.signed_by ? ` by ${statusData.signed_by}` : ""}
            {statusData?.signed_at ? ` on ${new Date(statusData.signed_at).toLocaleDateString()}` : ""}.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
            <button
              onClick={handleDownload}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-medium bg-blue-600 text-white hover:bg-blue-700 transition-colors shadow-sm"
            >
              <FaDownload className="h-4 w-4" /> Download Signed Copy
            </button>
            <button
              onClick={() => router.push("/dashboard")}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              <FaHome className="h-4 w-4" /> Go to Dashboard
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  const renderError = () => (
    <div className="flex-1 p-4 md:p-8 bg-slate-50 dark:bg-slate-950">
      <div className="max-w-lg mx-auto space-y-6">
        {renderHeader()}
        <div className="p-8 rounded-2xl border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 text-center space-y-3">
          <FaTimesCircle className="mx-auto h-12 w-12 text-red-500" />
          <h2 className="text-xl font-bold text-red-800 dark:text-red-300">Unable to Process</h2>
          <p className="text-sm text-red-700 dark:text-red-400">{errorMsg}</p>
          <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
            <button
              onClick={() => router.push("/dashboard")}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-medium bg-slate-900 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100 transition-colors"
            >
              <FaHome className="h-4 w-4" /> Go to Dashboard
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  const renderSuccess = () => (
    <div className="flex-1 p-4 md:p-8 bg-slate-50 dark:bg-slate-950">
      <div className="max-w-lg mx-auto space-y-6">
        {renderHeader()}
        <div className="p-8 rounded-2xl border border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-900/20 text-center space-y-4">
          <div className="mx-auto w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/40 flex items-center justify-center">
            <FaCheckCircle className="h-8 w-8 text-green-600 dark:text-green-400" />
          </div>
          <h2 className="text-xl font-bold text-green-800 dark:text-green-300">Agreement Signed Successfully!</h2>
          <p className="text-sm text-green-700 dark:text-green-400">
            Your loan agreement has been electronically signed. You can download a signed copy below.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
            <button
              onClick={handleDownload}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-medium bg-blue-600 text-white hover:bg-blue-700 transition-colors shadow-sm"
            >
              <FaDownload className="h-4 w-4" /> Download Signed Agreement
            </button>
            <button
              onClick={() => router.push("/dashboard")}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              <FaHome className="h-4 w-4" /> Go to Dashboard
            </button>
          </div>
          <p className="text-sm text-green-600 dark:text-green-500 flex items-center justify-center gap-1.5">
            <FaClock className="h-3 w-3" /> Redirecting to dashboard in {countdown}s
          </p>
        </div>
      </div>
    </div>
  );

  const renderPending = () => (
    <div className="flex-1 p-4 md:p-8 bg-slate-50 dark:bg-slate-950">
      <div className="max-w-3xl mx-auto space-y-6">
        {renderHeader()}

        <div className="flex items-center justify-center gap-2 text-sm text-slate-500 dark:text-slate-400">
          <FaHourglassHalf className="h-4 w-4 text-yellow-500" />
          <span>Status: <span className="font-medium text-yellow-600 dark:text-yellow-400 capitalize">{statusData?.signing_status || "pending"}</span></span>
        </div>

        <div className="glass-panel rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800">
            <h3 className="font-semibold text-slate-900 dark:text-white">Agreement Summary</h3>
          </div>
          <div className="p-6 grid grid-cols-2 gap-4">
            {([
              ["Agreement ID", `#${agreementId}`],
              ["Amount", statusData?.amount != null ? `$${Number(statusData.amount).toLocaleString()}` : statusData?.amount_requested != null ? `$${Number(statusData.amount_requested).toLocaleString()}` : "—"],
              ["Interest Rate", statusData?.interest_rate != null ? `${statusData.interest_rate}%` : "—"],
              ["Monthly Payment", statusData?.monthly_payment != null ? `$${Number(statusData.monthly_payment).toLocaleString()}` : "—"],
              ["Total Repayment", statusData?.total_repayment != null ? `$${Number(statusData.total_repayment).toLocaleString()}` : "—"],
              
              ["Duration", statusData?.duration != null ? `${statusData.duration} months` : statusData?.duration_requested != null ? `${statusData.duration_requested} months` : "—"],
              ["Disbursement Date", statusData?.disbursement_date ? new Date(statusData.disbursement_date).toLocaleDateString() : "—"],
              
              ["First Payment Date", statusData?.first_payment_date ? new Date(statusData.first_payment_date).toLocaleDateString() : "—"],
            ] as const).map(([label, value]) => (
              <div key={label} className="flex flex-col gap-0.5">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">{label}</span>
                <span className="text-sm font-semibold text-slate-900 dark:text-white">{value}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-panel rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800">
            <h3 className="font-semibold text-slate-900 dark:text-white">Terms &amp; Conditions</h3>
          </div>
          <div className="p-6 space-y-4">
            <div className="max-h-48 overflow-y-auto p-4 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900/50 text-sm text-slate-600 dark:text-slate-400 space-y-3">
              <p><strong>1. Loan Agreement</strong></p>
              <p>By signing this agreement, you agree to repay the loan amount plus applicable interest according to the repayment schedule.</p>
              <p><strong>2. Interest and Fees</strong></p>
              <p>Interest is calculated at the rate specified in the agreement summary above. Late payments may incur additional fees.</p>
              <p><strong>3. Repayment</strong></p>
              <p>Monthly payments are due on the dates specified in the repayment schedule. Failure to make timely payments may result in additional charges and impact your credit standing.</p>
              <p><strong>4. Default</strong></p>
              <p>If you fail to meet the repayment obligations, the lender reserves the right to take legal action to recover the outstanding amount.</p>
              <p><strong>5. Governing Law</strong></p>
              <p>This agreement shall be governed by and construed in accordance with applicable laws.</p>
            </div>

            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={agreedToTerms}
                onChange={(e) => setAgreedToTerms(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 dark:border-slate-600 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm text-slate-700 dark:text-slate-300">
                I have read and agree to the terms and conditions outlined above.
              </span>
            </label>
          </div>
        </div>

        <div className="glass-panel rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800">
            <h3 className="font-semibold text-slate-900 dark:text-white">Your Signature</h3>
          </div>
          <div className="p-6 space-y-4">
            <SignaturePad
              signatureType={signatureType}
              onTypeChange={setSignatureType}
              typedName={typedName}
              onTypedNameChange={setTypedName}
              onDrawnDataChange={setDrawnDataUrl}
              disabled={!agreedToTerms}
            />
          </div>
        </div>

        {errorMsg && (
          <div className="p-4 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-sm text-red-700 dark:text-red-400 flex items-start gap-3">
            <FaTimesCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <button
          onClick={handleSubmit}
          disabled={!isValid()}
          className="w-full inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl font-semibold text-base bg-blue-600 text-white hover:bg-blue-700 disabled:bg-slate-300 dark:disabled:bg-slate-700 disabled:text-slate-500 dark:disabled:text-slate-400 transition-colors shadow-sm disabled:cursor-not-allowed"
        >
          {pageState === "submitting" ? (
            <><FaSpinner className="animate-spin h-4 w-4" /> Processing Signature...</>
          ) : (
            <><FaFileSignature className="h-4 w-4" /> Sign &amp; Submit Agreement</>
          )}
        </button>
      </div>
    </div>
  );

  if (pageState === "loading") return renderLoading();
  if (pageState === "signed") return renderSigned();
  if (pageState === "error") return renderError();
  if (pageState === "success") return renderSuccess();
  return renderPending();
}
