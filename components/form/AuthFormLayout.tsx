/**
 * Reusable AuthFormLayout component for login, register, and other auth pages
 * Reduces duplication of container structure
 */

import React from 'react';
import Link from 'next/link';

interface AuthFormLayoutProps {
  title: string;
  subtitle?: React.ReactNode;
  children: React.ReactNode;
  error?: string | null;
  onErrorDismiss?: () => void;
}

export function AuthFormLayout({
  title,
  subtitle,
  children,
  error,
  onErrorDismiss,
}: AuthFormLayoutProps) {
  return (
    <div className="flex-1 flex flex-col justify-center py-12 sm:px-6 lg:px-8 bg-slate-50 dark:bg-slate-950">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <h2 className="mt-6 text-center text-3xl font-extrabold text-slate-900 dark:text-white">
          {title}
        </h2>
        {subtitle && (
          <div className="mt-2 text-center text-sm text-slate-600 dark:text-slate-400">
            {subtitle}
          </div>
        )}
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="glass-panel py-8 px-4 shadow sm:rounded-2xl sm:px-10">
          {error && (
            <div className="mb-6 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 p-3 rounded-lg text-sm flex items-center justify-between">
              <span>{error}</span>
              {onErrorDismiss && (
                <button
                  onClick={onErrorDismiss}
                  className="text-xs underline hover:text-red-700 dark:hover:text-red-300"
                >
                  Dismiss
                </button>
              )}
            </div>
          )}
          {children}
        </div>
      </div>
    </div>
  );
}

interface AuthFormProps {
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
  isLoading?: boolean;
  children: React.ReactNode;
  submitText?: string;
}

export function AuthForm({
  onSubmit,
  isLoading = false,
  children,
  submitText = 'Submit',
}: AuthFormProps) {
  return (
    <form className="space-y-6" onSubmit={onSubmit}>
      {children}
      <button
        type="submit"
        disabled={isLoading}
        className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
      >
        {isLoading ? `${submitText}...` : submitText}
      </button>
    </form>
  );
}
