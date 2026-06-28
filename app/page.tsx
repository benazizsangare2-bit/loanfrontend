import Link from "next/link";
import { FaShieldAlt, FaBolt, FaChartLine, FaArrowRight } from "react-icons/fa";

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-slate-950 text-white py-24 sm:py-32">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-600/20 to-purple-600/20" />
        <div className="absolute top-0 right-0 -mt-20 -mr-20 w-80 h-80 bg-blue-500 rounded-full blur-3xl opacity-20 animate-pulse" />
        <div className="absolute bottom-0 left-0 -mb-20 -ml-20 w-80 h-80 bg-purple-500 rounded-full blur-3xl opacity-20 animate-pulse" />
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight mb-6 bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
            Smart Loan Management <br className="hidden sm:block" />
            for Modern Businesses
          </h1>
          <p className="mt-4 text-lg sm:text-xl text-slate-300 max-w-2xl mx-auto mb-10">
            Streamline your lending process, track payments, and approve applications 
            faster than ever before with Julien's intuitive platform.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link 
              href="/register" 
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-8 py-4 rounded-full font-semibold text-lg transition-all shadow-[0_0_20px_rgba(37,99,235,0.4)] hover:shadow-[0_0_30px_rgba(37,99,235,0.6)]"
            >
              Apply for a Loan <FaArrowRight />
            </Link>
            <Link 
              href="/login" 
              className="flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white border border-white/20 px-8 py-4 rounded-full font-semibold text-lg backdrop-blur-sm transition-all"
            >
              Access Dashboard
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-slate-50 dark:bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-4">Why Choose Julien?</h2>
            <p className="text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
              Our platform provides everything you need to manage the entire loan lifecycle securely and efficiently.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="glass-panel rounded-2xl p-8 hover:-translate-y-2 transition-transform duration-300">
              <div className="w-14 h-14 bg-blue-100 dark:bg-blue-900/50 rounded-xl flex items-center justify-center mb-6 text-blue-600 dark:text-blue-400 text-2xl">
                <FaBolt />
              </div>
              <h3 className="text-xl font-bold mb-3 text-slate-900 dark:text-white">Fast Approvals</h3>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                Experience lightning-fast application reviews and decisioning. Get the funds you need when you need them.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="glass-panel rounded-2xl p-8 hover:-translate-y-2 transition-transform duration-300">
              <div className="w-14 h-14 bg-purple-100 dark:bg-purple-900/50 rounded-xl flex items-center justify-center mb-6 text-purple-600 dark:text-purple-400 text-2xl">
                <FaShieldAlt />
              </div>
              <h3 className="text-xl font-bold mb-3 text-slate-900 dark:text-white">Bank-Grade Security</h3>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                Your data is protected with industry-leading encryption and robust access controls.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="glass-panel rounded-2xl p-8 hover:-translate-y-2 transition-transform duration-300">
              <div className="w-14 h-14 bg-emerald-100 dark:bg-emerald-900/50 rounded-xl flex items-center justify-center mb-6 text-emerald-600 dark:text-emerald-400 text-2xl">
                <FaChartLine />
              </div>
              <h3 className="text-xl font-bold mb-3 text-slate-900 dark:text-white">Detailed Reporting</h3>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                Track payments, view comprehensive loan details, and monitor your financial health in real-time.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-blue-600 text-white text-center">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-3xl font-bold mb-6">Ready to get started?</h2>
          <p className="text-blue-100 mb-8 text-lg">
            Join thousands of clients who trust Julien for their financing needs.
          </p>
          <Link 
            href="/register" 
            className="inline-block bg-white text-blue-600 hover:bg-slate-100 px-8 py-4 rounded-full font-bold text-lg transition-all shadow-xl"
          >
            Create Your Account
          </Link>
        </div>
      </section>
    </div>
  );
}
