"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { uploadDocument } from "@/lib/api/client";
import { API_BASE_URL } from "@/lib/api/config";
import {
  FaUpload,
  FaFile,
  FaTimes,
  FaSpinner,
  FaCheck,
  FaExclamationTriangle,
  FaExpand,
  FaChevronLeft,
  FaChevronRight,
} from "react-icons/fa";

interface DocumentTypeConfig {
  type: string;
  label: string;
  field: string;
  required: boolean;
  showIfEmployed?: boolean;
  showIfSelfEmployed?: boolean;
  showIfCollateral?: boolean;
}

const DOCUMENT_TYPES: DocumentTypeConfig[] = [
  { type: "national_id", label: "National ID Document", field: "national_id_document_path", required: true },
  { type: "proof_of_address", label: "Proof of Address", field: "proof_of_address_path", required: true },
  { type: "salary_slip", label: "Salary Slip", field: "salary_slip_path", required: false, showIfEmployed: true },
  { type: "business_license", label: "Business License", field: "business_license_path", required: false, showIfSelfEmployed: true },
  { type: "bank_statement", label: "Bank Statement", field: "bank_statement_path", required: false },
  { type: "collateral_document", label: "Collateral Document", field: "collateral_document_path", required: false, showIfCollateral: true },
];

const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/jpg", "application/pdf"];
const MAX_SIZE = 5 * 1024 * 1024;

interface UploadState {
  file: File | null;
  previewUrl: string;
  progress: number;
  status: "idle" | "uploading" | "done" | "error";
  error: string;
}

function getFieldForType(formData: any, field: string): string {
  return formData[field] || "";
}

interface PreviewModalProps {
  documents: { type: string; label: string; url: string }[];
  initialIndex: number;
  onClose: () => void;
}

function PreviewModal({ documents, initialIndex, onClose }: PreviewModalProps) {
  const [idx, setIdx] = useState(initialIndex);
  const doc = documents[idx];
  if (!doc) return null;

  const isPdf = doc.url.toLowerCase().endsWith(".pdf");
  const isImage = /\.(jpg|jpeg|png|gif|webp|bmp)$/i.test(doc.url);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onClick={onClose}>
      <div className="relative max-w-3xl w-full max-h-[90vh] bg-white dark:bg-slate-900 rounded-2xl shadow-2xl flex flex-col" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{doc.label}</h3>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500">
            <FaTimes className="h-4 w-4" />
          </button>
        </div>
        <div className="flex-1 overflow-auto p-6 flex items-center justify-center bg-slate-100 dark:bg-slate-950">
          {isImage ? (
            <img src={doc.url} alt={doc.label} className="max-w-full max-h-[65vh] object-contain rounded-lg" />
          ) : isPdf ? (
            <iframe src={doc.url} className="w-full h-[65vh] rounded-lg" title={doc.label} />
          ) : (
            <div className="text-center p-12">
              <FaFile className="mx-auto h-16 w-16 text-slate-400 mb-4" />
              <p className="text-slate-600 dark:text-slate-400">Preview not available</p>
            </div>
          )}
        </div>
        {documents.length > 1 && (
          <div className="flex items-center justify-between px-6 py-4 border-t border-slate-200 dark:border-slate-800">
            <button
              onClick={() => setIdx((i) => Math.max(0, i - 1))}
              disabled={idx === 0}
              className="px-4 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40 flex items-center gap-2"
            >
              <FaChevronLeft className="h-3 w-3" /> Previous
            </button>
            <span className="text-sm text-slate-500">
              {idx + 1} / {documents.length}
            </span>
            <button
              onClick={() => setIdx((i) => Math.min(documents.length - 1, i + 1))}
              disabled={idx === documents.length - 1}
              className="px-4 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40 flex items-center gap-2"
            >
              Next <FaChevronRight className="h-3 w-3" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function DocumentUpload({
  applicationId,
  formData,
  setFormData,
  employmentStatus,
  hasCollateral,
}: {
  applicationId: number | null;
  formData: any;
  setFormData: (updater: (prev: any) => any) => void;
  employmentStatus?: string;
  hasCollateral?: boolean;
}) {
  const [uploadStates, setUploadStates] = useState<Record<string, UploadState>>({});
  const [previewOpen, setPreviewOpen] = useState<{ type: string; index: number } | null>(null);
  const [dragOver, setDragOver] = useState<string | null>(null);
  const inputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const visibleDocs = DOCUMENT_TYPES.filter((dt) => {
    if (dt.showIfEmployed) return employmentStatus === "employed";
    if (dt.showIfSelfEmployed) return employmentStatus === "self_employed";
    if (dt.showIfCollateral) return hasCollateral === true;
    return true;
  });

  useEffect(() => {
    return () => {
      Object.values(uploadStates).forEach((s) => {
        if (s.previewUrl && s.previewUrl.startsWith("blob:")) {
          URL.revokeObjectURL(s.previewUrl);
        }
      });
    };
  }, [uploadStates]);

  const setDocState = useCallback((type: string, partial: Partial<UploadState>) => {
    setUploadStates((prev) => ({
      ...prev,
      [type]: { ...prev[type] || { file: null, previewUrl: "", progress: 0, status: "idle", error: "" }, ...partial },
    }));
  }, []);

  function validate(file: File): string | null {
    if (!ACCEPTED_TYPES.includes(file.type) && !file.name.match(/\.(jpg|jpeg|png|pdf)$/i)) {
      return "Only JPG, PNG, and PDF files are accepted.";
    }
    if (file.size > MAX_SIZE) {
      return "File size must be under 5MB.";
    }
    return null;
  }

  async function startUpload(docType: DocumentTypeConfig, file: File) {
    const err = validate(file);
    if (err) {
      setDocState(docType.type, { status: "error", error: err });
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    setDocState(docType.type, { file, previewUrl, progress: 0, status: "uploading", error: "" });

    if (!applicationId) {
      setDocState(docType.type, { status: "error", error: "No application ID. Save the form first." });
      return;
    }

    try {
      const result = await uploadDocument(
        applicationId,
        docType.type,
        file,
        (pct) => setDocState(docType.type, { progress: pct }),
      );

      setDocState(docType.type, { status: "done", progress: 100 });

      const fullUrl = result.file_path.startsWith("http")
        ? result.file_path
        : `${API_BASE_URL}${result.file_path.startsWith("/") ? "" : "/"}${result.file_path}`;

      setFormData((prev: any) => ({
        ...prev,
        [docType.field]: fullUrl,
      }));
    } catch (err: any) {
      setDocState(docType.type, { status: "error", error: err.message || "Upload failed." });
    }
  }

  function handleFileSelect(docType: DocumentTypeConfig, file: File | null) {
    if (!file) return;
    startUpload(docType, file);
  }

  function handleRemove(docType: DocumentTypeConfig) {
    const st = uploadStates[docType.type];
    if (st?.previewUrl && st.previewUrl.startsWith("blob:")) {
      URL.revokeObjectURL(st.previewUrl);
    }
    setUploadStates((prev) => {
      const next = { ...prev };
      delete next[docType.type];
      return next;
    });
    setFormData((prev: any) => {
      const next = { ...prev };
      delete next[docType.field];
      return next;
    });
  }

  function handleDrop(e: React.DragEvent, docType: DocumentTypeConfig) {
    e.preventDefault();
    setDragOver(null);
    const file = e.dataTransfer.files[0];
    if (file) handleFileSelect(docType, file);
  }

  function handleDragOver(e: React.DragEvent, type: string) {
    e.preventDefault();
    setDragOver(type);
  }

  function openPreview(docType: DocumentTypeConfig) {
    const allDocs = visibleDocs
      .filter((dt) => getFieldForType(formData, dt.field))
      .map((dt) => ({
        type: dt.type,
        label: dt.label,
        url: getFieldForType(formData, dt.field),
      }));
    const idx = allDocs.findIndex((d) => d.type === docType.type);
    if (idx !== -1) setPreviewOpen({ type: docType.type, index: idx });
  }

  return (
    <div className="space-y-6">
      {visibleDocs.map((dt) => {
        const state = uploadStates[dt.type];
        const uploadedPath = getFieldForType(formData, dt.field);
        const isImage = uploadedPath && /\.(jpg|jpeg|png|gif|webp|bmp)$/i.test(uploadedPath);

        return (
          <div key={dt.type}>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              {dt.label} {dt.required && <span className="text-red-500">*</span>}
            </label>

            {uploadedPath && !state && (
              <div
                className="relative group border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden bg-slate-50 dark:bg-slate-900/50 cursor-pointer hover:border-blue-400 dark:hover:border-blue-600 transition-colors"
                onClick={() => openPreview(dt)}
              >
                <div className="flex items-center gap-4 p-4">
                  {isImage ? (
                    <img src={uploadedPath} alt={dt.label} className="h-20 w-20 object-cover rounded-lg border border-slate-200 dark:border-slate-700" />
                  ) : (
                    <div className="h-20 w-20 flex items-center justify-center rounded-lg bg-blue-50 dark:bg-blue-900/30">
                      <FaFile className="h-8 w-8 text-blue-500" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-green-600 dark:text-green-400 flex items-center gap-1.5">
                      <FaCheck className="h-3 w-3" /> Uploaded
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5 truncate">{uploadedPath.split("/").pop()}</p>
                  </div>
                  <FaExpand className="h-4 w-4 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); handleRemove(dt); }}
                  className="absolute top-2 right-2 p-1.5 rounded-full bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-200 dark:hover:bg-red-900/60"
                >
                  <FaTimes className="h-3 w-3" />
                </button>
              </div>
            )}

            {(!uploadedPath || state) && (
              <div
                className={`relative flex flex-col items-center justify-center px-6 py-8 border-2 border-dashed rounded-xl transition-all ${
                  dragOver === dt.type
                    ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20"
                    : state?.status === "error"
                      ? "border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-900/10"
                      : state?.status === "done"
                        ? "border-green-300 dark:border-green-800 bg-green-50 dark:bg-green-900/10"
                        : "border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 hover:bg-slate-100 dark:hover:bg-slate-900"
                }`}
                onDragOver={(e) => handleDragOver(e, dt.type)}
                onDragLeave={() => setDragOver(null)}
                onDrop={(e) => handleDrop(e, dt)}
              >
                {!state || state.status === "idle" ? (
                  <>
                    <FaUpload className="mx-auto h-8 w-8 text-slate-400 mb-3" />
                    <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">
                      <button
                        type="button"
                        className="font-medium text-blue-600 hover:text-blue-500"
                        onClick={() => inputRefs.current[dt.type]?.click()}
                      >
                        Click to upload
                      </button>{" "}
                      or drag and drop
                    </p>
                    <p className="text-xs text-slate-500">JPG, PNG, or PDF (max 5MB)</p>
                    <input
                      ref={(el) => { inputRefs.current[dt.type] = el; }}
                      type="file"
                      accept=".jpg,.jpeg,.png,.pdf"
                      className="hidden"
                      onChange={(e) => handleFileSelect(dt, e.target.files?.[0] || null)}
                    />
                  </>
                ) : state.status === "uploading" ? (
                  <div className="w-full max-w-xs text-center">
                    {state.previewUrl && /\.(jpg|jpeg|png|gif|webp|bmp)$/i.test(state.file?.name || "") ? (
                      <img src={state.previewUrl} alt="Preview" className="mx-auto h-24 w-24 object-cover rounded-lg mb-3 border border-slate-200 dark:border-slate-700" />
                    ) : (
                      <FaFile className="mx-auto h-10 w-10 text-slate-400 mb-3" />
                    )}
                    <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2 mb-2">
                      <div className="bg-blue-600 h-2 rounded-full transition-all duration-300" style={{ width: `${state.progress}%` }} />
                    </div>
                    <p className="text-sm text-slate-500 flex items-center justify-center gap-2">
                      <FaSpinner className="animate-spin h-3 w-3" /> Uploading... {state.progress}%
                    </p>
                  </div>
                ) : state.status === "done" ? (
                  <div className="text-center">
                    {state.previewUrl && /\.(jpg|jpeg|png|gif|webp|bmp)$/i.test(state.file?.name || "") ? (
                      <img src={state.previewUrl} alt="Preview" className="mx-auto h-24 w-24 object-cover rounded-lg mb-2 border border-slate-200 dark:border-slate-700" />
                    ) : (
                      <FaFile className="mx-auto h-10 w-10 text-green-500 mb-2" />
                    )}
                    <p className="text-sm text-green-600 dark:text-green-400 font-medium flex items-center justify-center gap-1.5">
                      <FaCheck className="h-3 w-3" /> Uploaded successfully
                    </p>
                    <button
                      type="button"
                      onClick={() => handleRemove(dt)}
                      className="mt-2 text-xs text-red-600 hover:text-red-500 underline"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <div className="text-center">
                    <FaExclamationTriangle className="mx-auto h-8 w-8 text-red-400 mb-2" />
                    <p className="text-sm text-red-600 dark:text-red-400 mb-2">{state.error}</p>
                    <button
                      type="button"
                      className="text-sm font-medium text-blue-600 hover:text-blue-500"
                      onClick={() => inputRefs.current[dt.type]?.click()}
                    >
                      Try again
                    </button>
                    <input
                      ref={(el) => { inputRefs.current[dt.type] = el; }}
                      type="file"
                      accept=".jpg,.jpeg,.png,.pdf"
                      className="hidden"
                      onChange={(e) => handleFileSelect(dt, e.target.files?.[0] || null)}
                    />
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}

      {previewOpen && (
        <PreviewModal
          documents={visibleDocs
            .filter((dt) => getFieldForType(formData, dt.field))
            .map((dt) => ({
              type: dt.type,
              label: dt.label,
              url: getFieldForType(formData, dt.field),
            }))}
          initialIndex={previewOpen.index}
          onClose={() => setPreviewOpen(null)}
        />
      )}
    </div>
  );
}
