"use client";

import { useState } from "react";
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

const steps = [
  "Personal",
  "Address",
  "Employment",
  "Financial",
  "Loan Details",
  "Guarantor",
  "Documents",
];

export default function ApplicationWizard({
  initialData,
}: {
  initialData: any;
}) {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<any>(initialData || {});
  const [applicationId, setApplicationId] = useState<string | null>(
    initialData?.application_id || null,
  );
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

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

    setFormData((prev: any) => ({ ...prev, [name]: finalValue }));
  };

  const handleNext = async () => {
    setIsLoading(true);
    setError(null);

    try {
      // Create or update draft on backend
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

  // Rendering Helper Components
  const renderInput = (
    label: string,
    name: string,
    type: string = "text",
    required: boolean = false,
    extraProps: any = {},
  ) => (
    <div className="mb-4">
      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <input
        type={type}
        name={name}
        value={formData[name] || ""}
        onChange={handleInputChange}
        required={required}
        className="w-full px-4 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
        {...extraProps}
      />
    </div>
  );

  const renderSelect = (
    label: string,
    name: string,
    options: { label: string; value: string }[],
    required: boolean = false,
  ) => (
    <div className="mb-4">
      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <select
        name={name}
        value={formData[name] || ""}
        onChange={handleInputChange}
        required={required}
        className="w-full px-4 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
      >
        <option value="">Select an option</option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );

  // Render Steps
  const renderStep1 = () => (
    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500 ">
      <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6">
        Personal Information
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {renderInput("Full Name", "full_name", "text", true)}
        {renderInput("National ID number", "national_id", "text", true)}
        {renderSelect(
          "Gender",
          "gender",
          [
            { label: "Male", value: "male" },
            { label: "Female", value: "female" },
          ],
          true,
        )}
        {renderInput("Date of Birth", "date_of_birth", "date", true)}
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
        {renderInput(
          "Number of Dependents",
          "number_of_dependents",
          "number",
          false,
          { min: 0 },
        )}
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
          {renderInput(
            "Residential Address",
            "residential_address",
            "text",
            true,
          )}
        </div>
        {renderInput("City", "city", "text", true)}
        {renderInput("Country", "country", "text", true)}
        <div className="md:col-span-2">
          {renderInput(
            "GPS Location (Optional)",
            "gps_location",
            "text",
            false,
          )}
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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          {renderInput("Employer Name", "employer_name", "text", true)}
          {renderInput("Job Title", "job_title", "text", true)}
          {renderInput("Monthly Salary", "monthly_salary", "number", true)}
          {renderInput(
            "Years of Employment",
            "length_of_employment_years",
            "number",
            true,
          )}
        </div>
      )}

      {formData.employment_status === "self_employed" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          {renderInput("Business Name", "business_name", "text", true)}
          {renderInput("Business Type", "business_type", "text", true)}
          {renderInput(
            "Monthly Business Income",
            "monthly_business_income",
            "number",
            true,
          )}
          {renderInput(
            "Years in Business",
            "years_in_business",
            "number",
            true,
          )}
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
        {renderInput("Monthly Income", "monthly_income", "number", true)}
        {renderInput("Monthly Expenses", "monthly_expenses", "number", true)}
        {renderInput(
          "Other Income Sources",
          "other_income_sources",
          "text",
          false,
        )}
        {renderInput(
          "Other Income Amount",
          "other_income_amount",
          "number",
          false,
          { min: 0 },
        )}
        {renderInput("Savings Balance", "savings_balance", "number", false)}
        {renderSelect(
          "Has Existing Loans",
          "has_existing_loans",
          [
            { label: "Yes", value: "true" },
            { label: "No", value: "false" },
          ],
          true,
        )}
        {formData.has_existing_loans === true ||
        formData.has_existing_loans === "true" ? (
          <div className="md:col-span-2">
            {renderInput(
              "Existing Loan Details",
              "existing_loan_details",
              "text",
              true,
            )}
          </div>
        ) : null}
        {renderInput("Bank Name", "bank_name", "text", false)}
        {renderInput(
          "Bank Account Number",
          "bank_account_number",
          "text",
          false,
        )}
      </div>
    </div>
  );

  const renderStep5 = () => (
    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6">
        Loan Details
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {renderInput("Amount Requested", "amount_requested", "number", true)}
        {renderInput(
          "Duration Requested (Months 1-60)",
          "duration_requested",
          "number",
          true,
          { min: 1, max: 60 },
        )}
        <div className="md:col-span-2">
          {renderInput("Loan Purpose", "loan_purpose", "text", true)}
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
        {formData.has_collateral === true ||
        formData.has_collateral === "true" ? (
          <div className="md:col-span-2">
            {renderInput(
              "Collateral Description",
              "collateral_description",
              "text",
              true,
            )}
          </div>
        ) : null}
      </div>
    </div>
  );

  const renderStep6 = () => (
    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6">
        Guarantor Information (Optional)
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {renderInput("Guarantor Name", "guarantor_name", "text", false)}
        {renderInput("Relationship", "guarantor_relationship", "text", false)}
        {renderInput("Phone Number", "guarantor_phone", "tel", false)}
        {renderInput("ID Number", "guarantor_id_number", "text", false)}
        <div className="md:col-span-2">
          {renderInput("Guarantor Address", "guarantor_address", "text", false)}
        </div>
        {renderInput("Occupation", "guarantor_occupation", "text", false)}
      </div>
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
      {/* Progress Bar */}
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

        {/* Mobile progress */}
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
