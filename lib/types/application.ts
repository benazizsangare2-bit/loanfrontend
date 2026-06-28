/**
 * Loan Application Form Data Types
 * Used throughout the ApplicationWizard and related components
 */

export interface PersonalInfo {
  full_name: string;
  national_id: string;
  gender: 'male' | 'female';
  date_of_birth: string;
  marital_status: 'single' | 'married' | 'divorced' | 'widowed';
  number_of_dependents?: number;
}

export interface AddressInfo {
  residential_address: string;
  city: string;
  country: string;
  gps_location?: string;
}

export interface EmploymentInfo {
  employment_status: 'employed' | 'self_employed' | 'unemployed';
  // For employed
  employer_name?: string;
  job_title?: string;
  monthly_salary?: number;
  length_of_employment_years?: number;
  // For self-employed
  business_name?: string;
  business_type?: string;
  monthly_business_income?: number;
  years_in_business?: number;
}

export interface FinancialInfo {
  bank_name: string;
  account_number: string;
  account_type: 'savings' | 'checking' | 'other';
  monthly_expenses?: number;
  other_income?: number;
  other_liabilities?: number;
}

export interface LoanDetailsInfo {
  loan_purpose: string;
  loan_amount: number;
  loan_tenor: number; // months
}

export interface GuarantorInfo {
  guarantor_name?: string;
  guarantor_phone?: string;
  guarantor_relationship?: string;
  guarantor_address?: string;
}

export interface DocumentsInfo {
  national_id_doc?: File | string;
  proof_of_address_doc?: File | string;
  salary_slip_doc?: File | string;
  bank_statement_doc?: File | string;
}

export interface ApplicationFormData
  extends PersonalInfo,
    AddressInfo,
    EmploymentInfo,
    FinancialInfo,
    LoanDetailsInfo,
    GuarantorInfo,
    DocumentsInfo {
  application_id?: string;
  [key: string]: unknown;
}

// Type guards
export function isValidPersonalInfo(data: unknown): data is PersonalInfo {
  if (typeof data !== 'object' || data === null) return false;
  const obj = data as any;
  return (
    typeof obj.full_name === 'string' &&
    typeof obj.national_id === 'string' &&
    ['male', 'female'].includes(obj.gender) &&
    typeof obj.date_of_birth === 'string' &&
    ['single', 'married', 'divorced', 'widowed'].includes(obj.marital_status)
  );
}

export function isValidEmploymentInfo(data: unknown): data is EmploymentInfo {
  if (typeof data !== 'object' || data === null) return false;
  const obj = data as any;
  return ['employed', 'self_employed', 'unemployed'].includes(obj.employment_status);
}
