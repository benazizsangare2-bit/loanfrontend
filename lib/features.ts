/**
 * Feature Completeness Review
 * Comprehensive assessment of all user and admin features
 */

export interface Feature {
  category: string;
  name: string;
  status: 'complete' | 'partial' | 'missing' | 'working';
  implementation: string;
  notes?: string;
}

export const FEATURES: Feature[] = [
  // USER FEATURES - Authentication
  {
    category: 'Authentication',
    name: 'User Registration',
    status: 'complete',
    implementation: 'app/register/page.tsx + OTP verification',
    notes: 'Full registration flow with email OTP',
  },
  {
    category: 'Authentication',
    name: 'User Login',
    status: 'complete',
    implementation: 'app/login/page.tsx',
    notes: 'Secure httpOnly cookie-based session',
  },
  {
    category: 'Authentication',
    name: 'Password Reset',
    status: 'complete',
    implementation: 'app/forgot-password, app/reset-password',
    notes: 'Email-based reset with token',
  },
  {
    category: 'Authentication',
    name: 'Change Password',
    status: 'complete',
    implementation: 'app/dashboard/user/change-password/page.tsx',
    notes: 'For logged-in users',
  },
  {
    category: 'Authentication',
    name: 'Session Expiry Handling',
    status: 'complete',
    implementation: 'middleware.ts + authRedirect utils',
    notes: 'Redirects to login on 401',
  },

  // USER FEATURES - Dashboard
  {
    category: 'Dashboard',
    name: 'Dashboard Overview',
    status: 'complete',
    implementation: 'app/dashboard/page.tsx',
    notes: 'Shows active loans and pending applications',
  },
  {
    category: 'Dashboard',
    name: 'Active Loans Summary',
    status: 'complete',
    implementation: 'app/dashboard/page.tsx',
    notes: 'Total borrowed, next payment info',
  },
  {
    category: 'Dashboard',
    name: 'Start New Application',
    status: 'complete',
    implementation: 'app/dashboard/apply/page.tsx',
    notes: 'CTA to start loan application',
  },

  // USER FEATURES - Loan Application
  {
    category: 'Loan Application',
    name: 'Multi-step Application Wizard',
    status: 'complete',
    implementation: 'app/dashboard/apply/ApplicationWizard.tsx',
    notes: '7 steps: Personal, Address, Employment, Financial, Loan Details, Guarantor, Documents',
  },
  {
    category: 'Loan Application',
    name: 'Draft Saving',
    status: 'complete',
    implementation: 'ApplicationWizard + lib/actions/loan.ts',
    notes: 'Auto-save on each step, resume capability',
  },
  {
    category: 'Loan Application',
    name: 'Document Upload',
    status: 'complete',
    implementation: 'components/loan/DocumentUpload.tsx',
    notes: 'National ID, address proof, salary slip, bank statement',
  },
  {
    category: 'Loan Application',
    name: 'Signature Capture',
    status: 'complete',
    implementation: 'components/loan/SignaturePad.tsx',
    notes: '3 modes: draw, type, checkbox',
  },
  {
    category: 'Loan Application',
    name: 'Application Submission',
    status: 'complete',
    implementation: 'ApplicationWizard + lib/actions/loan.ts',
    notes: 'Submit for review after all steps',
  },

  // USER FEATURES - Application Management
  {
    category: 'Application Management',
    name: 'View My Applications',
    status: 'complete',
    implementation: 'app/dashboard/user/page.tsx',
    notes: 'List all applications with status',
  },
  {
    category: 'Application Management',
    name: 'Application Details View',
    status: 'complete',
    implementation: 'app/dashboard/user/applications/[id]/page.tsx',
    notes: 'Full details, documents, timeline',
  },
  {
    category: 'Application Management',
    name: 'Application Status Tracking',
    status: 'complete',
    implementation: 'StatusBadge component',
    notes: 'draft, pending, under_review, approved, rejected, cancelled',
  },

  // USER FEATURES - Loan Management
  {
    category: 'Loan Management',
    name: 'View Active Loans',
    status: 'complete',
    implementation: 'lib/actions/loan.ts',
    notes: 'Disbursed loans',
  },
  {
    category: 'Loan Management',
    name: 'Loan Details & Schedule',
    status: 'complete',
    implementation: 'app/dashboard/user/loans/[id]/page.tsx',
    notes: 'Repayment schedule, next payment, late fees',
  },
  {
    category: 'Loan Management',
    name: 'Payment History',
    status: 'complete',
    implementation: 'app/dashboard/user/loans/[id]/page.tsx',
    notes: 'All recorded payments',
  },
  {
    category: 'Loan Management',
    name: 'Next Payment Info',
    status: 'complete',
    implementation: 'lib/actions/loan.ts',
    notes: 'Amount due and due date',
  },
  {
    category: 'Loan Management',
    name: 'Late Fees Display',
    status: 'complete',
    implementation: 'lib/actions/loan.ts',
    notes: 'Current late fees if overdue',
  },

  // USER FEATURES - Agreements
  {
    category: 'Agreements',
    name: 'Sign Agreement',
    status: 'complete',
    implementation: 'app/dashboard/user/agree/[agreement_id]/page.tsx',
    notes: 'Collect signature for loan agreement',
  },
  {
    category: 'Agreements',
    name: 'View Signed Agreement',
    status: 'complete',
    implementation: 'app/dashboard/user/agreements/[agreement_id]/page.tsx',
    notes: 'Download/view executed agreement',
  },
  {
    category: 'Agreements',
    name: 'Agreement Status',
    status: 'complete',
    implementation: 'lib/actions/loan.ts',
    notes: 'pending, signed, executed',
  },

  // USER FEATURES - Profile
  {
    category: 'Profile',
    name: 'View Profile Info',
    status: 'complete',
    implementation: 'lib/actions/auth.ts getCurrentUser()',
    notes: 'Get user details from /client/auth/users/me',
  },
  {
    category: 'Profile',
    name: 'Change Password',
    status: 'complete',
    implementation: 'app/dashboard/user/change-password/page.tsx',
    notes: 'Secure password change',
  },

  // ADMIN FEATURES - Authentication
  {
    category: 'Admin - Authentication',
    name: 'Staff Login',
    status: 'complete',
    implementation: 'app/admin/login/page.tsx',
    notes: 'Separate staff authentication',
  },
  {
    category: 'Admin - Authentication',
    name: 'Staff Session Management',
    status: 'complete',
    implementation: 'middleware.ts + lib/actions/admin.ts',
    notes: '12-hour session, httpOnly cookies',
  },
  {
    category: 'Admin - Authentication',
    name: 'Logout',
    status: 'complete',
    implementation: 'lib/actions/admin.ts logoutStaff()',
    notes: 'Clears auth cookies',
  },

  // ADMIN FEATURES - Dashboard
  {
    category: 'Admin - Dashboard',
    name: 'Admin Dashboard Overview',
    status: 'complete',
    implementation: 'app/admin/dashboard/page.tsx',
    notes: 'Multi-tab interface',
  },
  {
    category: 'Admin - Dashboard',
    name: 'Dashboard Tabs',
    status: 'complete',
    implementation: 'app/admin/dashboard/page.tsx',
    notes: 'applications, disbursements, loans, system, agreements',
  },

  // ADMIN FEATURES - Application Management
  {
    category: 'Admin - Application Management',
    name: 'View All Applications',
    status: 'complete',
    implementation: 'app/admin/dashboard/page.tsx - Applications tab',
    notes: 'Search, filter, sort',
  },
  {
    category: 'Admin - Application Management',
    name: 'Pending Applications Queue',
    status: 'complete',
    implementation: 'lib/actions/admin.ts getPendingApplications()',
    notes: 'For staff review',
  },
  {
    category: 'Admin - Application Management',
    name: 'Application Review',
    status: 'complete',
    implementation: 'app/admin/dashboard/applications/[id]/page.tsx',
    notes: 'Full details, documents, approve/reject',
  },
  {
    category: 'Admin - Application Management',
    name: 'Approve Application',
    status: 'complete',
    implementation: 'lib/actions/admin.ts approveApplication()',
    notes: 'Moves to approved status',
  },
  {
    category: 'Admin - Application Management',
    name: 'Reject Application',
    status: 'complete',
    implementation: 'lib/actions/admin.ts rejectApplication()',
    notes: 'With optional rejection reason',
  },

  // ADMIN FEATURES - Loan Management
  {
    category: 'Admin - Loan Management',
    name: 'Disburse Loan',
    status: 'complete',
    implementation: 'lib/actions/admin.ts disburseLoan()',
    notes: 'Approve and disburse, creates repayment schedule',
  },
  {
    category: 'Admin - Loan Management',
    name: 'View Loan Details',
    status: 'complete',
    implementation: 'app/admin/dashboard/page.tsx - Loans tab',
    notes: 'Schedule, payments, late fees',
  },
  {
    category: 'Admin - Loan Management',
    name: 'Repayment Schedule',
    status: 'complete',
    implementation: 'lib/actions/admin.ts getAdminRepaymentSchedule()',
    notes: 'Full schedule with status',
  },
  {
    category: 'Admin - Loan Management',
    name: 'Payment Recording',
    status: 'complete',
    implementation: 'app/admin/dashboard/page.tsx - Payment modal',
    notes: 'Record payments with method and reference',
  },
  {
    category: 'Admin - Loan Management',
    name: 'Late Fee Calculation',
    status: 'complete',
    implementation: 'lib/actions/admin.ts getAdminCurrentLateFees()',
    notes: 'Current late fees if overdue',
  },
  {
    category: 'Admin - Loan Management',
    name: 'Late Fee Recalculation',
    status: 'complete',
    implementation: 'lib/actions/admin.ts recalculateLateFees()',
    notes: 'Force recalculate late fees',
  },
  {
    category: 'Admin - Loan Management',
    name: 'Payment History',
    status: 'complete',
    implementation: 'lib/actions/admin.ts getAdminPaymentHistory()',
    notes: 'All payments for a loan',
  },

  // ADMIN FEATURES - Agreements
  {
    category: 'Admin - Agreements',
    name: 'View Agreements',
    status: 'complete',
    implementation: 'app/admin/dashboard/page.tsx - Agreements tab',
    notes: 'All agreements',
  },
  {
    category: 'Admin - Agreements',
    name: 'Agreement Signatures',
    status: 'complete',
    implementation: 'lib/actions/admin.ts getAdminSignatureStatus()',
    notes: 'Track signature status',
  },
  {
    category: 'Admin - Agreements',
    name: 'View Signed Document',
    status: 'complete',
    implementation: 'lib/actions/admin.ts getAdminSignedDocument()',
    notes: 'Download/view executed agreement',
  },

  // ADMIN FEATURES - Staff Management
  {
    category: 'Admin - Staff Management',
    name: 'Register New Staff',
    status: 'partial',
    implementation: 'app/admin/dashboard/register/page.tsx',
    notes: 'Form exists, needs verification',
  },

  // SHARED FEATURES
  {
    category: 'Shared - UI',
    name: 'Dark Mode',
    status: 'complete',
    implementation: 'globals.css + Tailwind dark: classes',
    notes: 'Full dark mode support',
  },
  {
    category: 'Shared - UI',
    name: 'Loading States',
    status: 'complete',
    implementation: 'AsyncState components',
    notes: 'Loading, Error, Empty state components',
  },
  {
    category: 'Shared - UI',
    name: 'Error Handling',
    status: 'complete',
    implementation: 'ErrorBoundary + error pages',
    notes: 'Error boundary and detailed error messages',
  },
  {
    category: 'Shared - Navigation',
    name: 'Navigation Bar',
    status: 'complete',
    implementation: 'app/layout.tsx',
    notes: 'Responsive nav with auth state',
  },
  {
    category: 'Shared - Navigation',
    name: 'Responsive Design',
    status: 'complete',
    implementation: 'All pages use Tailwind responsive classes',
    notes: 'Mobile-first, works on all screens',
  },
  {
    category: 'Shared - Security',
    name: 'Route Protection',
    status: 'complete',
    implementation: 'middleware.ts',
    notes: 'Client and admin routes protected',
  },
  {
    category: 'Shared - Security',
    name: 'CSRF Protection',
    status: 'complete',
    implementation: 'sameSite: strict cookies',
    notes: 'Secure cookie settings',
  },
  {
    category: 'Shared - Security',
    name: 'XSS Protection',
    status: 'complete',
    implementation: 'httpOnly cookies',
    notes: 'Cannot be accessed by JavaScript',
  },
];

export function getFeatureStats() {
  return {
    total: FEATURES.length,
    complete: FEATURES.filter((f) => f.status === 'complete').length,
    partial: FEATURES.filter((f) => f.status === 'partial').length,
    missing: FEATURES.filter((f) => f.status === 'missing').length,
    working: FEATURES.filter((f) => f.status === 'working').length,
  };
}

export function getMissingFeatures(): Feature[] {
  return FEATURES.filter((f) => f.status === 'missing');
}

export function getPartialFeatures(): Feature[] {
  return FEATURES.filter((f) => f.status === 'partial');
}
