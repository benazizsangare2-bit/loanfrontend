"use client";

import { useRouter } from "next/navigation";
import { logoutClient } from "@/lib/actions/auth";
import { FaSignOutAlt } from "react-icons/fa";

export default function NavLogoutButton() {
  const router = useRouter();

  const handleLogout = async () => {
    const res = await logoutClient();
    if (res.success) {
      router.push("/login");
    } else {
      alert("Logout failed. Please try again.");
    }
  };

  return (
    <button
      onClick={handleLogout}
      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm text-red-600 bg-red-50 hover:bg-red-100 transition-colors dark:bg-red-900/20 dark:text-red-400 dark:hover:bg-red-900/40"
    >
      <FaSignOutAlt className="h-4 w-4" /> Logout
    </button>
  );
}
