"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  createDraft,
  updateDraft,
  submitApplication,
} from "@/lib/actions/loan";
import DocumentUpload from "@/components/loan/DocumentUpload";
import {
  FaCheck,
  FaChevronRight,
  FaChevronLeft,
  FaSpinner,
} from "react-icons/fa";

const MIN_AGE = 18;
const MAX_DURATION = 60;

const steps = [
  "Personal",
  "Address",
  "Employment",
  "Financial",
  "Loan Details",
  "Guarantor",
  "Documents",
];

const TOGGLE_CLEAR_MAP: Record<string, string[]> = {
  has_guarantor: ["guarantor_name", "guarantor_phone", "guarantor_relationship", "guarantor_address", "guarantor_occupation", "guarantor_id_number"],
  has_collateral: ["collateral_description"],
  has_existing_loans: ["existing_loan_details"],
};

type FieldErrors = Record<string, string>;

function calcAge(dob: string): number {
  const birth = new Date(dob);
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const mDiff = today.getMonth() - birth.getMonth();
  if (mDiff < 0 || (mDiff === 0 && today.getDate() < birth.getDate())) age--;
  return age;
}

function validateField(name: string, value: unknown, formData: Record<string, unknown>): string {
  if (value === "" || value === undefined || value === null) return "";

  switch (name) {
    case "full_name":
      if (typeof value === "string" && value.trim().length < 2)
        return "Name must be at least 2 characters";
      if (typeof value === "string" && value.length > 100)
        return "Name must not exceed 100 characters";
      break;
    case "phone_number":
    case "guarantor_phone": {
      const digits = String(value).replace(/\D/g, "");
      if (digits.length < 10) return "Must contain at least 10 digits";
      if (digits.length > 15) return "Must not exceed 15 digits";
      break;
    }
    case "email_address": {
      const emailStr = String(value);
      if (emailStr.includes("@") && emailStr.includes(".")) break;
      return "Invalid email address";
    }
    case "date_of_birth":
      if (typeof value === "string" && value) {
        if (isNaN(Date.parse(value))) return "Invalid date format";
        if (new Date(value) > new Date()) return "Date of birth cannot be in the future";
        if (calcAge(value) < MIN_AGE) return `You must be at least ${MIN_AGE} years old`;
      }
      break;
    case "monthly_salary":
    case "monthly_business_income":
    case "monthly_income":
    case "monthly_expenses":
    case "savings_balance":
    case "other_income_amount":
      if (typeof value === "number" && value < 0) return "Cannot be negative";
      break;
    case "length_of_employment_years":
    case "years_in_business":
    case "number_of_dependents":
      if (typeof value === "number" && value < 0) return "Cannot be negative";
      if (typeof value === "number" && value > 100) return "Value seems too high";
      break;
    case "amount_requested":
      if (typeof value === "number" && value <= 0) return "Must be greater than zero";
      if (typeof value === "number" && value > 10000000) return "Amount seems too high";
      break;
    case "duration_requested":
      if (typeof value === "number" && value <= 0) return "Must be greater than zero";
      if (typeof value === "number" && value > MAX_DURATION) return `Must not exceed ${MAX_DURATION} months`;
      break;
    case "national_id":
      if (typeof value === "string" && value.trim().length < 3)
        return "National ID is too short";
      break;
    case "collateral_description":
      if (formData.has_collateral === true && (!value || (typeof value === "string" && !value.trim())))
        return "Collateral description is required when has collateral is yes";
      break;
    case "guarantor_name":
      if (formData.has_guarantor === true && (!value || (typeof value === "string" && !value.trim())))
        return "Guarantor name is required when has guarantor is yes";
      break;
    case "guarantor_phone":
      if (formData.has_guarantor === true && (!value || (typeof value === "string" && !value.trim())))
        return "Guarantor phone is required when has guarantor is yes";
      break;
    case "existing_loan_details":
      if (formData.has_existing_loans === true && (!value || (typeof value === "string" && !value.trim())))
        return "Existing loan details are required";
      break;
    case "employment_status":
      if (!["employed", "self_employed", "unemployed"].includes(String(value)))
        return "Invalid employment status";
      break;
    case "gender":
      if (!["male", "female"].includes(String(value)))
        return "Invalid gender selection";
      break;
    case "marital_status":
      if (!["single", "married", "divorced", "widowed"].includes(String(value)))
        return "Invalid marital status";
      break;
    case "preferred_repayment_method":
      if (!["bank_transfer", "mobile_money", "cash"].includes(String(value)))
        return "Invalid repayment method";
      break;
  }
  return "";
}

export default function ApplicationWizard({
  initialData,
}: {
  initialData: any;
}) {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<any>(initialData || {});
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [applicationId, setApplicationId] = useState<string | null>(
    initialData?.application_id || null,
  );
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const validateSingleField = useCallback(
    (name: string, value: unknown) => {
      const err = validateField(name, value, formData);
      setFieldErrors((prev) => {
        if (err) return { ...prev, [name]: err };
        const { [name]: _, ...rest } = prev;
        return rest;
      });
    },
    [formData],
  );

  const clearToggleDependents = (toggleName: string, toggleValue: unknown, currentData: any): any => {
    const cleared = TOGGLE_CLEAR_MAP[toggleName];
    if (!cleared) return currentData;
    const isClearing = toggleValue === false || toggleValue === "false";
    if (!isClearing) return currentData;
    const updated = { ...currentData };
    for (const field of cleared) {
      delete updated[field];
    }
    return updated;
  };

  const clearEmploymentOpposite = (newStatus: string, currentData: any): any => {
    const updated = { ...currentData };
    if (newStatus === "employed") {
      for (const f of ["business_name", "business_type", "business_location", "monthly_business_income", "years_in_business"]) {
        delete updated[f];
      }
    } else if (newStatus === "self_employed") {
      for (const f of ["employer_name", "job_title", "monthly_salary", "length_of_employment_years"]) {
        delete updated[f];
      }
    } else if (newStatus === "unemployed") {
      for (const f of ["employer_name", "job_title", "monthly_salary", "length_of_employment_years", "business_name", "business_type", "business_location", "monthly_business_income", "years_in_business"]) {
        delete updated[f];
      }
    }
    return updated;
  };

  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >,
  ) => {
    const { name, value, type } = e.target as any;
    let finalValue: any = value;

    if (type === "number") {
      finalValue = value === "" ? "" : Number(value);
    } else if (type === "checkbox") {
      finalValue = (e.target as HTMLInputElement).checked;
    } else if (type === "radio") {
      finalValue = value === "true" ? true : value === "false" ? false : value;
    }

    setFormData((prev: any) => {
      let updated = { ...prev, [name]: finalValue };
      if (name === "employment_status") {
        updated = clearEmploymentOpposite(String(finalValue), updated);
      }
      updated = clearToggleDependents(name, finalValue, updated);
      return updated;
    });
    validateSingleField(name, finalValue);

    if (name === "monthly_income" || name === "monthly_expenses") {
      const income = name === "monthly_income" ? finalValue : formData.monthly_income;
      const expenses = name === "monthly_expenses" ? finalValue : formData.monthly_expenses;
      if (typeof income === "number" && typeof expenses === "number" && expenses > income) {
        setFieldErrors((prev) => ({ ...prev, monthly_expenses: "Monthly expenses should not exceed monthly income" }));
      } else {
        setFieldErrors((prev) => {
          const { monthly_expenses: _, ...rest } = prev;
          return rest;
        });
      }
    }
  };

  const handleBlur = (
    e: React.FocusEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >,
  ) => {
    const { name, value } = e.target;
    validateSingleField(name, value);
  };

  const renderInput = (
    label: string,
    name: string,
    type: string = "text",
    required: boolean = false,
    extraProps: any = {},
  ) => {
    const error = fieldErrors[name];
    return (
      <div className="mb-4">
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
        <input
          type={type}
          name={name}
          value={formData[name] ?? ""}
          onChange={handleInputChange}
          onBlur={handleBlur}
          required={required}
          className={`w-full px-4 py-2 border rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none transition-all ${
            error
              ? "border-red-500 dark:border-red-500"
              : "border-slate-300 dark:border-slate-700"
          }`}
          {...extraProps}
        />
        {extraProps.helpertext && !error && (
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{extraProps.helpertext}</p>
        )}
        {error && (
          <p className="mt-1 text-xs text-red-500">{error}</p>
        )}
      </div>
    );
  };

  const renderSelect = (
    label: string,
    name: string,
    options: { label: string; value: string }[],
    required: boolean = false,
    extraProps: any = {},
  ) => {
    const error = fieldErrors[name];
    return (
      <div className="mb-4">
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
        <select
          name={name}
          value={formData[name] ?? ""}
          onChange={handleInputChange}
          onBlur={handleBlur}
          required={required}
          className={`w-full px-4 py-2 border rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none transition-all ${
            error
              ? "border-red-500 dark:border-red-500"
              : "border-slate-300 dark:border-slate-700"
          }`}
        >
          <option value="">Select an option</option>
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        {extraProps.helpertext && !error && (
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{extraProps.helpertext}</p>
        )}
        {error && (
          <p className="mt-1 text-xs text-red-500">{error}</p>
        )}
      </div>
    );
  };

  const handleNext = async () => {
    setIsLoading(true);
    setError(null);

    try {
      let res;
      if (!applicationId) {
        res = await createDraft(formData);
        if (res.success && res.data && res.data.application_id) {
          setApplicationId(res.data.application_id);
        }
      } else {
        res = await updateDraft(applicationId, formData);
      }

      if (!res?.success && res) {
        if (res.status === 401) {
          router.push("/login?expired=true");
          return;
        }
        setError(res.message || "Failed to save draft.");
        setIsLoading(false);
        return;
      }

      setCurrentStep((prev) => prev + 1);
    } catch (err) {
      setError("Network error. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleBack = () => {
    setCurrentStep((prev) => prev - 1);
    setError(null);
  };

  const handleSubmit = async () => {
    setIsLoading(true);
    setError(null);

    const docErrors: string[] = [];
    const requiredDocs: { field: string; label: string }[] = [
      { field: "national_id_document_path", label: "National ID Document" },
      { field: "proof_of_address_path", label: "Proof of Address" },
    ];
    if (formData.employment_status === "employed") {
      requiredDocs.push({ field: "salary_slip_path", label: "Salary Slip" });
    }
    if (formData.employment_status === "self_employed") {
      requiredDocs.push({ field: "business_license_path", label: "Business License" });
    }
    if (formData.has_collateral === true || formData.has_collateral === "true") {
      requiredDocs.push({ field: "collateral_document_path", label: "Collateral Document" });
    }
    for (const doc of requiredDocs) {
      if (!formData[doc.field]) {
        docErrors.push(`${doc.label} is required`);
      }
    }
    if (docErrors.length > 0) {
      setError("Please upload all required documents: " + docErrors.join(", "));
      setIsLoading(false);
      return;
    }

    try {
      if (applicationId) {
        const updateRes = await updateDraft(applicationId, formData);
        if (updateRes?.status === 401) {
          router.push("/login?expired=true");
          return;
        }
        if (!updateRes?.success) {
          setError(updateRes?.message || "Failed to save application data.");
          setIsLoading(false);
          return;
        }

        const res = await submitApplication(applicationId);
        if (res.success) {
          router.push("/dashboard");
          return;
        }
        if (res.status === 401) {
          router.push("/login?expired=true");
          return;
        }
        setError(res.message || "Failed to submit application.");
      } else {
        setError("Application ID not found. Please start over.");
      }
    } catch (err) {
      setError("Network error. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const renderStep1 = () => (
    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6">
        Personal Information
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {renderInput("Full Name", "full_name", "text", true, {
          placeholder: "John Doe",
          maxLength: 100,
          helpertext: "Enter your full legal name as shown on your ID",
        })}
        {renderInput("National ID Number", "national_id", "text", true, {
          placeholder: "e.g. 1-23456-78901-23-4",
          maxLength: 50,
          helpertext: "Enter your national ID/passport number",
        })}
        {renderSelect(
          "Gender",
          "gender",
          [
            { label: "Male", value: "male" },
            { label: "Female", value: "female" },
          ],
          true,
        )}
        {renderInput("Date of Birth", "date_of_birth", "date", true, {
          max: new Date().toISOString().split("T")[0],
          helpertext: `Must not be a future date. Must be at least ${MIN_AGE} years old.`,
        })}
        {renderInput("Phone Number", "phone_number", "tel", true, {
          placeholder: "+250788123456",
          maxLength: 20,
          helpertext: "At least 10 digits required",
        })}
        {renderInput("Email Address", "email_address", "email", true, {
          placeholder: "you@example.com",
          maxLength: 100,
          helpertext: "We will send updates to this email",
        })}
        {renderSelect(
          "Marital Status",
          "marital_status",
          [
            { label: "Single", value: "single" },
            { label: "Married", value: "married" },
            { label: "Divorced", value: "divorced" },
            { label: "Widowed", value: "widowed" },
          ],
          true,
        )}
        {renderInput("Number of Dependents", "number_of_dependents", "number", false, {
          min: 0,
          max: 50,
          helpertext: "Number of people financially dependent on you",
        })}
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6">
        Address Information
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="md:col-span-2">
          {renderInput("Residential Address", "residential_address", "text", true, {
            placeholder: "Street, building, apartment number",
            maxLength: 200,
          })}
        </div>
        {renderInput("City", "city", "text", true, {
          placeholder: "Kigali",
          maxLength: 100,
        })}
        {renderInput("Country", "country", "text", true, {
          placeholder: "Rwanda",
          maxLength: 100,
        })}
        <div className="md:col-span-2">
          {renderInput("GPS Location (Optional)", "gps_location", "text", false, {
            placeholder: "-1.9441, 30.0619",
            maxLength: 100,
            helpertext: "Optional: enter coordinates or Google Maps link",
          })}
        </div>
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6">
        Employment Information
      </h2>
      {renderSelect(
        "Employment Status",
        "employment_status",
        [
          { label: "Employed", value: "employed" },
          { label: "Self Employed", value: "self_employed" },
          { label: "Unemployed", value: "unemployed" },
        ],
        true,
      )}

      {formData.employment_status === "employed" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-lg">
          {renderInput("Employer Name", "employer_name", "text", true, {
            placeholder: "Company name",
            maxLength: 100,
          })}
          {renderInput("Job Title", "job_title", "text", true, {
            placeholder: "Your position",
            maxLength: 100,
          })}
          {renderInput("Monthly Salary", "monthly_salary", "number", true, {
            min: 0,
            helpertext: "Your gross monthly salary",
          })}
          {renderInput("Years of Employment", "length_of_employment_years", "number", true, {
            min: 0,
            max: 70,
            placeholder: "e.g. 5",
            helpertext: "Cannot be negative",
          })}
        </div>
      )}

      {formData.employment_status === "self_employed" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-lg">
          {renderInput("Business Name", "business_name", "text", true, {
            placeholder: "Your business name",
            maxLength: 200,
          })}
          {renderInput("Business Type", "business_type", "text", true, {
            placeholder: "e.g. Retail, Agriculture, Technology",
            maxLength: 100,
          })}
          {renderInput("Monthly Business Income", "monthly_business_income", "number", true, {
            min: 0,
            helpertext: "Your average monthly business revenue",
          })}
          {renderInput("Years in Business", "years_in_business", "number", true, {
            min: 0,
            max: 100,
            placeholder: "e.g. 3",
            helpertext: "Cannot be negative",
          })}
        </div>
      )}
    </div>
  );

  const renderStep4 = () => (
    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6">
        Financial Information
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {renderInput("Monthly Income", "monthly_income", "number", true, {
          min: 0,
          placeholder: "0",
          helpertext: "Your total monthly income from all sources",
        })}
        {renderInput("Monthly Expenses", "monthly_expenses", "number", true, {
          min: 0,
          placeholder: "0",
          helpertext: "Your estimated monthly expenses",
        })}
        {renderInput("Other Income Sources", "other_income_sources", "text", false, {
          placeholder: "e.g. Freelance, rental income, investments",
          maxLength: 200,
        })}
        {renderInput("Other Income Amount", "other_income_amount", "number", false, {
          min: 0,
          placeholder: "0",
          helpertext: "Cannot be negative",
        })}
        {renderInput("Savings Balance", "savings_balance", "number", false, {
          min: 0,
          placeholder: "0",
          helpertext: "Current savings or bank balance",
        })}
        {renderSelect(
          "Has Existing Loans",
          "has_existing_loans",
          [
            { label: "Yes", value: "true" },
            { label: "No", value: "false" },
          ],
          true,
        )}
        {(formData.has_existing_loans === true || formData.has_existing_loans === "true") && (
          <div className="md:col-span-2">
            {renderInput("Existing Loan Details", "existing_loan_details", "text", true, {
              placeholder: "Describe your existing loans, amounts, and payment status",
              maxLength: 500,
            })}
          </div>
        )}
        {renderInput("Bank Name", "bank_name", "text", false, {
          placeholder: "e.g. Bank of Kigali",
          maxLength: 100,
        })}
        {renderInput("Bank Account Number", "bank_account_number", "text", false, {
          placeholder: "Account number",
          maxLength: 50,
        })}
      </div>
    </div>
  );

  const renderStep5 = () => (
    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6">
        Loan Details
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {renderInput("Amount Requested", "amount_requested", "number", true, {
          min: 1,
          placeholder: "100000",
          helpertext: "Minimum: 1 — must be greater than zero",
        })}
        {renderInput(`Duration Requested (Months 1-${MAX_DURATION})`, "duration_requested", "number", true, {
          min: 1,
          max: MAX_DURATION,
          placeholder: "12",
          helpertext: `Between 1 and ${MAX_DURATION} months`,
        })}
        <div className="md:col-span-2">
          {renderInput("Loan Purpose", "loan_purpose", "text", true, {
            placeholder: "e.g. Business expansion, School fees, Emergency",
            maxLength: 200,
          })}
        </div>
        {renderSelect(
          "Preferred Repayment Method",
          "preferred_repayment_method",
          [
            { label: "Bank Transfer", value: "bank_transfer" },
            { label: "Mobile Money", value: "mobile_money" },
            { label: "Cash", value: "cash" },
          ],
          true,
        )}
        {renderSelect(
          "Has Collateral",
          "has_collateral",
          [
            { label: "Yes", value: "true" },
            { label: "No", value: "false" },
          ],
          true,
        )}
        {(formData.has_collateral === true || formData.has_collateral === "true") && (
          <div className="md:col-span-2">
            {renderInput("Collateral Description", "collateral_description", "text", true, {
              placeholder: "Describe the collateral: type, estimated value, location",
              maxLength: 500,
              helpertext: "Required when has collateral is yes",
            })}
          </div>
        )}
      </div>
    </div>
  );

  const renderStep6 = () => (
    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6">
        Guarantor Information
      </h2>
      <div className="bg-amber-50 dark:bg-amber-900/20 p-4 rounded-lg border border-amber-200 dark:border-amber-800 mb-6">
        <p className="text-sm text-amber-800 dark:text-amber-300">
          Providing a guarantor may strengthen your application, but it is not required.
        </p>
      </div>
      {renderSelect(
        "Has Guarantor",
        "has_guarantor",
        [
          { label: "Yes", value: "true" },
          { label: "No", value: "false" },
        ],
        true,
      )}
      {(formData.has_guarantor === true || formData.has_guarantor === "true") && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-lg">
          {renderInput("Guarantor Name", "guarantor_name", "text", true, {
            placeholder: "Full name of guarantor",
            maxLength: 100,
            helpertext: "Required when has guarantor is yes",
          })}
          {renderInput("Relationship", "guarantor_relationship", "text", false, {
            placeholder: "e.g. Parent, Sibling, Friend, Employer",
            maxLength: 50,
          })}
          {renderInput("Phone Number", "guarantor_phone", "tel", false, {
            placeholder: "+250788123456",
            maxLength: 20,
            helpertext: "Required when has guarantor is yes — at least 10 digits",
          })}
          {renderInput("ID Number", "guarantor_id_number", "text", false, {
            placeholder: "Guarantor's national ID",
            maxLength: 50,
          })}
          <div className="md:col-span-2">
            {renderInput("Guarantor Address", "guarantor_address", "text", false, {
              placeholder: "Guarantor's residential address",
              maxLength: 200,
            })}
          </div>
          {renderInput("Occupation", "guarantor_occupation", "text", false, {
            placeholder: "Guarantor's job or business",
            maxLength: 100,
          })}
        </div>
      )}
    </div>
  );

  const renderStep7 = () => (
    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6">
        Document Upload
      </h2>
      <DocumentUpload
        applicationId={applicationId ? Number(applicationId) : null}
        formData={formData}
        setFormData={setFormData}
        employmentStatus={formData.employment_status}
        hasCollateral={formData.has_collateral === true || formData.has_collateral === "true"}
      />
      <div className="bg-blue-50 dark:bg-blue-900/30 p-4 rounded-lg mt-6 border border-blue-100 dark:border-blue-800">
        <p className="text-sm text-blue-800 dark:text-blue-300">
          Almost done! Please review your information and click Submit
          Application when you are ready. By submitting, you agree to our terms
          and conditions.
        </p>
      </div>
    </div>
  );

  return (
    <div>
      <div className="mb-8">
        <div className="hidden md:flex justify-between items-center relative">
          <div className="absolute left-0 top-1/2 transform -translate-y-1/2 w-full h-1 bg-slate-200 dark:bg-slate-800 z-0"></div>
          <div
            className="absolute left-0 top-1/2 transform -translate-y-1/2 h-1 bg-blue-600 transition-all duration-500 z-0"
            style={{
              width: `${((currentStep - 1) / (steps.length - 1)) * 100}%`,
            }}
          ></div>

          {steps.map((label, index) => {
            const stepNum = index + 1;
            const isCompleted = stepNum < currentStep;
            const isCurrent = stepNum === currentStep;

            return (
              <div
                key={label}
                className="relative z-10 flex flex-col items-center"
              >
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all duration-300 border-2 ${
                    isCompleted
                      ? "bg-blue-600 border-blue-600 text-white"
                      : isCurrent
                        ? "bg-white dark:bg-slate-900 border-blue-600 text-blue-600"
                        : "bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-400"
                  }`}
                >
                  {isCompleted ? <FaCheck /> : stepNum}
                </div>
                <span
                  className={`absolute -bottom-6 text-xs font-medium whitespace-nowrap ${
                    isCurrent
                      ? "text-blue-600 dark:text-blue-400"
                      : "text-slate-500 dark:text-slate-400"
                  }`}
                >
                  {label}
                </span>
              </div>
            );
          })}
        </div>

        <div className="md:hidden flex flex-col items-center">
          <p className="text-sm font-medium text-slate-500 mb-2">
            Step {currentStep} of {steps.length}:{" "}
            <span className="text-slate-900 dark:text-white">
              {steps[currentStep - 1]}
            </span>
          </p>
          <div className="w-full bg-slate-200 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
            <div
              className="bg-blue-600 h-full transition-all duration-500"
              style={{ width: `${(currentStep / steps.length) * 100}%` }}
            ></div>
          </div>
        </div>
      </div>

      <div className="mt-12 md:mt-16 mb-8 min-h-[300px]">
        {error && (
          <div className="mb-6 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 p-4 rounded-lg text-sm flex items-start">
            <svg
              className="w-5 h-5 mr-2 mt-0.5 flex-shrink-0"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                clipRule="evenodd"
              />
            </svg>
            <span>{error}</span>
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            currentStep === steps.length ? handleSubmit() : handleNext();
          }}
        >
          {currentStep === 1 && renderStep1()}
          {currentStep === 2 && renderStep2()}
          {currentStep === 3 && renderStep3()}
          {currentStep === 4 && renderStep4()}
          {currentStep === 5 && renderStep5()}
          {currentStep === 6 && renderStep6()}
          {currentStep === 7 && renderStep7()}

          <div className="mt-10 flex justify-between items-center pt-6 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={handleBack}
              disabled={currentStep === 1 || isLoading}
              className={`px-6 py-2.5 rounded-lg font-medium flex items-center transition-all ${
                currentStep === 1
                  ? "opacity-0 cursor-default"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
              }`}
            >
              <FaChevronLeft className="mr-2 h-3 w-3" /> Back
            </button>

            <button
              type="submit"
              disabled={isLoading}
              className="px-6 py-2.5 rounded-lg font-medium bg-blue-600 text-white hover:bg-blue-700 transition-all flex items-center shadow-sm disabled:opacity-70"
            >
              {isLoading ? (
                <>
                  <FaSpinner className="animate-spin mr-2" /> Saving...
                </>
              ) : currentStep === steps.length ? (
                <>
                  Submit Application <FaCheck className="ml-2 h-3 w-3" />
                </>
              ) : (
                <>
                  Next Step <FaChevronRight className="ml-2 h-3 w-3" />
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
