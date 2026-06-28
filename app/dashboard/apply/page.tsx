import { redirect } from "next/navigation";
import { getDraftApplication, createDraft } from "@/lib/actions/loan";
import ApplicationWizard from "./ApplicationWizard";

export const dynamic = "force-dynamic";

export default async function ApplyPage() {
  let draftRes = await getDraftApplication();

  if (draftRes.status === 401) {
    redirect("/login?expired=true");
  }

  if (draftRes.status === 404 || (draftRes.success && !draftRes.data)) {
    draftRes = await createDraft({});
    if (draftRes.status === 401) {
      redirect("/login?expired=true");
    }
  }

  const draftData = draftRes.success && draftRes.data ? draftRes.data : null;

  return (
    <div className="flex-1 p-6 md:p-10 bg-slate-50 dark:bg-slate-950 min-h-screen">
      <div className="max-w-4xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">Loan Application</h1>
          <p className="mt-1 text-slate-500 dark:text-slate-400">Please provide the details below to apply for a new loan.</p>
        </div>
        
        <div className="glass-panel rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
          <ApplicationWizard initialData={draftData} />
        </div>
      </div>
    </div>
  );
}
