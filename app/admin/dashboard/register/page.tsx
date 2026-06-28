"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { registerStaff, getCurrentStaff } from "@/lib/actions/admin";
import {
  FaUserPlus, FaIdBadge, FaEnvelope, FaPhone, FaLock, FaToggleOn, FaToggleOff,
  FaArrowLeft, FaSpinner, FaRegCheckCircle, FaExclamationTriangle, FaUserCog,
} from "react-icons/fa";
import { MdDriveFileRenameOutline } from "react-icons/md";
import { MdWork } from "react-icons/md";



export default function RegisterStaffPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    employee_id: "",
    employee_name: "",
    email: "",
    employee_phone: "",
    position: "",
    password: "",
    can_approve_loans: false,
    can_disburse_loans: false,
    can_record_payments: false,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    const staffRes = await getCurrentStaff();
    if (!staffRes.success) {
      router.push("/admin/login?expired=true");
      return;
    }

    const res = await registerStaff({
      employee_id: form.employee_id,
      employee_name: form.employee_name,
      email: form.email,
      employee_phone: form.employee_phone,
      position: form.position,
      password: form.password,
      can_approve_loans: form.can_approve_loans,
      can_disburse_loans: form.can_disburse_loans,
      can_record_payments: form.can_record_payments,
    });

    if (res.success) {
      setSuccess(`Staff "${form.employee_name}" registered successfully.`);
      setForm({
        employee_id: "", employee_name: "", email: "", employee_phone: "",
        position: "", password: "", can_approve_loans: false,
        can_disburse_loans: false, can_record_payments: false,
      });
    } else {
      setError(res.message || "Failed to register staff.");
    }
    setLoading(false);
  };

  const permissions = [
    { key: "can_approve_loans" as const, label: "Can Approve Loans" },
    { key: "can_disburse_loans" as const, label: "Can Disburse Loans" },
    { key: "can_record_payments" as const, label: "Can Record Payments" },
  ];

  return (
    <div className="flex-1 p-6 md:p-8 bg-slate-50 min-h-screen">
      <div className="max-w-5xl mx-auto space-y-2">
        <div className="flex items-center gap-4">
          <button
            onClick={() => router.push("/admin/dashboard")}
            className="p-2.5 rounded-xl bg-white border border-slate-200 text-slate-500 hover:text-slate-700 hover:border-slate-300 transition-colors shadow-sm"
          >
            <FaArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Register New Staff</h1>
            <p className="text-sm text-slate-500">Create a new administrative account with role-based permissions</p>
          </div>
        </div>

        {success && (
          <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-700 text-sm flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FaRegCheckCircle className="text-emerald-500" />
              <span>{success}</span>
            </div>
            <button onClick={() => { setSuccess(""); router.push("/admin/dashboard"); }}
              className="text-xs underline hover:text-emerald-900">Back to Dashboard</button>
          </div>
        )}

        {error && (
          <div className="p-4 rounded-xl border border-red-200 bg-red-50 text-red-700 text-sm flex items-center gap-2">
            <FaExclamationTriangle className="text-red-500" />
            <span>{error}</span>
          </div>
        )}

          <div className="px-6 py-4 border-b border-slate-200 flex items-center gap-2">
            <FaUserPlus className="text-blue-600" />
            <h2 className="font-bold text-slate-900">Staff Account Details</h2>
          </div>
          <form onSubmit={handleSubmit} className="p-6 space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Employee ID</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400"><FaIdBadge className="h-3 w-3" /></div>
                  <input type="text" required value={form.employee_id}
                    onChange={(e) => setForm({ ...form, employee_id: e.target.value })}
                    className="admin-input pl-8 border-1 border-gray-500 rounded-lg" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Full Name</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400"><MdDriveFileRenameOutline  className="h-4 w-4" /></div>
                  <input type="text" required value={form.employee_name}
                    onChange={(e) => setForm({ ...form, employee_name: e.target.value })}
                    className="admin-input pl-8 border-1 border-gray-500 rounded-lg" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Email</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400"><FaEnvelope className="h-3 w-3" /></div>
                  <input type="email" required value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="admin-input pl-8 border-1 border-gray-500 rounded-lg" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Phone</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400"><FaPhone className="h-3 w-3" /></div>
                  <input type="text" required value={form.employee_phone}
                    onChange={(e) => setForm({ ...form, employee_phone: e.target.value })}
                    className="admin-input pl-8 border-1 border-gray-500 rounded-lg" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Position</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400"><MdWork className="h-3 w-3" /></div>
                  <input type="text" required value={form.position}
                    onChange={(e) => setForm({ ...form, position: e.target.value })}
                    className="admin-input pl-8 border-1 border-gray-500 rounded-lg" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Password</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400"><FaLock className="h-3 w-3" /></div>
                  <input type="password" required value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    className="admin-input pl-8 border-1 border-gray-500 rounded-lg" />
                </div>
              </div>
            </div>

            <div className="border-t border-slate-200 pt-5">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Role Permissions</p>
              <div className="space-y-3">
                {permissions.map((perm) => (
                  <label key={perm.key}
                    className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer hover:border-blue-300 transition-colors">
                    <span className="text-sm text-slate-700">{perm.label}</span>
                    <button type="button"
                      onClick={() => setForm({ ...form, [perm.key]: !form[perm.key] })}
                      className={`text-xl transition-colors ${form[perm.key] ? "text-emerald-500" : "text-slate-300"}`}>
                      {form[perm.key] ? <FaToggleOn /> : <FaToggleOff />}
                    </button>
                  </label>
                ))}
              </div>
            </div>

            <div className="pt-4 flex justify-end gap-3 border-t border-slate-200">
              <button type="button" onClick={() => router.push("/admin/dashboard")}
                className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 transition-colors">
                Cancel
              </button>
              <button type="submit" disabled={loading}
                className="px-5 py-2.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-1.5 transition-colors disabled:opacity-50">
                {loading ? <><FaSpinner className="animate-spin" /> Registering...</> : <><FaUserCog /> Register Staff</>}
              </button>
            </div>
          </form>
        </div>
    </div>
  );
}
