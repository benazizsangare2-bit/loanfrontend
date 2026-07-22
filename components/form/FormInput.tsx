/**
 * Reusable FormInput component to reduce duplication across forms
 * Used in login, register, and other auth pages
 */

import React from 'react';

interface FormInputProps {
  label: string;
  name: string;
  type?: 'text' | 'email' | 'password' | 'tel' | 'number' | 'date';
  icon?: React.ReactNode;
  placeholder?: string;
  required?: boolean;
  autoComplete?: string;
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  showPasswordToggle?: boolean;
  showPassword?: boolean;
  onTogglePassword?: () => void;
  error?: string;
  helperText?: string;
  disabled?: boolean;
  min?: number | string;
  max?: number | string;
  maxLength?: number;
  pattern?: string;
}

export function FormInput({
  label,
  name,
  type = 'text',
  icon,
  placeholder,
  required = false,
  autoComplete,
  value,
  onChange,
  showPasswordToggle = false,
  showPassword = false,
  onTogglePassword,
  error,
  helperText,
  disabled = false,
  min,
  max,
  maxLength,
  pattern,
}: FormInputProps) {
  const inputType = showPasswordToggle && showPassword ? 'text' : type;

  return (
    <div>
      <label
        htmlFor={name}
        className="block text-sm font-medium text-slate-700 dark:text-slate-300"
      >
        {label}
        {required && <span className="text-red-500"> *</span>}
      </label>
      <div className="mt-1 relative rounded-md shadow-sm">
        {icon && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            {icon}
          </div>
        )}
        <input
          id={name}
          name={name}
          type={inputType}
          autoComplete={autoComplete}
          required={required}
          value={value}
          onChange={onChange}
          disabled={disabled}
          min={min}
          max={max}
          maxLength={maxLength}
          pattern={pattern}
          className={`appearance-none block w-full ${
            icon ? 'pl-10' : 'pl-3'
          } ${showPasswordToggle ? 'pr-10' : 'pr-3'} py-2 border ${
            error
              ? 'border-red-300 dark:border-red-700'
              : 'border-slate-300 dark:border-slate-700'
          } rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed`}
          placeholder={placeholder}
        />
        {showPasswordToggle && onTogglePassword && (
          <button
            type="button"
            onClick={onTogglePassword}
            className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-500 focus:outline-none"
          >
            {showPassword ? '👁️‍🗨️' : '👁️'}
          </button>
        )}
      </div>
      {helperText && !error && (
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{helperText}</p>
      )}
      {error && <p className="mt-1 text-sm text-red-500">{error}</p>}
    </div>
  );
}

interface FormSelectProps {
  label: string;
  name: string;
  options: { label: string; value: string }[];
  icon?: React.ReactNode;
  placeholder?: string;
  required?: boolean;
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  error?: string;
  helperText?: string;
  disabled?: boolean;
}

export function FormSelect({
  label,
  name,
  options,
  icon,
  placeholder,
  required = false,
  value,
  onChange,
  error,
  helperText,
  disabled = false,
}: FormSelectProps) {
  return (
    <div>
      <label
        htmlFor={name}
        className="block text-sm font-medium text-slate-700 dark:text-slate-300"
      >
        {label}
        {required && <span className="text-red-500"> *</span>}
      </label>
      <div className="mt-1 relative rounded-md shadow-sm">
        {icon && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none z-10">
            {icon}
          </div>
        )}
        <select
          id={name}
          name={name}
          required={required}
          value={value}
          onChange={onChange}
          disabled={disabled}
          className={`appearance-none block w-full ${
            icon ? 'pl-10' : 'pl-3'
          } pr-10 py-2 border ${
            error
              ? 'border-red-300 dark:border-red-700'
              : 'border-slate-300 dark:border-slate-700'
          } rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed`}
        >
          {placeholder && <option value="">{placeholder}</option>}
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
          <svg
            className="h-5 w-5 text-slate-400"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 20 20"
            fill="currentColor"
          >
            <path
              fillRule="evenodd"
              d="M10 3a1 1 0 01.707.293l3 3a1 1 0 01-1.414 1.414L10 5.414 7.707 7.707a1 1 0 01-1.414-1.414l3-3A1 1 0 0110 3zm-3.707 9.293a1 1 0 011.414 0L10 14.586l2.293-2.293a1 1 0 011.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z"
              clipRule="evenodd"
            />
          </svg>
        </div>
      </div>
      {helperText && !error && (
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{helperText}</p>
      )}
      {error && <p className="mt-1 text-sm text-red-500">{error}</p>}
    </div>
  );
}
