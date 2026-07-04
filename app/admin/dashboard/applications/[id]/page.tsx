"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  getAdminApplicationDetails,
  approveApplication,
  rejectApplication,
  markUnderReview,
  updateApplicationAdmin,
  getCurrentStaff,
} from "@/lib/actions/admin";
import { redirectIfUnauthorized } from "@/lib/utils/authRedirect";
import {
  FaArrowLeft, FaCheck, FaTimes, FaSpinner, FaExclamationTriangle,
  FaRegCheckCircle, FaUser, FaMapMarkerAlt, FaBriefcase, FaPiggyBank,
  FaMoneyBillWave, FaUserFriends, FaFileUpload, FaEdit, FaSave, FaBan,
  FaFileAlt, FaExpand, FaChevronLeft, FaChevronRight, FaClock,
} from "react-icons/fa";

interface AppData {
  [key: string]: any;
}

const statusConfig: Record<string, { label: string; color: string }> = {
  draft: { label: "Draft", color: "bg-slate-100 text-slate-600 border-slate-200" },
  pending: { label: "Pending", color: "bg-amber-50 text-amber-700 border-amber-200" },
  under_review: { label: "Under Review", color: "bg-blue-50 text-blue-700 border-blue-200" },
  approved: { label: "Approved", color: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  rejected: { label: "Rejected", color: "bg-red-50 text-red-700 border-red-200" },
  disbursed: { label: "Disbursed", color: "bg-emerald-50 text-emerald-700 border-emerald-200" },
};

const documentFields: { label: string; key: string }[] = [
  { label: "National ID", key: "national_id_document_path" },
  { label: "Proof of Address", key: "proof_of_address_path" },
  { label: "Salary Slip", key: "salary_slip_path" },
  { label: "Business License", key: "business_license_path" },
  { label: "Bank Statement", key: "bank_statement_path" },
  { label: "Collateral Document", key: "collateral_document_path" },
];

function StatusBadge({ status }: { status: string }) {
  const key = (status || "draft").toLowerCase();
  const cfg = statusConfig[key] || statusConfig.draft;
  return (
    <span className={`px-2.5 py-1 text-xs font-semibold rounded-full border ${cfg.color}`}>
      {cfg.label}
    </span>
  );
}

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

function Timeline({ app }: { app: AppData }) {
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
                : "bg-white border-slate-300 text-slate-400"
            }`}>
              {ev.icon}
            </div>
            {i < events.length - 1 && (
              <div className={`w-0.5 flex-1 min-h-[2rem] ${ev.active ? "bg-blue-300" : "bg-slate-200"}`} />
            )}
          </div>
          <div className="pb-6">
            <p className={`text-sm font-medium ${ev.active ? "text-slate-900" : "text-slate-400"}`}>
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
              className="group relative flex flex-col items-center gap-2 p-3 border border-slate-200 rounded-xl bg-white hover:border-blue-500 transition-colors text-left"
            >
              {isImage ? (
                <img src={doc.url} alt={doc.label} className="h-24 w-full object-cover rounded-lg" />
              ) : (
                <div className="h-24 w-full flex items-center justify-center rounded-lg bg-blue-50">
                  <FaFileAlt className="h-8 w-8 text-blue-500" />
                </div>
              )}
              <div className="w-full flex items-center justify-between gap-2">
                <span className="text-xs text-slate-500 truncate">{doc.label}</span>
                <FaExpand className="h-3 w-3 text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" />
              </div>
            </button>
          );
        })}
      </div>

      {previewIdx !== null && docs[previewIdx] && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setPreviewIdx(null)}>
          <div className="relative max-w-3xl w-full max-h-[90vh] bg-white rounded-2xl shadow-xl flex flex-col border border-slate-200" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
              <h3 className="text-lg font-semibold text-slate-900">{docs[previewIdx].label}</h3>
              <button onClick={() => setPreviewIdx(null)} className="p-2 rounded-lg hover:bg-slate-100 text-slate-400">
                <FaTimes className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-auto p-6 flex items-center justify-center bg-slate-50">
              {/\.(jpg|jpeg|png|gif|webp|bmp)$/i.test(docs[previewIdx].url) ? (
                <img src={docs[previewIdx].url} alt={docs[previewIdx].label} className="max-w-full max-h-[65vh] object-contain rounded-lg" />
              ) : (
                <iframe src={docs[previewIdx].url} className="w-full h-[65vh] rounded-lg" title={docs[previewIdx].label} />
              )}
            </div>
            {docs.length > 1 && (
              <div className="flex items-center justify-between px-6 py-4 border-t border-slate-200">
                <button
                  onClick={() => setPreviewIdx((i) => Math.max(0, i! - 1))}
                  disabled={previewIdx === 0}
                  className="px-4 py-2 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 flex items-center gap-2"
                >
                  <FaChevronLeft className="h-3 w-3" /> Previous
                </button>
                <span className="text-sm text-slate-500">{previewIdx + 1} / {docs.length}</span>
                <button
                  onClick={() => setPreviewIdx((i) => Math.min(docs.length - 1, i! + 1))}
                  disabled={previewIdx === docs.length - 1}
                  className="px-4 py-2 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 flex items-center gap-2"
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

export default function AdminApplicationDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [app, setApp] = useState<AppData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [actionSuccess, setActionSuccess] = useState("");
  const [actionError, setActionError] = useState("");
  const [sessionExpired, setSessionExpired] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState<Record<string, any>>({});

  const [showApproveModal, setShowApproveModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [approveForm, setApproveForm] = useState({
    approved_amount: "",
    interest_rate: "12",
    duration_months: "",
    approval_notes: ""
  });
  const [rejectForm, setRejectForm] = useState({
    rejection_reason: "",
    review_notes: ""
  });

  const checkSessionExpired = (response: { success: boolean; status?: number }) => {
    if (response.status === 401) {
      setSessionExpired(true);
      setTimeout(() => router.push("/admin/login?expired=true"), 3000);
      return true;
    }
    return false;
  };

  const loadApp = useCallback(async () => {
    const staffRes = await getCurrentStaff();
    if (redirectIfUnauthorized(staffRes, router, { admin: true })) return;

    const id = params?.id as string;
    if (!id) return;
    setLoading(true);
    const res = await getAdminApplicationDetails(Number(id));
    if (redirectIfUnauthorized(res, router, { admin: true })) { setLoading(false); return; }
    if (res.success && res.data) {
      setApp(res.data);
      const rawAmount = res.data.amount_requested;
      const cleanAmount = typeof rawAmount === "string" ? rawAmount.replace(/[^0-9.]/g, "") : String(rawAmount || "");
      setApproveForm({
        approved_amount: cleanAmount,
        interest_rate: "12",
        duration_months: String(res.data.duration_requested || ""),
        approval_notes: ""
      });
    } else {
      setError(res.message || "Failed to load application.");
    }
    setLoading(false);
  }, [params?.id, router]);

  useEffect(() => { loadApp(); }, [loadApp]);

  const handleMarkReview = async () => {
    if (!app) return;
    setActionLoading(true);
    const res = await markUnderReview(app.application_id);
    if (checkSessionExpired(res)) { setActionLoading(false); return; }
    if (res.success) {
      setActionSuccess("Application marked as under review.");
      await loadApp();
    } else {
      setActionError(res.message || "Failed to modify review status.");
    }
    setActionLoading(false);
  };

  const handleApprove = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!app) return;
    setActionLoading(true);
    const res = await approveApplication(app.application_id, {
      approved_amount: Number(approveForm.approved_amount),
      interest_rate: Number(approveForm.interest_rate),
      duration_months: Number(approveForm.duration_months),
      approval_notes: approveForm.approval_notes
    });
    if (checkSessionExpired(res)) { setActionLoading(false); return; }
    if (res.success) {
      setActionSuccess("Loan application successfully approved.");
      setShowApproveModal(false);
      await loadApp();
    } else {
      setActionError(res.message || "Approval failed.");
    }
    setActionLoading(false);
  };

  const handleReject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!app) return;
    setActionLoading(true);
    const res = await rejectApplication(app.application_id, {
      rejection_reason: rejectForm.rejection_reason,
      review_notes: rejectForm.review_notes
    });
    if (checkSessionExpired(res)) { setActionLoading(false); return; }
    if (res.success) {
      setActionSuccess("Loan application rejected.");
      setShowRejectModal(false);
      await loadApp();
    } else {
      setActionError(res.message || "Rejection failed.");
    }
    setActionLoading(false);
  };

  const startEditing = () => {
    if (!app) return;
    setEditForm({
      full_name: app.full_name || "",
      gender: app.gender || "",
      phone_number: app.phone_number || "",
      email_address: app.email_address || "",
      marital_status: app.marital_status || "",
      number_of_dependents: app.number_of_dependents || "",
      residential_address: app.residential_address || "",
      city: app.city || "",
      employment_status: app.employment_status || "",
      employer_name: app.employer_name || "",
      job_title: app.job_title || "",
      monthly_income: app.monthly_income || "",
      amount_requested: app.amount_requested || "",
      loan_purpose: app.loan_purpose || "",
      duration_requested: app.duration_requested || "",
    });
    setIsEditing(true);
  };

  const cancelEditing = () => {
    setIsEditing(false);
    setEditForm({});
  };

  const handleSaveEdit = async () => {
    if (!app) return;
    setActionLoading(true);
    const payload: Record<string, any> = {};
    for (const [key, value] of Object.entries(editForm)) {
      if (value !== "" && value !== null && value !== undefined) {
        payload[key] = value;
      }
    }
    const res = await updateApplicationAdmin(app.application_id, payload);
    if (checkSessionExpired(res)) { setActionLoading(false); return; }
    if (res.success) {
      setActionSuccess("Application updated successfully.");
      setIsEditing(false);
      await loadApp();
    } else {
      setActionError(res.message || "Failed to update application.");
    }
    setActionLoading(false);
  };

  if (loading) {
    return (
      <div className="flex-1 p-6 flex items-center justify-center min-h-screen">
        <div className="text-center">
          <FaSpinner className="animate-spin h-10 w-10 text-blue-600 mx-auto mb-4" />
          <p className="text-slate-500">Loading application...</p>
        </div>
      </div>
    );
  }

  if (error || !app) {
    return (
      <div className="flex-1 p-6 flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="mx-auto w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mb-4">
            <FaTimes className="h-8 w-8 text-red-500" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 mb-2">Application Not Found</h3>
          <p className="text-slate-500 mb-6">{error || "The application could not be found."}</p>
          <button onClick={() => router.push("/admin/dashboard")}
            className="px-6 py-3 rounded-xl font-medium bg-blue-600 text-white hover:bg-blue-700 transition-colors">
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const statusKey = (app.status || "draft").toLowerCase();
  const uploadedDocs = documentFields
    .map((f) => ({ label: f.label, url: app[f.key] }))
    .filter((d) => d.url);
  const showEmployment = app.employment_status === "employed";
  const showSelfEmployed = app.employment_status === "self_employed";

  const EditableInfoRow = ({ label, field, type = "text" }: { label: string; field: string; type?: string }) => (
    <div className="flex flex-col gap-0.5">
      <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{label}</span>
      {isEditing ? (
        <input
          type={type}
          value={editForm[field] ?? ""}
          onChange={(e) => setEditForm({ ...editForm, [field]: e.target.value })}
          className="block w-full px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
        />
      ) : (
        <span className="text-sm text-slate-700">{app[field] ?? <span className="text-slate-400 italic">N/A</span>}</span>
      )}
    </div>
  );

  return (
    <div className="flex-1 p-4 md:p-8 bg-slate-50 min-h-screen">
      <div className="max-w-5xl mx-auto space-y-6">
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

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.push("/admin/dashboard")}
              className="p-2.5 rounded-xl bg-white border border-slate-200 text-slate-500 hover:text-slate-700 hover:border-slate-300 transition-colors shadow-sm"
            >
              <FaArrowLeft className="h-4 w-4" />
            </button>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-bold text-slate-900">Application #{app.application_id}</h1>
                <StatusBadge status={app.status} />
              </div>
              <p className="text-sm text-slate-500 mt-0.5">
                {app.full_name || "Unknown"} &middot; Submitted {app.submitted_at ? new Date(app.submitted_at).toLocaleDateString() : "Not yet"}
              </p>
            </div>
          </div>
        </div>

        {app.status === "rejected" && app.rejection_reason && (
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 flex items-start gap-3">
            <FaTimes className="h-5 w-5 text-red-500 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-sm font-semibold text-red-700">Application Rejected</p>
              <p className="text-sm text-red-600 mt-1">{app.rejection_reason}</p>
              {app.review_notes && (
                <p className="text-sm text-red-500 mt-1 italic">Notes: {app.review_notes}</p>
              )}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <SectionCard title="Personal Information" icon={<FaUser className="h-4 w-4" />}>
              <div className="grid grid-cols-2 gap-4">
                <EditableInfoRow label="Full Name" field="full_name" />
                <InfoRow label="National ID" value={app.national_id} />
                <EditableInfoRow label="Gender" field="gender" />
                <InfoRow label="Date of Birth" value={app.date_of_birth} />
                <EditableInfoRow label="Marital Status" field="marital_status" />
                <EditableInfoRow label="Dependents" field="number_of_dependents" type="number" />
                <EditableInfoRow label="Phone Number" field="phone_number" />
                <EditableInfoRow label="Email" field="email_address" type="email" />
              </div>
            </SectionCard>

            <SectionCard title="Address" icon={<FaMapMarkerAlt className="h-4 w-4" />}>
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <EditableInfoRow label="Residential Address" field="residential_address" />
                </div>
                <EditableInfoRow label="City" field="city" />
                <InfoRow label="Country" value={app.country} />
                <InfoRow label="GPS Location" value={app.gps_location} />
              </div>
            </SectionCard>

            <SectionCard title="Employment Information" icon={<FaBriefcase className="h-4 w-4" />}>
              <div className="space-y-4">
                <EditableInfoRow label="Employment Status" field="employment_status" />
                {showEmployment && (
                  <div className="grid grid-cols-2 gap-4">
                    <EditableInfoRow label="Employer" field="employer_name" />
                    <EditableInfoRow label="Job Title" field="job_title" />
                    <EditableInfoRow label="Monthly Salary" field="monthly_salary" type="number" />
                    <InfoRow label="Years Employed" value={app.length_of_employment_years} />
                  </div>
                )}
                {showSelfEmployed && (
                  <div className="grid grid-cols-2 gap-4">
                    <EditableInfoRow label="Business Name" field="business_name" />
                    <InfoRow label="Business Type" value={app.business_type} />
                    <InfoRow label="Monthly Income" value={app.monthly_business_income != null ? `$${Number(app.monthly_business_income).toLocaleString()}` : null} />
                    <InfoRow label="Years in Business" value={app.years_in_business} />
                  </div>
                )}
              </div>
            </SectionCard>

            <SectionCard title="Financial Information" icon={<FaPiggyBank className="h-4 w-4" />}>
              <div className="grid grid-cols-2 gap-4">
                <EditableInfoRow label="Monthly Income" field="monthly_income" type="number" />
                <InfoRow label="Monthly Expenses" value={app.monthly_expenses != null ? `$${Number(app.monthly_expenses).toLocaleString()}` : null} />
                <InfoRow label="Other Income Sources" value={app.other_income_sources} />
                <InfoRow label="Other Income Amount" value={app.other_income_amount != null ? `$${Number(app.other_income_amount).toLocaleString()}` : null} />
                <InfoRow label="Savings Balance" value={app.savings_balance != null ? `$${Number(app.savings_balance).toLocaleString()}` : null} />
                <InfoRow label="Has Existing Loans" value={app.has_existing_loans ? "Yes" : "No"} />
                {app.has_existing_loans && <div className="col-span-2"><InfoRow label="Existing Loan Details" value={app.existing_loan_details} /></div>}
                <InfoRow label="Bank Name" value={app.bank_name} />
                <InfoRow label="Account Number" value={app.bank_account_number} />
              </div>
            </SectionCard>

            <SectionCard title="Loan Details" icon={<FaMoneyBillWave className="h-4 w-4" />}>
              <div className="grid grid-cols-2 gap-4">
                <EditableInfoRow label="Amount Requested" field="amount_requested" type="number" />
                <EditableInfoRow label="Duration (months)" field="duration_requested" type="number" />
                <div className="col-span-2"><EditableInfoRow label="Loan Purpose" field="loan_purpose" /></div>
                <InfoRow label="Repayment Method" value={app.preferred_repayment_method} />
                <InfoRow label="Has Collateral" value={app.has_collateral ? "Yes" : "No"} />
                {app.has_collateral && <div className="col-span-2"><InfoRow label="Collateral Description" value={app.collateral_description} /></div>}
              </div>
            </SectionCard>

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

            <SectionCard title="Uploaded Documents" icon={<FaFileUpload className="h-4 w-4" />}>
              <DocumentPreview docs={uploadedDocs} />
            </SectionCard>
          </div>

          <div className="space-y-6">
            <div className="bg-white border border-slate-200 shadow-sm rounded-2xl overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-200">
                <h3 className="font-semibold text-slate-900">Application Timeline</h3>
              </div>
              <div className="p-6">
                <Timeline app={app} />
              </div>
            </div>

            <div className="bg-white border border-slate-200 shadow-sm rounded-2xl overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-200">
                <h3 className="font-semibold text-slate-900">Summary</h3>
              </div>
              <div className="p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">Status</span>
                  <StatusBadge status={app.status} />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">Amount</span>
                  <span className="text-sm font-semibold text-slate-900">${Number(app.amount_requested || 0).toLocaleString()}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">Duration</span>
                  <span className="text-sm text-slate-700">{app.duration_requested ? `${app.duration_requested} months` : "N/A"}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">Documents</span>
                  <span className="text-sm text-slate-700">{uploadedDocs.length} uploaded</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="bg-white border border-slate-200 shadow-sm rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200">
            <h3 className="font-semibold text-slate-900">Admin Actions</h3>
          </div>
          <div className="p-6">
            {isEditing ? (
              <div className="flex flex-wrap gap-3">
                <button
                  onClick={handleSaveEdit}
                  disabled={actionLoading}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white transition-colors cursor-pointer disabled:opacity-50"
                >
                  {actionLoading ? <FaSpinner className="animate-spin" /> : <><FaSave /> Save Changes</>}
                </button>
                <button
                  onClick={cancelEditing}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 transition-colors cursor-pointer"
                >
                  <FaBan /> Cancel
                </button>
              </div>
            ) : (
              <div className="flex flex-wrap gap-3">
                {app.status === "pending" && (
                  <button
                    onClick={handleMarkReview}
                    disabled={actionLoading}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {actionLoading ? <FaSpinner className="animate-spin" /> : "Mark as Under Review"}
                  </button>
                )}
                {(app.status === "pending" || app.status === "under_review") && (
                  <>
                    <button
                      onClick={() => setShowApproveModal(true)}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white transition-colors cursor-pointer"
                    >
                      <FaCheck /> Approve
                    </button>
                    <button
                      onClick={() => setShowRejectModal(true)}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-red-600 hover:bg-red-700 text-white transition-colors cursor-pointer"
                    >
                      <FaTimes /> Reject
                    </button>
                  </>
                )}
                <button
                  onClick={startEditing}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white transition-colors cursor-pointer"
                >
                  <FaEdit /> Update Application
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Approve Modal */}
      {showApproveModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden">
            <div className="px-6 py-4 bg-white border-b border-slate-200 flex justify-between items-center">
              <h3 className="font-bold text-slate-900">Approve Loan Application</h3>
              <button onClick={() => setShowApproveModal(false)} className="text-slate-400 hover:text-slate-600"><FaTimes /></button>
            </div>
            <form onSubmit={handleApprove} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Approved Amount ($)</label>
                <input type="number" required value={approveForm.approved_amount}
                  onChange={(e) => setApproveForm({ ...approveForm, approved_amount: e.target.value })}
                  className="admin-input" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Interest Rate (%)</label>
                <input type="number" step="0.01" required value={approveForm.interest_rate}
                  onChange={(e) => setApproveForm({ ...approveForm, interest_rate: e.target.value })}
                  className="admin-input" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Duration (Months)</label>
                <input type="number" required value={approveForm.duration_months}
                  onChange={(e) => setApproveForm({ ...approveForm, duration_months: e.target.value })}
                  className="admin-input" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Notes / Terms Summary</label>
                <textarea value={approveForm.approval_notes} rows={3}
                  onChange={(e) => setApproveForm({ ...approveForm, approval_notes: e.target.value })}
                  className="admin-input" />
              </div>
              <div className="pt-2 flex justify-end gap-3">
                <button type="button" onClick={() => setShowApproveModal(false)}
                  className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-white border border-slate-200 hover:bg-slate-50 text-slate-700">Cancel</button>
                <button type="submit" disabled={actionLoading}
                  className="px-5 py-2.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white flex items-center gap-1.5">
                  {actionLoading ? <FaSpinner className="animate-spin" /> : "Approve Application"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reject Modal */}
      {showRejectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden">
            <div className="px-6 py-4 bg-white border-b border-slate-200 flex justify-between items-center">
              <h3 className="font-bold text-slate-900">Reject Loan Application</h3>
              <button onClick={() => setShowRejectModal(false)} className="text-slate-400 hover:text-slate-600"><FaTimes /></button>
            </div>
            <form onSubmit={handleReject} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Rejection Reason</label>
                <input type="text" required value={rejectForm.rejection_reason}
                  onChange={(e) => setRejectForm({ ...rejectForm, rejection_reason: e.target.value })}
                  placeholder="e.g. Insufficient monthly income"
                  className="admin-input" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Review Notes</label>
                <textarea value={rejectForm.review_notes} rows={3}
                  onChange={(e) => setRejectForm({ ...rejectForm, review_notes: e.target.value })}
                  placeholder="Internal notes regarding applicant analysis"
                  className="admin-input" />
              </div>
              <div className="pt-2 flex justify-end gap-3">
                <button type="button" onClick={() => setShowRejectModal(false)}
                  className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-white border border-slate-200 hover:bg-slate-50 text-slate-700">Cancel</button>
                <button type="submit" disabled={actionLoading}
                  className="px-5 py-2.5 rounded-xl text-xs font-bold bg-red-600 hover:bg-red-700 text-white flex items-center gap-1.5">
                  {actionLoading ? <FaSpinner className="animate-spin" /> : "Reject Application"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
