"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { loginStaff } from "@/lib/actions/admin";
import { FaUserShield, FaLock, FaEnvelope, FaSpinner, FaExclamationTriangle, FaClock } from "react-icons/fa";

function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const sessionExpired = searchParams.get("expired") === "true";

  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);

    const fd = new FormData(e.currentTarget);
    try {
      const res = await loginStaff(fd);
      if (res.success) {
        const callbackUrl = searchParams.get("callbackUrl") || "/admin/dashboard";
        router.push(callbackUrl);
      } else {
        setErrorMsg(res.message || "Invalid email or password.");
        setLoading(false);
      }
    } catch {
      setErrorMsg("Network error occurred. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 flex items-center justify-center p-6 bg-slate-50">
      <div className="w-full max-w-md space-y-8">

        {/* Logo and title */}
        <div className="text-center space-y-3">
          <div className="mx-auto w-16 h-16 rounded-full bg-blue-50 border border-blue-200 flex items-center justify-center shadow-sm">
            <FaUserShield className="h-8 w-8 text-blue-600" />
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Staff Portal</h1>
          <p className="text-slate-500 text-sm">
            Sign in with your administrative credentials
          </p>
        </div>

        {/* Login form card */}

          {/* Session expired banner */}
          {sessionExpired && !errorMsg && (
            <div className="p-4 rounded-xl border border-amber-200 bg-amber-50 text-amber-700 text-sm flex items-start gap-3">
              <FaClock className="h-5 w-5 mt-0.5 flex-shrink-0" />
              <span>Your session has expired. Please sign in again to continue.</span>
            </div>
          )}

          {errorMsg && (
            <div className="p-4 rounded-xl border border-red-200 bg-red-50 text-red-700 text-sm flex items-start gap-3">
              <FaExclamationTriangle className="h-5 w-5 mt-0.5 flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="email" className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                Employee Email
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <FaEnvelope className="h-4 w-4" />
                </div>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  placeholder="name@company.com"
                  className="block w-full pl-10 pr-4 py-3 rounded-xl bg-white border border-slate-300 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-sm"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                Secure Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <FaLock className="h-4 w-4" />
                </div>
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  placeholder="••••••••"
                  className="block w-full pl-10 pr-4 py-3 rounded-xl bg-white border border-slate-300 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              id="admin-login-submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-bold bg-blue-600 hover:bg-blue-700 text-white transition-all shadow-sm hover:shadow focus:outline-none disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed text-sm"
            >
              {loading ? (
                <><FaSpinner className="animate-spin h-4 w-4" /> Authenticating...</>
              ) : (
                "Authorize Access"
              )}
            </button>
          </form>

        </div>

    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={<div className="flex-1 flex items-center justify-center p-6 bg-slate-50"><FaSpinner className="animate-spin h-8 w-8 text-blue-600" /></div>}>
      <AdminLoginForm />
    </Suspense>
  );
}
