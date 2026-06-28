import { FaExclamationTriangle, FaInbox, FaSpinner } from "react-icons/fa";

interface AsyncStateProps {
  message?: string;
  action?: React.ReactNode;
}

export function LoadingState({ message = "Loading..." }: AsyncStateProps) {
  return (
    <div className="flex-1 p-6 md:p-10 bg-slate-50 dark:bg-slate-950 flex items-center justify-center min-h-[50vh]">
      <div className="text-center">
        <FaSpinner className="h-8 w-8 text-blue-600 animate-spin mx-auto mb-4" />
        <p className="text-slate-500 dark:text-slate-400">{message}</p>
      </div>
    </div>
  );
}

export function ErrorState({ message = "Something went wrong.", action }: AsyncStateProps) {
  return (
    <div className="flex-1 p-6 md:p-10 bg-slate-50 dark:bg-slate-950 flex items-center justify-center min-h-[50vh]">
      <div className="text-center max-w-md">
        <div className="mx-auto w-16 h-16 bg-red-50 dark:bg-red-900/30 rounded-full flex items-center justify-center mb-4">
          <FaExclamationTriangle className="h-8 w-8 text-red-500" />
        </div>
        <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Error</h3>
        <p className="text-slate-500 dark:text-slate-400 mb-6">{message}</p>
        {action}
      </div>
    </div>
  );
}

export function EmptyState({ message = "No data found.", action }: AsyncStateProps) {
  return (
    <div className="flex-1 p-6 md:p-10 bg-slate-50 dark:bg-slate-950 flex items-center justify-center min-h-[50vh]">
      <div className="text-center max-w-md">
        <div className="mx-auto w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mb-4">
          <FaInbox className="h-8 w-8 text-slate-400" />
        </div>
        <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Nothing here yet</h3>
        <p className="text-slate-500 dark:text-slate-400 mb-6">{message}</p>
        {action}
      </div>
    </div>
  );
}
