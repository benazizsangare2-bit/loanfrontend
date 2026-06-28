/**
 * Standardized API Response Types
 * All server actions should return responses that match these types
 */

export interface SuccessResponse<T> {
  success: true;
  status?: number;
  data: T;
  message?: string;
}

export interface ErrorResponse {
  success: false;
  status?: number;
  message: string;
  detail?: string;
}

export type ApiResponse<T> = SuccessResponse<T> | ErrorResponse;

// Common response types used throughout the app
export interface PaginatedResponse<T> {
  items: T[];
  total?: number;
  page?: number;
  page_size?: number;
}

export interface StaffProfile {
  employee_id: string;
  employee_name: string;
  position: string;
  name?: string;
}

export interface UserResponse {
  id: string;
  name: string;
  email: string;
  phone_number?: string;
  profession?: string;
}

export interface LoanApplication {
  application_id: string;
  status: 'draft' | 'pending' | 'under_review' | 'approved' | 'rejected' | 'disbursed' | 'cancelled';
  submitted_at?: string;
  loan_amount?: number;
  approved_amount?: number;
  [key: string]: unknown;
}

export interface LoanDetail extends LoanApplication {
  schedule?: PaymentScheduleItem[];
  next_payment?: NextPayment;
  late_fees?: number;
  payments?: Payment[];
}

export interface PaymentScheduleItem {
  payment_number: number;
  due_date: string;
  amount_due: number;
  principal: number;
  interest: number;
  status: 'pending' | 'paid' | 'overdue';
}

export interface NextPayment {
  amount_due: number;
  due_date: string;
}

export interface Payment {
  payment_id: string;
  amount_paid: number;
  payment_method: string;
  payment_date: string;
  reference_number?: string;
  notes?: string;
}

export interface Agreement {
  agreement_id: string;
  status: 'pending' | 'signed' | 'executed';
  [key: string]: unknown;
}

// Type guards
export function isSuccessResponse<T>(
  response: ApiResponse<T>
): response is SuccessResponse<T> {
  return response.success === true;
}

export function isErrorResponse(
  response: ApiResponse<any>
): response is ErrorResponse {
  return response.success === false;
}

export function isOk(response: ApiResponse<any>): response is SuccessResponse<any> {
  return response.success === true && (response.status === undefined || response.status < 400);
}
