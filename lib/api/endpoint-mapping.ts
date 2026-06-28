/**
 * API Endpoint Coverage Map
 * Maps backend endpoints to frontend implementations
 * Used to verify all APIs are properly consumed
 */

export interface EndpointMapping {
  method: string;
  path: string;
  usedBy: string[];
  implementationStatus: 'implemented' | 'not-used' | 'unused' | 'partial';
  notes?: string;
}

export const API_MAPPINGS: EndpointMapping[] = [
  // Client Authentication
  {
    method: 'POST',
    path: '/client/auth/registerClient',
    usedBy: ['app/register/page.tsx', 'lib/actions/auth.ts'],
    implementationStatus: 'implemented',
    notes: 'Registration endpoint with OTP verification',
  },
  {
    method: 'POST',
    path: '/client/auth/verify-otp',
    usedBy: ['app/verify-otp/page.tsx', 'lib/actions/auth.ts'],
    implementationStatus: 'implemented',
    notes: 'OTP verification after registration',
  },
  {
    method: 'POST',
    path: '/client/auth/resend-otp',
    usedBy: ['app/verify-otp/page.tsx', 'lib/actions/auth.ts'],
    implementationStatus: 'implemented',
    notes: 'Resend OTP if not received',
  },
  {
    method: 'POST',
    path: '/client/auth/ClientLogin',
    usedBy: ['app/login/page.tsx', 'lib/actions/auth.ts'],
    implementationStatus: 'implemented',
    notes: 'Client login endpoint',
  },
  {
    method: 'POST',
    path: '/client/auth/forgot-password',
    usedBy: ['app/forgot-password/page.tsx', 'lib/actions/auth.ts'],
    implementationStatus: 'implemented',
    notes: 'Request password reset email',
  },
  {
    method: 'POST',
    path: '/client/auth/reset-password',
    usedBy: ['app/reset-password/page.tsx', 'lib/actions/auth.ts'],
    implementationStatus: 'implemented',
    notes: 'Reset password with token',
  },
  {
    method: 'POST',
    path: '/client/auth/change-password',
    usedBy: ['app/dashboard/user/change-password/page.tsx', 'lib/actions/auth.ts'],
    implementationStatus: 'implemented',
    notes: 'Change password for logged-in user',
  },
  {
    method: 'GET',
    path: '/client/auth/users/me',
    usedBy: ['lib/actions/auth.ts', 'app/dashboard/page.tsx'],
    implementationStatus: 'implemented',
    notes: 'Get current logged-in user details',
  },

  // Staff Authentication
  {
    method: 'POST',
    path: '/staff/auth/login',
    usedBy: ['app/admin/login/page.tsx', 'lib/actions/admin.ts'],
    implementationStatus: 'implemented',
    notes: 'Staff admin login',
  },
  {
    method: 'GET',
    path: '/staff/auth/me',
    usedBy: ['lib/actions/admin.ts'],
    implementationStatus: 'not-used',
    notes: 'No /staff/auth/me endpoint - using cookie-stored profile instead',
  },

  // Loan Management - Applications
  {
    method: 'GET',
    path: '/loans/my-applications',
    usedBy: ['lib/actions/loan.ts', 'app/dashboard/page.tsx', 'app/dashboard/user/page.tsx'],
    implementationStatus: 'implemented',
    notes: 'Get user\'s loan applications',
  },
  {
    method: 'GET',
    path: '/loans/draft',
    usedBy: ['lib/actions/loan.ts', 'app/dashboard/page.tsx'],
    implementationStatus: 'implemented',
    notes: 'Get draft application',
  },
  {
    method: 'POST',
    path: '/loans/draft/create',
    usedBy: ['lib/actions/loan.ts', 'app/dashboard/apply/ApplicationWizard.tsx'],
    implementationStatus: 'implemented',
    notes: 'Create new draft application',
  },
  {
    method: 'PATCH',
    path: '/loans/application/{id}',
    usedBy: ['lib/actions/loan.ts', 'app/dashboard/apply/ApplicationWizard.tsx'],
    implementationStatus: 'implemented',
    notes: 'Update draft application',
  },
  {
    method: 'POST',
    path: '/loans/{id}/submit',
    usedBy: ['lib/actions/loan.ts', 'app/dashboard/apply/ApplicationWizard.tsx'],
    implementationStatus: 'implemented',
    notes: 'Submit application for review',
  },

  // Loan Management - Active Loans
  {
    method: 'GET',
    path: '/loans/my-active-loans',
    usedBy: ['lib/actions/loan.ts', 'app/dashboard/page.tsx'],
    implementationStatus: 'implemented',
    notes: 'Get user\'s active loans',
  },
  {
    method: 'GET',
    path: '/loans/{id}',
    usedBy: ['lib/actions/loan.ts', 'app/dashboard/user/loans/[id]/page.tsx'],
    implementationStatus: 'implemented',
    notes: 'Get loan/agreement details',
  },

  // Loan Management - Admin Operations
  {
    method: 'GET',
    path: '/loans/pending-applications',
    usedBy: ['lib/actions/admin.ts', 'app/admin/dashboard/page.tsx'],
    implementationStatus: 'implemented',
    notes: 'Get pending applications for review',
  },
  {
    method: 'GET',
    path: '/loans/all-applications',
    usedBy: ['lib/actions/admin.ts', 'app/admin/dashboard/page.tsx'],
    implementationStatus: 'implemented',
    notes: 'Get all applications',
  },
  {
    method: 'GET',
    path: '/loans/{id}/details',
    usedBy: ['lib/actions/admin.ts', 'app/admin/dashboard/applications/[id]/page.tsx'],
    implementationStatus: 'implemented',
    notes: 'Get application details for admin review',
  },
  {
    method: 'PUT',
    path: '/loans/{id}/approve',
    usedBy: ['lib/actions/admin.ts', 'app/admin/dashboard/applications/[id]/page.tsx'],
    implementationStatus: 'implemented',
    notes: 'Approve loan application',
  },
  {
    method: 'PUT',
    path: '/loans/{id}/reject',
    usedBy: ['lib/actions/admin.ts', 'app/admin/dashboard/applications/[id]/page.tsx'],
    implementationStatus: 'implemented',
    notes: 'Reject loan application',
  },
  {
    method: 'PUT',
    path: '/loans/loan-agreement/{id}/disburse',
    usedBy: ['lib/actions/admin.ts', 'app/admin/dashboard/page.tsx'],
    implementationStatus: 'implemented',
    notes: 'Disburse approved loan',
  },

  // Payment Management
  {
    method: 'GET',
    path: '/loans/{id}/repayment-schedule',
    usedBy: ['lib/actions/loan.ts', 'lib/actions/admin.ts'],
    implementationStatus: 'implemented',
    notes: 'Get loan repayment schedule',
  },
  {
    method: 'GET',
    path: '/loans/{id}/next-payment',
    usedBy: ['lib/actions/loan.ts', 'lib/actions/admin.ts'],
    implementationStatus: 'implemented',
    notes: 'Get next payment due',
  },
  {
    method: 'GET',
    path: '/loans/{id}/payment-history',
    usedBy: ['lib/actions/loan.ts', 'lib/actions/admin.ts'],
    implementationStatus: 'implemented',
    notes: 'Get payment history',
  },
  {
    method: 'GET',
    path: '/loans/{id}/late-fees',
    usedBy: ['lib/actions/loan.ts', 'lib/actions/admin.ts'],
    implementationStatus: 'implemented',
    notes: 'Get current late fees',
  },
  {
    method: 'POST',
    path: '/payments/record',
    usedBy: ['lib/actions/admin.ts', 'app/admin/dashboard/page.tsx'],
    implementationStatus: 'implemented',
    notes: 'Record payment made by client',
  },

  // Agreements & Signatures
  {
    method: 'GET',
    path: '/signature/agreement/{id}/status',
    usedBy: ['lib/actions/loan.ts', 'lib/actions/admin.ts'],
    implementationStatus: 'implemented',
    notes: 'Get agreement signature status',
  },
  {
    method: 'GET',
    path: '/loans/{id}/agreements',
    usedBy: ['lib/actions/admin.ts', 'app/admin/dashboard/page.tsx'],
    implementationStatus: 'implemented',
    notes: 'Get agreements',
  },
  {
    method: 'GET',
    path: '/signature/agreement/{id}/document',
    usedBy: ['lib/actions/loan.ts', 'app/dashboard/user/agreements/[agreement_id]/page.tsx'],
    implementationStatus: 'implemented',
    notes: 'Get signed agreement document',
  },

  // File Upload
  {
    method: 'POST',
    path: '/api/upload',
    usedBy: ['lib/api/client.ts', 'app/dashboard/apply/ApplicationWizard.tsx'],
    implementationStatus: 'implemented',
    notes: 'Upload documents with progress tracking',
  },

  // Staff Management (Future)
  {
    method: 'POST',
    path: '/staff/register',
    usedBy: ['app/admin/dashboard/register/page.tsx'],
    implementationStatus: 'partial',
    notes: 'Register new staff member - may need verification',
  },
];

// Summary Functions
export function getImplementedCount(): number {
  return API_MAPPINGS.filter((m) => m.implementationStatus === 'implemented').length;
}

export function getNotUsedCount(): number {
  return API_MAPPINGS.filter((m) => m.implementationStatus === 'not-used').length;
}

export function getPartialCount(): number {
  return API_MAPPINGS.filter((m) => m.implementationStatus === 'partial').length;
}

export function getUnusedEndpoints(): EndpointMapping[] {
  return API_MAPPINGS.filter((m) => m.implementationStatus === 'unused');
}
