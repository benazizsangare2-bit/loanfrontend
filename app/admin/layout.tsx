import type { Metadata } from "next";
import Link from "next/link";
import { FaUserShield, FaMoneyBillWave } from "react-icons/fa";

export const metadata: Metadata = {
  title: "Staff Portal | Julien Admin",
  description: "Secure Loan Processing and Administrative Control Center",
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col bg-slate-50 text-slate-900 min-h-screen">
      {/* Single Admin Navigation Header */}
      <header className="sticky top-0 z-40 w-full bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <Link href="/admin/dashboard" className="flex items-center gap-2 text-slate-900 font-bold text-xl tracking-tight hover:opacity-80 transition-opacity">
            <FaMoneyBillWave className="text-blue-600 text-2xl" />
            <span>Julien</span>
          </Link>
          <span className="bg-blue-50 text-blue-700 text-xs font-semibold px-2.5 py-1 rounded-full border border-blue-200">
            Staff Portal
          </span>
        </div>
        <div className="flex items-center gap-2 text-slate-500 text-sm font-medium">
          <FaUserShield className="text-lg text-blue-600" />
          <span>Administrative Access</span>
        </div>
      </header>

      {/* Admin Content Area */}
      <div className="flex-1 flex flex-col">
        {children}
      </div>
    </div>
  );
}
