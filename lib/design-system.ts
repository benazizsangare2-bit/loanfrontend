/**
 * Design System Constants
 * Central place for all color, spacing, and styling definitions
 * Ensures UI consistency across the entire application
 */

// Color Palette
export const colors = {
  // Backgrounds
  background: {
    light: 'bg-slate-50',
    white: 'bg-white',
    dark: 'bg-slate-950',
    darkMuted: 'bg-slate-900',
  },
  
  // Primary & Secondary
  primary: {
    base: 'bg-blue-600',
    hover: 'bg-blue-700',
    text: 'text-blue-600',
    textHover: 'text-blue-700',
    light: 'bg-blue-50',
    dark: 'bg-blue-900/30',
  },
  
  secondary: {
    base: 'bg-cyan-500',
    hover: 'bg-cyan-600',
    text: 'text-cyan-500',
    light: 'bg-cyan-50',
  },
  
  // Status Colors
  status: {
    pending: {
      bg: 'bg-amber-100',
      text: 'text-amber-800',
      darkBg: 'dark:bg-amber-900/30',
      darkText: 'dark:text-amber-400',
    },
    underReview: {
      bg: 'bg-blue-100',
      text: 'text-blue-800',
      darkBg: 'dark:bg-blue-900/30',
      darkText: 'dark:text-blue-400',
    },
    approved: {
      bg: 'bg-emerald-100',
      text: 'text-emerald-800',
      darkBg: 'dark:bg-emerald-900/30',
      darkText: 'dark:text-emerald-400',
    },
    rejected: {
      bg: 'bg-red-100',
      text: 'text-red-800',
      darkBg: 'dark:bg-red-900/30',
      darkText: 'dark:text-red-400',
    },
    draft: {
      bg: 'bg-slate-100',
      text: 'text-slate-700',
      darkBg: 'dark:bg-slate-800',
      darkText: 'dark:text-slate-400',
    },
  },
  
  // Text Colors
  text: {
    primary: 'text-slate-900',
    secondary: 'text-slate-700',
    muted: 'text-slate-500',
    darkPrimary: 'dark:text-white',
    darkSecondary: 'dark:text-slate-300',
    darkMuted: 'dark:text-slate-400',
  },
  
  // Error, Warning, Success
  error: {
    bg: 'bg-red-50',
    text: 'text-red-600',
    border: 'border-red-200',
    darkBg: 'dark:bg-red-900/30',
    darkText: 'dark:text-red-400',
    darkBorder: 'dark:border-red-800',
  },
  
  warning: {
    bg: 'bg-amber-50',
    text: 'text-amber-600',
    border: 'border-amber-200',
    darkBg: 'dark:bg-amber-900/30',
    darkText: 'dark:text-amber-400',
    darkBorder: 'dark:border-amber-800',
  },
  
  success: {
    bg: 'bg-green-50',
    text: 'text-green-600',
    border: 'border-green-200',
    darkBg: 'dark:bg-green-900/30',
    darkText: 'dark:text-green-400',
    darkBorder: 'dark:border-green-800',
  },
  
  // Borders
  border: {
    light: 'border-slate-200',
    muted: 'border-slate-300',
    dark: 'dark:border-slate-800',
  },
};

// Spacing Scale
export const spacing = {
  xs: '0.25rem',
  sm: '0.5rem',
  md: '1rem',
  lg: '1.5rem',
  xl: '2rem',
  '2xl': '2.5rem',
};

// Card Styles
export const card = {
  base: 'glass-panel rounded-2xl bg-white dark:bg-slate-900',
  border: 'border border-slate-200 dark:border-slate-800',
  shadow: 'shadow-sm',
  full: 'glass-panel rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm',
};

// Button Styles
export const button = {
  primary: 'px-5 py-2.5 rounded-lg font-medium bg-blue-600 text-white hover:bg-blue-700 transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed',
  secondary: 'px-5 py-2.5 rounded-lg font-medium bg-slate-200 text-slate-900 hover:bg-slate-300 transition-colors dark:bg-slate-700 dark:text-white dark:hover:bg-slate-600',
  outline: 'px-5 py-2.5 rounded-lg font-medium border-2 border-slate-300 text-slate-900 hover:bg-slate-50 transition-colors dark:border-slate-600 dark:text-white dark:hover:bg-slate-800',
  danger: 'px-5 py-2.5 rounded-lg font-medium bg-red-600 text-white hover:bg-red-700 transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed',
};

// Input Styles
export const input = {
  base: 'w-full px-4 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all',
  error: 'border-red-300 dark:border-red-700 focus:ring-red-500',
  disabled: 'opacity-50 cursor-not-allowed bg-slate-100 dark:bg-slate-800',
};

// Table Styles
export const table = {
  header: 'text-xs text-slate-400 bg-slate-50 dark:bg-slate-800/50 uppercase font-semibold',
  row: 'border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors',
  cell: 'px-6 py-4 text-sm',
};

// Badge Styles
export const badge = {
  sm: 'px-2 py-0.5 text-xs',
  md: 'px-2.5 py-1 text-xs',
  lg: 'px-3 py-1.5 text-sm',
};

// Typography
export const typography = {
  h1: 'text-4xl font-bold tracking-tight',
  h2: 'text-3xl font-bold tracking-tight',
  h3: 'text-2xl font-bold tracking-tight',
  h4: 'text-xl font-bold',
  h5: 'text-lg font-bold',
  h6: 'text-sm font-bold uppercase',
  body: 'text-base',
  small: 'text-sm',
  xs: 'text-xs',
};

// Helper function to build badge className
export function getBadgeClass(status: string, size: 'sm' | 'md' | 'lg' = 'md'): string {
  const sizeClass = badge[size];
  const statusColors = {
    pending: `${colors.status.pending.bg} ${colors.status.pending.text} ${colors.status.pending.darkBg} ${colors.status.pending.darkText}`,
    under_review: `${colors.status.underReview.bg} ${colors.status.underReview.text} ${colors.status.underReview.darkBg} ${colors.status.underReview.darkText}`,
    approved: `${colors.status.approved.bg} ${colors.status.approved.text} ${colors.status.approved.darkBg} ${colors.status.approved.darkText}`,
    rejected: `${colors.status.rejected.bg} ${colors.status.rejected.text} ${colors.status.rejected.darkBg} ${colors.status.rejected.darkText}`,
    draft: `${colors.status.draft.bg} ${colors.status.draft.text} ${colors.status.draft.darkBg} ${colors.status.draft.darkText}`,
  };
  const statusClass = statusColors[status as keyof typeof statusColors] || statusColors.draft;
  return `inline-flex font-medium rounded-full ${sizeClass} ${statusClass}`;
}
