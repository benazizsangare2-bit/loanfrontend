"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { verifyOtp, resendOtp } from "@/lib/actions/auth";
import { FaKey } from "react-icons/fa";

// Next.js requires any component that uses `useSearchParams` to be wrapped in a <Suspense> boundary
// because reading URL parameters can stop the page from being rendered statically on the server.
function VerifyOtpContent() {
  const router = useRouter();
  
  // ----------------------------------------------------------------------------------
  // EXPLANATION OF URL PARAMETERS (useSearchParams):
  //
  // 1. What is this?
  //    When the user registers successfully, we redirect them to: 
  //    /verify-otp?email=john@example.com
  //
  // 2. Why do we do it?
  //    The OTP page needs to know WHICH user to verify. If we don't have the email,
  //    we can't tell the backend who entered the code! By passing it in the URL (the ?email= part),
  //    we can easily grab it using `searchParams.get("email")`.
  //
  // 3. Is it secure?
  //    Passing an email in the URL is generally safe because it's not a secret password or a token.
  //    If you ever need to pass a secret token (like for a password reset), it's standard practice
  //    to pass it in the URL, but you must ensure the token is designed to expire quickly and can
  //    only be used once.
  // ----------------------------------------------------------------------------------
  const searchParams = useSearchParams();
  const email = searchParams.get("email") || "";

  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsLoading(true);
    setError(null);
    setSuccessMsg(null);

    const formData = new FormData(event.currentTarget);
    // Since the email is not an input field, we append it manually to the form data
    // before sending it to our Server Action.
    formData.append("email", email);
    
    const result = await verifyOtp(formData);

    if (result.success) {
      // OTP matched! Redirect to login so they can sign in with their new account.
      router.push("/login");
    } else {
      setError(result.message || "Invalid OTP code");
      setIsLoading(false);
    }
  }

  async function handleResend() {
    setIsResending(true);
    setError(null);
    setSuccessMsg(null);

    const formData = new FormData();
    formData.append("email", email);
    
    const result = await resendOtp(formData);

    if (result.success) {
      setSuccessMsg(result.message || "OTP resent successfully. Check your email.");
    } else {
      setError(result.message || "Failed to resend OTP.");
    }
    
    setIsResending(false);
  }

  // If no email is provided in the URL, prompt the user.
  if (!email) {
    return (
      <div className="flex-1 flex flex-col justify-center items-center py-12 px-4 sm:px-6 lg:px-8 bg-slate-50 dark:bg-slate-950">
        <p className="text-red-500 font-medium">Error: Missing email address. Please register or login first.</p>
        <button onClick={() => router.push("/register")} className="mt-4 text-blue-600 hover:underline">
          Go back to registration
        </button>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col justify-center py-12 sm:px-6 lg:px-8 bg-slate-50 dark:bg-slate-950">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <h2 className="mt-6 text-center text-3xl font-extrabold text-slate-900 dark:text-white">
          Verify your email
        </h2>
        <p className="mt-2 text-center text-sm text-slate-600 dark:text-slate-400">
          We sent a 6-digit code to <span className="font-semibold text-slate-900 dark:text-white">{email}</span>
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="glass-panel py-8 px-4 shadow sm:rounded-2xl sm:px-10">
          <form className="space-y-6" onSubmit={handleSubmit}>
            {error && (
              <div className="bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 p-3 rounded-lg text-sm">
                {error}
              </div>
            )}
            
            {successMsg && (
              <div className="bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800 text-green-600 dark:text-green-400 p-3 rounded-lg text-sm">
                {successMsg}
              </div>
            )}

            <div>
              <label htmlFor="otp_code" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                6-Digit Verification Code
              </label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FaKey className="text-slate-400" />
                </div>
                <input
                  id="otp_code"
                  name="otp_code"
                  type="text"
                  required
                  maxLength={6}
                  className="appearance-none block w-full pl-10 pr-3 py-3 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-lg text-center tracking-[0.5em] font-mono transition-all"
                  placeholder="------"
                />
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                {isLoading ? "Verifying..." : "Verify Code"}
              </button>
            </div>
            
            <div className="mt-4 text-center">
              <button
                type="button"
                onClick={handleResend}
                disabled={isResending}
                className="text-sm font-medium text-blue-600 hover:text-blue-500 disabled:opacity-50 transition-colors"
              >
                {isResending ? "Sending new code..." : "Didn't receive a code? Resend"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

// Wrap the actual component in Suspense as required by Next.js
export default function VerifyOtpPage() {
  return (
    <Suspense fallback={<div className="flex-1 flex justify-center items-center">Loading...</div>}>
      <VerifyOtpContent />
    </Suspense>
  );
}
