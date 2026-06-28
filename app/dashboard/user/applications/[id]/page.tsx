"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { getApplicationDetails } from "@/lib/actions/loan";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { LoadingState, ErrorState } from "@/components/ui/AsyncState";
import { redirectIfUnauthorized } from "@/lib/utils/authRedirect";
import {
  FaArrowLeft, FaPrint, FaCheck, FaTimes, FaClock, FaFileAlt,
  FaMoneyBillWave, FaUser, FaMapMarkerAlt, FaBriefcase, FaPiggyBank,
  FaFileSignature, FaUserFriends, FaFileUpload, FaChevronRight,
  FaChevronLeft, FaExpand,
} from "react-icons/fa";

interface ApplicationData {
  [key: string]: any;
}

const documentFields: { label: string; key: string }[] = [
  { label: "National ID", key: "national_id_document_path" },
  { label: "Proof of Address", key: "proof_of_address_path" },
  { label: "Salary Slip", key: "salary_slip_path" },
  { label: "Business License", key: "business_license_path" },
  { label: "Bank Statement", key: "bank_statement_path" },
  { label: "Collateral Document", key: "collateral_document_path" },
];

function InfoRow({ label, value }: { label: string; value: any }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">{label}</span>
      <span className="text-sm text-slate-900 dark:text-slate-200">{value ?? <span className="text-slate-400 italic">N/A</span>}</span>
    </div>
  );
}

function SectionCard({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="glass-panel rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden print:break-inside-avoid">
      <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center gap-3">
        <div className="p-2 rounded-lg bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400">
          {icon}
        </div>
        <h3 className="font-semibold text-slate-900 dark:text-white">{title}</h3>
      </div>
      <div className="p-6">
        {children}
      </div>
    </div>
  );
}

function Timeline({ app }: { app: ApplicationData }) {
  const events: { date: string | null; label: string; icon: React.ReactNode; active: boolean }[] = [
    { date: app.created_at, label: "Draft Created", icon: <FaFileAlt className="h-3 w-3" />, active: true },
    { date: app.submitted_at, label: "Submitted for Review", icon: <FaClock className="h-3 w-3" />, active: !!app.submitted_at },
    { date: app.reviewed_at, label: app.status === "rejected" ? "Rejected" : "Reviewed", icon: app.status === "rejected" ? <FaTimes className="h-3 w-3" /> : <FaCheck className="h-3 w-3" />, active: !!app.reviewed_at },
  ];

  return (
    <div className="space-y-0">
      {events.map((ev, i) => (
        <div key={i} className="flex gap-4">
          <div className="flex flex-col items-center">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 ${
              ev.active
                ? "bg-blue-600 border-blue-600 text-white"
                : "bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-400"
            }`}>
              {ev.icon}
            </div>
            {i < events.length - 1 && (
              <div className={`w-0.5 flex-1 min-h-[2rem] ${ev.active ? "bg-blue-200 dark:bg-blue-800" : "bg-slate-200 dark:bg-slate-800"}`} />
            )}
          </div>
          <div className={`pb-6 ${i < events.length - 1 ? "" : ""}`}>
            <p className={`text-sm font-medium ${ev.active ? "text-slate-900 dark:text-white" : "text-slate-400"}`}>
              {ev.label}
            </p>
            {ev.date && (
              <p className="text-xs text-slate-500 mt-0.5">
                {new Date(ev.date).toLocaleString()}
              </p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

function DocumentPreview({ docs }: { docs: { label: string; url: string }[] }) {
  const [previewIdx, setPreviewIdx] = useState<number | null>(null);

  if (docs.length === 0) return <p className="text-sm text-slate-400 italic">No documents uploaded.</p>;

  return (
    <>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {docs.map((doc, i) => {
          const isImage = /\.(jpg|jpeg|png|gif|webp|bmp)$/i.test(doc.url);
          return (
            <button
              key={doc.label}
              onClick={() => setPreviewIdx(i)}
              className="group relative flex flex-col items-center gap-2 p-3 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900/50 hover:border-blue-400 dark:hover:border-blue-600 transition-colors text-left"
            >
              {isImage ? (
                <img src={doc.url} alt={doc.label} className="h-24 w-full object-cover rounded-lg" />
              ) : (
                <div className="h-24 w-full flex items-center justify-center rounded-lg bg-blue-50 dark:bg-blue-900/30">
                  <FaFileAlt className="h-8 w-8 text-blue-500" />
                </div>
              )}
              <div className="w-full flex items-center justify-between gap-2">
                <span className="text-xs text-slate-600 dark:text-slate-400 truncate">{doc.label}</span>
                <FaExpand className="h-3 w-3 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" />
              </div>
            </button>
          );
        })}
      </div>

      {previewIdx !== null && docs[previewIdx] && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onClick={() => setPreviewIdx(null)}>
          <div className="relative max-w-3xl w-full max-h-[90vh] bg-white dark:bg-slate-900 rounded-2xl shadow-2xl flex flex-col" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{docs[previewIdx].label}</h3>
              <button onClick={() => setPreviewIdx(null)} className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500">
                <FaTimes className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-auto p-6 flex items-center justify-center bg-slate-100 dark:bg-slate-950">
              {/\.(jpg|jpeg|png|gif|webp|bmp)$/i.test(docs[previewIdx].url) ? (
                <img src={docs[previewIdx].url} alt={docs[previewIdx].label} className="max-w-full max-h-[65vh] object-contain rounded-lg" />
              ) : (
                <iframe src={docs[previewIdx].url} className="w-full h-[65vh] rounded-lg" title={docs[previewIdx].label} />
              )}
            </div>
            {docs.length > 1 && (
              <div className="flex items-center justify-between px-6 py-4 border-t border-slate-200 dark:border-slate-800">
                <button
                  onClick={() => setPreviewIdx((i) => Math.max(0, i! - 1))}
                  disabled={previewIdx === 0}
                  className="px-4 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40 flex items-center gap-2"
                >
                  <FaChevronLeft className="h-3 w-3" /> Previous
                </button>
                <span className="text-sm text-slate-500">{previewIdx + 1} / {docs.length}</span>
                <button
                  onClick={() => setPreviewIdx((i) => Math.min(docs.length - 1, i! + 1))}
                  disabled={previewIdx === docs.length - 1}
                  className="px-4 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40 flex items-center gap-2"
                >
                  Next <FaChevronRight className="h-3 w-3" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}

export default function ApplicationDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [app, setApp] = useState<ApplicationData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const id = params?.id as string;
    if (!id) return;

    getApplicationDetails(id).then((res) => {
      if (redirectIfUnauthorized(res, router)) return;
      if (res.success && res.data) {
        setApp(res.data);
      } else {
        setError(res.message || "Failed to load application.");
      }
      setLoading(false);
    });
  }, [params?.id, router]);

  if (loading) {
    return <LoadingState message="Loading application..." />;
  }

  if (error || !app) {
    return (
      <ErrorState
        message={error || "The application could not be found."}
        action={
          <button onClick={() => router.back()} className="px-6 py-3 rounded-lg font-medium bg-blue-600 text-white hover:bg-blue-700 transition-colors">
            Go Back
          </button>
        }
      />
    );
  }

  const statusKey = (app.status || "draft").toLowerCase();
  const uploadedDocs = documentFields
    .map((f) => ({ label: f.label, url: app[f.key] }))
    .filter((d) => d.url);

  const showEmployment = app.employment_status === "employed";
  const showSelfEmployed = app.employment_status === "self_employed";

  return (
    <div className="flex-1 p-4 md:p-8 bg-slate-50 dark:bg-slate-950">
      <div className="max-w-5xl mx-auto space-y-6" id="application-detail-content">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:pb-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.back()}
              className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:border-slate-300 dark:hover:border-slate-700 transition-colors shadow-sm"
            >
              <FaArrowLeft className="h-4 w-4" />
            </button>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Application #{app.application_id}</h1>
                <StatusBadge status={app.status} />
              </div>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                Submitted {app.submitted_at ? new Date(app.submitted_at).toLocaleDateString() : "Not yet"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 print:hidden">
            {(statusKey === "approved" || statusKey === "disbursed") && (
              <Link
                href={`/dashboard/user/loans/${app.agreement_id || app.application_id}`}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium bg-emerald-600 text-white hover:bg-emerald-700 transition-colors shadow-sm"
              >
                <FaFileSignature className="h-4 w-4" /> Active Loan Dashboard
              </Link>
            )}
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium bg-blue-600 text-white hover:bg-blue-700 transition-colors shadow-sm"
            >
              <FaPrint className="h-4 w-4" /> Printable Version
            </button>
          </div>
        </div>

        {/* Rejection Reason */}
        {app.status === "rejected" && app.rejection_reason && (
          <div className="p-4 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 flex items-start gap-3">
            <FaTimes className="h-5 w-5 text-red-500 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-sm font-semibold text-red-800 dark:text-red-300">Application Rejected</p>
              <p className="text-sm text-red-700 dark:text-red-400 mt-1">{app.rejection_reason}</p>
              {app.review_notes && (
                <p className="text-sm text-red-600 dark:text-red-500 mt-1 italic">Notes: {app.review_notes}</p>
              )}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Personal Info */}
            <SectionCard title="Personal Information" icon={<FaUser className="h-4 w-4" />}>
              <div className="grid grid-cols-2 gap-4">
                <InfoRow label="Full Name" value={app.full_name} />
                <InfoRow label="National ID" value={app.national_id} />
                <InfoRow label="Gender" value={app.gender} />
                <InfoRow label="Date of Birth" value={app.date_of_birth} />
                <InfoRow label="Marital Status" value={app.marital_status} />
                <InfoRow label="Dependents" value={app.number_of_dependents} />
                <InfoRow label="Phone Number" value={app.phone_number} />
                <InfoRow label="Email" value={app.email_address} />
              </div>
            </SectionCard>

            {/* Address */}
            <SectionCard title="Address" icon={<FaMapMarkerAlt className="h-4 w-4" />}>
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <InfoRow label="Residential Address" value={app.residential_address} />
                </div>
                <InfoRow label="City" value={app.city} />
                <InfoRow label="Country" value={app.country} />
                <InfoRow label="GPS Location" value={app.gps_location} />
              </div>
            </SectionCard>

            {/* Employment */}
            <SectionCard title="Employment Information" icon={<FaBriefcase className="h-4 w-4" />}>
              <div className="space-y-4">
                <InfoRow label="Employment Status" value={app.employment_status ? app.employment_status.replace(/_/g, " ").replace(/\b\w/g, (c: string) => c.toUpperCase()) : "N/A"} />
                {showEmployment && (
                  <div className="grid grid-cols-2 gap-4">
                    <InfoRow label="Employer" value={app.employer_name} />
                    <InfoRow label="Job Title" value={app.job_title} />
                    <InfoRow label="Monthly Salary" value={app.monthly_salary != null ? `$${app.monthly_salary.toLocaleString()}` : null} />
                    <InfoRow label="Years Employed" value={app.length_of_employment_years} />
                  </div>
                )}
                {showSelfEmployed && (
                  <div className="grid grid-cols-2 gap-4">
                    <InfoRow label="Business Name" value={app.business_name} />
                    <InfoRow label="Business Type" value={app.business_type} />
                    <InfoRow label="Monthly Income" value={app.monthly_business_income != null ? `$${app.monthly_business_income.toLocaleString()}` : null} />
                    <InfoRow label="Years in Business" value={app.years_in_business} />
                  </div>
                )}
              </div>
            </SectionCard>

            {/* Financial */}
            <SectionCard title="Financial Information" icon={<FaPiggyBank className="h-4 w-4" />}>
              <div className="grid grid-cols-2 gap-4">
                <InfoRow label="Monthly Income" value={app.monthly_income != null ? `$${app.monthly_income.toLocaleString()}` : null} />
                <InfoRow label="Monthly Expenses" value={app.monthly_expenses != null ? `$${app.monthly_expenses.toLocaleString()}` : null} />
                <InfoRow label="Other Income Sources" value={app.other_income_sources} />
                <InfoRow label="Other Income Amount" value={app.other_income_amount != null ? `$${app.other_income_amount.toLocaleString()}` : null} />
                <InfoRow label="Savings Balance" value={app.savings_balance != null ? `$${app.savings_balance.toLocaleString()}` : null} />
                <InfoRow label="Has Existing Loans" value={app.has_existing_loans ? "Yes" : "No"} />
                {app.has_existing_loans && <div className="col-span-2"><InfoRow label="Existing Loan Details" value={app.existing_loan_details} /></div>}
                <InfoRow label="Bank Name" value={app.bank_name} />
                <InfoRow label="Account Number" value={app.bank_account_number} />
              </div>
            </SectionCard>

            {/* Loan Details */}
            <SectionCard title="Loan Details" icon={<FaMoneyBillWave className="h-4 w-4" />}>
              <div className="grid grid-cols-2 gap-4">
                <InfoRow label="Amount Requested" value={app.amount_requested != null ? `$${app.amount_requested.toLocaleString()}` : null} />
                <InfoRow label="Duration" value={app.duration_requested ? `${app.duration_requested} months` : null} />
                <div className="col-span-2"><InfoRow label="Loan Purpose" value={app.loan_purpose} /></div>
                <InfoRow label="Repayment Method" value={app.preferred_repayment_method} />
                <InfoRow label="Has Collateral" value={app.has_collateral ? "Yes" : "No"} />
                {app.has_collateral && <div className="col-span-2"><InfoRow label="Collateral Description" value={app.collateral_description} /></div>}
              </div>
            </SectionCard>

            {/* Guarantor */}
            {app.has_guarantor && (
              <SectionCard title="Guarantor Information" icon={<FaUserFriends className="h-4 w-4" />}>
                <div className="grid grid-cols-2 gap-4">
                  <InfoRow label="Name" value={app.guarantor_name} />
                  <InfoRow label="Relationship" value={app.guarantor_relationship} />
                  <InfoRow label="Phone" value={app.guarantor_phone} />
                  <InfoRow label="Occupation" value={app.guarantor_occupation} />
                  <div className="col-span-2"><InfoRow label="Address" value={app.guarantor_address} /></div>
                  <InfoRow label="ID Number" value={app.guarantor_id_number} />
                </div>
              </SectionCard>
            )}

            {/* Documents */}
            <SectionCard title="Uploaded Documents" icon={<FaFileUpload className="h-4 w-4" />}>
              <DocumentPreview docs={uploadedDocs} />
            </SectionCard>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Status & Timeline */}
            <div className="glass-panel rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800">
                <h3 className="font-semibold text-slate-900 dark:text-white">Application Timeline</h3>
              </div>
              <div className="p-6">
                <Timeline app={app} />
              </div>
            </div>

            {/* Quick Summary */}
            <div className="glass-panel rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800">
                <h3 className="font-semibold text-slate-900 dark:text-white">Summary</h3>
              </div>
              <div className="p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">Status</span>
                  <StatusBadge status={app.status} />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">Amount</span>
                  <span className="text-sm font-semibold text-slate-900 dark:text-white">${app.amount_requested?.toLocaleString() || "0"}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">Duration</span>
                  <span className="text-sm text-slate-900 dark:text-white">{app.duration_requested ? `${app.duration_requested} months` : "N/A"}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">Documents</span>
                  <span className="text-sm text-slate-900 dark:text-white">{uploadedDocs.length} uploaded</span>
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
          .print\\:break-inside-avoid { break-inside: avoid; }
          .print\\:pb-4 { padding-bottom: 1rem; }
          #application-detail-content { max-width: 100% !important; }
        }
      `}</style>
    </div>
  );
}
