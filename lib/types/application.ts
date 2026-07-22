export interface PersonalInfo {
  full_name: string;
  national_id: string;
  gender: 'male' | 'female';
  date_of_birth: string;
  phone_number: string;
  email_address: string;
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
  employer_name?: string;
  job_title?: string;
  monthly_salary?: number;
  length_of_employment_years?: number;
  business_name?: string;
  business_type?: string;
  business_location?: string;
  monthly_business_income?: number;
  years_in_business?: number;
}

export interface FinancialInfo {
  monthly_income: number;
  monthly_expenses: number;
  other_income_sources?: string;
  other_income_amount?: number;
  savings_balance?: number;
  has_existing_loans: boolean;
  existing_loan_details?: string;
  bank_name?: string;
  bank_account_number?: string;
}

export interface LoanDetailsInfo {
  amount_requested: number;
  duration_requested: number;
  loan_purpose: string;
  preferred_repayment_method: 'bank_transfer' | 'mobile_money' | 'cash';
  has_collateral: boolean;
  collateral_description?: string;
}

export interface GuarantorInfo {
  has_guarantor: boolean;
  guarantor_name?: string;
  guarantor_phone?: string;
  guarantor_relationship?: string;
  guarantor_address?: string;
  guarantor_occupation?: string;
  guarantor_id_number?: string;
}

export interface DocumentsInfo {
  national_id_document_path?: string;
  proof_of_address_path?: string;
  salary_slip_path?: string;
  business_license_path?: string;
  bank_statement_path?: string;
  collateral_document_path?: string;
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
  status?: string;
  [key: string]: unknown;
}

export function isValidPersonalInfo(data: unknown): data is PersonalInfo {
  if (typeof data !== 'object' || data === null) return false;
  const obj = data as any;
  return (
    typeof obj.full_name === 'string' &&
    typeof obj.national_id === 'string' &&
    ['male', 'female'].includes(obj.gender) &&
    typeof obj.date_of_birth === 'string' &&
    typeof obj.phone_number === 'string' &&
    typeof obj.email_address === 'string' &&
    ['single', 'married', 'divorced', 'widowed'].includes(obj.marital_status)
  );
}

export function isValidEmploymentInfo(data: unknown): data is EmploymentInfo {
  if (typeof data !== 'object' || data === null) return false;
  const obj = data as any;
  return ['employed', 'self_employed', 'unemployed'].includes(obj.employment_status);
}
