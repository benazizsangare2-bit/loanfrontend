import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Link from "next/link";
import { cookies } from "next/headers";
import { FaMoneyBillWave, FaUserCircle } from "react-icons/fa";
import { ConditionalNav } from "@/components/ConditionalNav";
import NavLogoutButton from "@/components/NavLogoutButton";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "Julien | Modern Loan Management",
  description: "Secure, fast, and reliable loan management for your business.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const token = cookieStore.get("access_token")?.value;
  const isLoggedIn = !!token;

  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-50 transition-colors duration-300">
        
        {/* Global Navigation Bar - hidden on admin routes */}
        <ConditionalNav>
          <nav className="sticky top-0 z-50 w-full backdrop-blur-md bg-white/70 dark:bg-slate-950/70 border-b border-slate-200 dark:border-slate-800">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex justify-between items-center h-16">
                {/* Logo / Brand */}
                <Link href="/" className="flex items-center gap-2 text-blue-600 dark:text-blue-400 font-bold text-xl tracking-tight hover:opacity-80 transition-opacity">
                  <FaMoneyBillWave className="text-2xl" />
                  <span>Julien</span>
                </Link>
                
                {/* Right Side Nav */}
                <div className="flex items-center gap-4">
                  {isLoggedIn ? (
                    <>
                      <Link href="/dashboard" className="text-sm font-medium hover:text-blue-600 transition-colors hidden sm:block">
                        Dashboard
                      </Link>
                      <NavLogoutButton />
                    </>
                  ) : (
                    <>
                      <Link href="/login" className="text-sm font-medium hover:text-blue-600 transition-colors hidden sm:block">
                        Login
                      </Link>
                      <Link href="/register" className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-full transition-all shadow-md hover:shadow-lg">
                        <FaUserCircle />
                        <span>Get Started</span>
                      </Link>
                    </>
                  )}
                </div>
              </div>
            </div>
          </nav>
        </ConditionalNav>

        {/* Main Content Area */}
        <main className="flex-1 flex flex-col relative">
          {children}
        </main>

        {/* Simple Footer - hidden on admin routes */}
        <ConditionalNav>
          <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 py-8">
            <div className="max-w-7xl mx-auto px-4 text-center text-sm text-slate-500">
              &copy; {new Date().getFullYear()} Julien Financial Services. All rights reserved.
            </div>
          </footer>
        </ConditionalNav>

      </body>
    </html>
  );
}
