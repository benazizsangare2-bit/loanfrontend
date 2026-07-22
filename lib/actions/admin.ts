"use server";

import { cookies } from "next/headers";
import { API_BASE_URL } from "@/lib/api/config";
import { extractArray } from "@/lib/utils/extractArray";

async function getStaffAuthHeaders() {
  const cookieStore = await cookies();
  const token = cookieStore.get("staff_access_token")?.value;
  return {
    "Content-Type": "application/json",
    Authorization: token ? `Bearer ${token}` : "",
  };
}

export async function loginStaff(formData: FormData) {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  try {
    const res = await fetch(`${API_BASE_URL}/staff/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      return {
        success: false,
        message: errorData.detail || errorData.message || "Invalid administrative credentials",
      };
    }

    const data = await res.json();

    if (data.access_token) {
      const cookieStore = await cookies();

      // Store the JWT access token in a secure httpOnly cookie
      cookieStore.set({
        name: "staff_access_token",
        value: data.access_token,
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        path: "/",
        maxAge: 60 * 60 * 12, // 12 hours
      });

      // Store the staff profile returned from the StaffToken schema so we
      // can retrieve it in getCurrentStaff() without calling the wrong endpoint.
      // The /staff/auth/login response (StaffToken) includes: employee_id,
      // employee_name, position — we persist these so auth checks work offline.
      const profilePayload = JSON.stringify({
        employee_id: data.employee_id,
        employee_name: data.employee_name,
        position: data.position,
        // include name alias so dashboard can use .name consistently
        name: data.employee_name,
      });
      cookieStore.set({
        name: "staff_profile",
        value: profilePayload,
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        path: "/",
        maxAge: 60 * 60 * 12, // must match token lifetime
      });

      return {
        success: true,
        staff: {
          employee_id: data.employee_id,
          employee_name: data.employee_name,
          position: data.position,
        },
      };
    } else {
      return { success: false, message: "No token received from administrative server." };
    }
  } catch (error) {
    console.error("Staff Login error:", error);
    return { success: false, message: "Network error occurred." };
  }
}

export async function getCurrentStaff() {
  const cookieStore = await cookies();
  const token = cookieStore.get("staff_access_token")?.value;

  if (!token) {
    return { success: false, status: 401, message: "No staff token found" };
  }

  // Read the staff profile that was stored at login time.
  // The API spec does not expose a /staff/auth/me endpoint, so we rely on
  // the profile data persisted alongside the access token cookie.
  const profileRaw = cookieStore.get("staff_profile")?.value;
  if (!profileRaw) {
    // Profile cookie missing (e.g. logged in before this fix) — force re-login.
    return { success: false, status: 401, message: "Staff profile cookie not found. Please log in again." };
  }

  try {
    const data = JSON.parse(profileRaw);
    return { success: true, status: 200, data };
  } catch {
    return { success: false, message: "Malformed staff profile data. Please log in again." };
  }
}

export async function logoutStaff() {
  const cookieStore = await cookies();
  cookieStore.delete("staff_access_token");
  cookieStore.delete("staff_profile");
  return { success: true };
}

export async function getPendingApplications() {
  try {
    const headers = await getStaffAuthHeaders();
    const res = await fetch(`${API_BASE_URL}/loans/pending`, {
      method: "GET",
      headers,
      cache: "no-store",
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      return {
        success: false,
        status: res.status,
        message: errorData.detail || errorData.message || "Failed to fetch pending applications",
      };
    }

    const data = await res.json();
    return { success: true, data: extractArray(data) };
  } catch (error) {
    console.error("getPendingApplications error:", error);
    return { success: false, message: "Network error occurred." };
  }
}

export async function getAllApplications(status?: string) {
  try {
    const headers = await getStaffAuthHeaders();
    const url = status
      ? `${API_BASE_URL}/loans/all?status=${encodeURIComponent(status)}`
      : `${API_BASE_URL}/loans/all`;

    const res = await fetch(url, {
      method: "GET",
      headers,
      cache: "no-store",
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      return {
        success: false,
        status: res.status,
        message: errorData.detail || errorData.message || "Failed to fetch all applications",
      };
    }

    const data = await res.json();
    return { success: true, data: extractArray(data) };
  } catch (error) {
    console.error("getAllApplications error:", error);
    return { success: false, message: "Network error occurred." };
  }
}

export async function getAdminApplicationDetails(applicationId: number) {
  try {
    const headers = await getStaffAuthHeaders();
    const res = await fetch(`${API_BASE_URL}/loans/${applicationId}`, {
      method: "GET",
      headers,
      cache: "no-store",
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      return {
        success: false,
        status: res.status,
        message: errorData.detail || errorData.message || "Failed to fetch application detail",
      };
    }

    const data = await res.json();
    return { success: true, data };
  } catch (error) {
    console.error("getAdminApplicationDetails error:", error);
    return { success: false, message: "Network error occurred." };
  }
}

export async function approveApplication(
  applicationId: number,
  params: {
    approved_amount?: number;
    interest_rate?: number;
    duration_months?: number;
    approval_notes?: string;
  }
) {
  try {
    const headers = await getStaffAuthHeaders();

    const res = await fetch(
      `${API_BASE_URL}/loans/${applicationId}/approve`,
      {
        method: "PUT",
        headers,
        body: JSON.stringify(params),
      }
    );

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      return {
        success: false,
        status: res.status,
        message: errorData.detail || errorData.message || "Failed to approve application",
      };
    }

    const data = await res.json();
    return { success: true, data };
  } catch (error) {
    console.error("approveApplication error:", error);
    return { success: false, message: "Network error occurred." };
  }
}

export async function rejectApplication(
  applicationId: number,
  params: {
    rejection_reason: string;
    review_notes?: string;
  }
) {
  try {
    const headers = await getStaffAuthHeaders();

    const res = await fetch(
      `${API_BASE_URL}/loans/${applicationId}/reject`,
      {
        method: "PUT",
        headers,
        body: JSON.stringify(params),
      }
    );

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      let message = errorData.message || "Failed to reject application";
      if (typeof errorData.detail === "string") {
        message = errorData.detail;
      } else if (Array.isArray(errorData.detail)) {
        message = errorData.detail.map((d: any) => d.msg).join("; ");
      }
      return { success: false, status: res.status, message };
    }

    const data = await res.json();
    return { success: true, data };
  } catch (error) {
    console.error("rejectApplication error:", error);
    return { success: false, message: "Network error occurred." };
  }
}

export async function markUnderReview(applicationId: number) {
  try {
    const headers = await getStaffAuthHeaders();
    const res = await fetch(`${API_BASE_URL}/loans/${applicationId}/review`, {
      method: "PUT",
      headers,
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      return {
        success: false,
        status: res.status,
        message: errorData.detail || errorData.message || "Failed to mark application as under review",
      };
    }

    const data = await res.json();
    return { success: true, data };
  } catch (error) {
    console.error("markUnderReview error:", error);
    return { success: false, message: "Network error occurred." };
  }
}

export async function disburseLoan(loanAgreementId: number, notes?: string) {
  try {
    const headers = await getStaffAuthHeaders();
    const params = notes ? `?notes=${encodeURIComponent(notes)}` : "";
    const res = await fetch(
      `${API_BASE_URL}/loans/loan-agreement/${loanAgreementId}/disburse${params}`,
      {
        method: "PUT",
        headers,
      }
    );

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      return {
        success: false,
        status: res.status,
        message: errorData.detail || errorData.message || "Failed to disburse loan",
      };
    }

    const data = await res.json();
    return { success: true, data };
  } catch (error) {
    console.error("disburseLoan error:", error);
    return { success: false, message: "Network error occurred." };
  }
}

export async function getAdminSignatureStatus(agreementId: number) {
  try {
    const headers = await getStaffAuthHeaders();
    const res = await fetch(
      `${API_BASE_URL}/signature/agreement/${agreementId}/status`,
      {
        method: "GET",
        headers,
        cache: "no-store",
      }
    );

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      return {
        success: false,
        status: res.status,
        message: errorData.detail || errorData.message || "Failed to retrieve signature status",
      };
    }

    const data = await res.json();
    return { success: true, data };
  } catch (error) {
    console.error("getAdminSignatureStatus error:", error);
    return { success: false, message: "Network error occurred." };
  }
}

export async function recalculateLateFees() {
  try {
    const headers = await getStaffAuthHeaders();
    const res = await fetch(
      `${API_BASE_URL}/loans/admin/recalculate-late-fees`,
      {
        method: "POST",
        headers,
      }
    );

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      return {
        success: false,
        status: res.status,
        message: errorData.detail || errorData.message || "Failed to trigger late fees recalculation",
      };
    }

    const data = await res.json();
    return { success: true, data };
  } catch (error) {
    console.error("recalculateLateFees error:", error);
    return { success: false, message: "Network error occurred." };
  }
}

export async function getAdminRepaymentSchedule(loanAgreementId: number) {
  try {
    const headers = await getStaffAuthHeaders();
    const res = await fetch(
      `${API_BASE_URL}/loans/admin/my-loans/${loanAgreementId}/schedule`,
      {
        method: "GET",
        headers,
        cache: "no-store",
      }
    );

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      return {
        success: false,
        status: res.status,
        message: errorData.detail || errorData.message || "Failed to fetch repayment schedule",
      };
    }

    const data = await res.json();
    return { success: true, data: extractArray(data) };
  } catch (error) {
    console.error("getAdminRepaymentSchedule error:", error);
    return { success: false, message: "Network error occurred." };
  }
}

export async function getAdminNextPayment(loanAgreementId: number) {
  try {
    const headers = await getStaffAuthHeaders();
    const res = await fetch(
      `${API_BASE_URL}/loans/my-loans/${loanAgreementId}/next-payment`,
      {
        method: "GET",
        headers,
        cache: "no-store",
      }
    );

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      return {
        success: false,
        status: res.status,
        message: errorData.detail || errorData.message || "Failed to fetch next payment info",
      };
    }

    const data = await res.json();
    return { success: true, data };
  } catch (error) {
    console.error("getAdminNextPayment error:", error);
    return { success: false, message: "Network error occurred." };
  }
}

export async function getAdminCurrentLateFees(loanAgreementId: number) {
  try {
    const headers = await getStaffAuthHeaders();
    const res = await fetch(
      `${API_BASE_URL}/loans/my-loans/${loanAgreementId}/late-fees`,
      {
        method: "GET",
        headers,
        cache: "no-store",
      }
    );

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      return {
        success: false,
        status: res.status,
        message: errorData.detail || errorData.message || "Failed to fetch current late fees",
      };
    }

    const data = await res.json();
    return { success: true, data };
  } catch (error) {
    console.error("getAdminCurrentLateFees error:", error);
    return { success: false, message: "Network error occurred." };
  }
}

export async function getAdminPaymentHistory(loanAgreementId: number) {
  try {
    const headers = await getStaffAuthHeaders();
    const res = await fetch(
      `${API_BASE_URL}/loans/admin/my-loans/${loanAgreementId}/payments`,
      {
        method: "GET",
        headers,
        cache: "no-store",
      }
    );

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      return {
        success: false,
        status: res.status,
        message: errorData.detail || errorData.message || "Failed to fetch payment history",
      };
    }

    const data = await res.json();
    return { success: true, data: extractArray(data) };
  } catch (error) {
    console.error("getAdminPaymentHistory error:", error);
    return { success: false, message: "Network error occurred." };
  }
}

export async function recordPayment(
  loanAgreementId: number,
  body: {
    amount_paid: number;
    payment_method: string;
    reference_number?: string;
    notes?: string;
    payment_date?: string;
  }
) {
  try {
    const headers = await getStaffAuthHeaders();
    const res = await fetch(
      `${API_BASE_URL}/loans/loan-agreement/${loanAgreementId}/record-payment`,
      {
        method: "POST",
        headers,
        body: JSON.stringify(body),
      }
    );

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      return {
        success: false,
        status: res.status,
        message: errorData.detail || errorData.message || "Failed to record payment",
      };
    }

    const data = await res.json();
    return { success: true, data };
  } catch (error) {
    console.error("recordPayment error:", error);
    return { success: false, message: "Network error occurred." };
  }
}

export async function registerStaff(body: {
  employee_id: string;
  employee_name: string;
  email: string;
  employee_phone: string;
  position: string;
  password: string;
  can_approve_loans: boolean;
  can_disburse_loans: boolean;
  can_record_payments: boolean;
}) {
  try {
    const headers = await getStaffAuthHeaders();
    const res = await fetch(`${API_BASE_URL}/staff/auth/register`, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      return {
        success: false,
        status: res.status,
        message: errorData.detail || errorData.message || "Failed to register staff",
      };
    }

    const data = await res.json();
    return { success: true, data };
  } catch (error) {
    console.error("registerStaff error:", error);
    return { success: false, message: "Network error occurred." };
  }
}

export async function getAdminSignedDocument(agreementId: number) {
  try {
    const headers = await getStaffAuthHeaders();
    const res = await fetch(
      `${API_BASE_URL}/signature/agreement/${agreementId}/document`,
      {
        method: "GET",
        headers,
        cache: "no-store",
      }
    );

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      return {
        success: false,
        status: res.status,
        message: errorData.detail || errorData.message || "Failed to fetch signed document",
      };
    }

    const data = await res.json();
    return { success: true, data };
  } catch (error) {
    console.error("getAdminSignedDocument error:", error);
    return { success: false, message: "Network error occurred." };
  }
}

export async function getAdminAgreements(skip?: number, limit?: number) {
  try {
    const headers = await getStaffAuthHeaders();
    const params = new URLSearchParams();
    if (skip != null) params.append("skip", String(skip));
    if (limit != null) params.append("limit", String(limit));
    const query = params.toString() ? `?${params.toString()}` : "";
    const res = await fetch(`${API_BASE_URL}/loans/admin/agreements${query}`, {
      method: "GET",
      headers,
      cache: "no-store",
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      return {
        success: false,
        status: res.status,
        message: errorData.detail || errorData.message || "Failed to fetch agreements",
      };
    }

    const data = await res.json();
    return { success: true, data: extractArray(data) };
  } catch (error) {
    console.error("getAdminAgreements error:", error);
    return { success: false, message: "Network error occurred." };
  }
}

export async function getAdminAgreementDetail(agreementId: number) {
  try {
    const headers = await getStaffAuthHeaders();
    const res = await fetch(
      `${API_BASE_URL}/loans/admin/agreements/${agreementId}`,
      {
        method: "GET",
        headers,
        cache: "no-store",
      }
    );

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      return {
        success: false,
        status: res.status,
        message: errorData.detail || errorData.message || "Failed to fetch agreement detail",
      };
    }

    const data = await res.json();
    return { success: true, data };
  } catch (error) {
    console.error("getAdminAgreementDetail error:", error);
    return { success: false, message: "Network error occurred." };
  }
}

export async function getLoansForPayment() {
  try {
    const headers = await getStaffAuthHeaders();
    const res = await fetch(`${API_BASE_URL}/loans/admin/loans-for-payment`, {
      method: "GET",
      headers,
      cache: "no-store",
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      return {
        success: false,
        status: res.status,
        message: errorData.detail || errorData.message || "Failed to fetch loans for payment",
      };
    }

    const data = await res.json();
    return { success: true, data: extractArray(data) };
  } catch (error) {
    console.error("getLoansForPayment error:", error);
    return { success: false, message: "Network error occurred." };
  }
}

export async function getStatisticsSummary() {
  try {
    const headers = await getStaffAuthHeaders();
    const res = await fetch(`${API_BASE_URL}/loans/admin/statistics/summary`, {
      method: "GET",
      headers,
      cache: "no-store",
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      return {
        success: false,
        status: res.status,
        message: errorData.detail || "Failed to fetch statistics summary",
      };
    }

    const data = await res.json();
    return { success: true, data };
  } catch (error) {
    console.error("getStatisticsSummary error:", error);
    return { success: false, message: "Network error occurred." };
  }
}

export async function getStatusDistribution() {
  try {
    const headers = await getStaffAuthHeaders();
    const res = await fetch(`${API_BASE_URL}/loans/admin/statistics/status-distribution`, {
      method: "GET",
      headers,
      cache: "no-store",
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      return {
        success: false,
        status: res.status,
        message: errorData.detail || "Failed to fetch status distribution",
      };
    }

    const data = await res.json();
    return { success: true, data: extractArray(data) };
  } catch (error) {
    console.error("getStatusDistribution error:", error);
    return { success: false, message: "Network error occurred." };
  }
}

export async function getRejectionAnalysis() {
  try {
    const headers = await getStaffAuthHeaders();
    const res = await fetch(`${API_BASE_URL}/loans/admin/statistics/rejection-analysis`, {
      method: "GET",
      headers,
      cache: "no-store",
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      return {
        success: false,
        status: res.status,
        message: errorData.detail || "Failed to fetch rejection analysis",
      };
    }

    const data = await res.json();
    return { success: true, data };
  } catch (error) {
    console.error("getRejectionAnalysis error:", error);
    return { success: false, message: "Network error occurred." };
  }
}

export async function getMonthlyApplications(months: number = 12) {
  try {
    const headers = await getStaffAuthHeaders();
    const res = await fetch(`${API_BASE_URL}/loans/admin/statistics/monthly-applications?months=${months}`, {
      method: "GET",
      headers,
      cache: "no-store",
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      return {
        success: false,
        status: res.status,
        message: errorData.detail || "Failed to fetch monthly applications",
      };
    }

    const data = await res.json();
    return { success: true, data: extractArray(data) };
  } catch (error) {
    console.error("getMonthlyApplications error:", error);
    return { success: false, message: "Network error occurred." };
  }
}

export async function getMonthlyDisbursements(months: number = 12) {
  try {
    const headers = await getStaffAuthHeaders();
    const res = await fetch(`${API_BASE_URL}/loans/admin/statistics/monthly-disbursements?months=${months}`, {
      method: "GET",
      headers,
      cache: "no-store",
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      return {
        success: false,
        status: res.status,
        message: errorData.detail || "Failed to fetch monthly disbursements",
      };
    }

    const data = await res.json();
    return { success: true, data: extractArray(data) };
  } catch (error) {
    console.error("getMonthlyDisbursements error:", error);
    return { success: false, message: "Network error occurred." };
  }
}

export async function getMonthlyRepayments(months: number = 12) {
  try {
    const headers = await getStaffAuthHeaders();
    const res = await fetch(`${API_BASE_URL}/loans/admin/statistics/monthly-repayments?months=${months}`, {
      method: "GET",
      headers,
      cache: "no-store",
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      return {
        success: false,
        status: res.status,
        message: errorData.detail || "Failed to fetch monthly repayments",
      };
    }

    const data = await res.json();
    return { success: true, data: extractArray(data) };
  } catch (error) {
    console.error("getMonthlyRepayments error:", error);
    return { success: false, message: "Network error occurred." };
  }
}

export async function getTopBorrowers(limit: number = 10) {
  try {
    const headers = await getStaffAuthHeaders();
    const res = await fetch(`${API_BASE_URL}/loans/admin/statistics/top-borrowers?limit=${limit}`, {
      method: "GET",
      headers,
      cache: "no-store",
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      return {
        success: false,
        status: res.status,
        message: errorData.detail || "Failed to fetch top borrowers",
      };
    }

    const data = await res.json();
    return { success: true, data: extractArray(data) };
  } catch (error) {
    console.error("getTopBorrowers error:", error);
    return { success: false, message: "Network error occurred." };
  }
}

export async function getPortfolioSummary() {
  try {
    const headers = await getStaffAuthHeaders();
    const res = await fetch(`${API_BASE_URL}/loans/admin/statistics/portfolio`, {
      method: "GET",
      headers,
      cache: "no-store",
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      return {
        success: false,
        status: res.status,
        message: errorData.detail || "Failed to fetch portfolio summary",
      };
    }

    const data = await res.json();
    return { success: true, data };
  } catch (error) {
    console.error("getPortfolioSummary error:", error);
    return { success: false, message: "Network error occurred." };
  }
}

export async function getAuditLogs(params?: { action?: string; start_date?: string; end_date?: string; skip?: number; limit?: number }) {
  try {
    const headers = await getStaffAuthHeaders();
    const qp = new URLSearchParams();
    if (params?.action) qp.append("action", params.action);
    if (params?.start_date) qp.append("start_date", params.start_date);
    if (params?.end_date) qp.append("end_date", params.end_date);
    if (params?.skip != null) qp.append("skip", String(params.skip));
    if (params?.limit != null) qp.append("limit", String(params.limit));
    const query = qp.toString() ? `?${qp.toString()}` : "";
    const res = await fetch(`${API_BASE_URL}/loans/admin/statistics/audit-logs${query}`, {
      method: "GET",
      headers,
      cache: "no-store",
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      return {
        success: false,
        status: res.status,
        message: errorData.detail || "Failed to fetch audit logs",
      };
    }

    const data = await res.json();
    return { success: true, data };
  } catch (error) {
    console.error("getAuditLogs error:", error);
    return { success: false, message: "Network error occurred." };
  }
}

export async function getPaymentsReport(params?: { status?: string; start_date?: string; end_date?: string; skip?: number; limit?: number }) {
  try {
    const headers = await getStaffAuthHeaders();
    const qp = new URLSearchParams();
    if (params?.status) qp.append("status", params.status);
    if (params?.start_date) qp.append("start_date", params.start_date);
    if (params?.end_date) qp.append("end_date", params.end_date);
    if (params?.skip != null) qp.append("skip", String(params.skip));
    if (params?.limit != null) qp.append("limit", String(params.limit));
    const query = qp.toString() ? `?${qp.toString()}` : "";
    const res = await fetch(`${API_BASE_URL}/loans/admin/reports/payments${query}`, {
      method: "GET",
      headers,
      cache: "no-store",
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      return {
        success: false,
        status: res.status,
        message: errorData.detail || "Failed to fetch payments report",
      };
    }

    const data = await res.json();
    return { success: true, data };
  } catch (error) {
    console.error("getPaymentsReport error:", error);
    return { success: false, message: "Network error occurred." };
  }
}

export async function getLoansReport(params?: { status?: string; start_date?: string; end_date?: string; skip?: number; limit?: number }) {
  try {
    const headers = await getStaffAuthHeaders();
    const qp = new URLSearchParams();
    if (params?.status) qp.append("status", params.status);
    if (params?.start_date) qp.append("start_date", params.start_date);
    if (params?.end_date) qp.append("end_date", params.end_date);
    if (params?.skip != null) qp.append("skip", String(params.skip));
    if (params?.limit != null) qp.append("limit", String(params.limit));
    const query = qp.toString() ? `?${qp.toString()}` : "";
    const res = await fetch(`${API_BASE_URL}/loans/admin/reports/loans${query}`, {
      method: "GET",
      headers,
      cache: "no-store",
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      return {
        success: false,
        status: res.status,
        message: errorData.detail || "Failed to fetch loans report",
      };
    }

    const data = await res.json();
    return { success: true, data };
  } catch (error) {
    console.error("getLoansReport error:", error);
    return { success: false, message: "Network error occurred." };
  }
}

export async function updateApplicationAdmin(
  applicationId: number,
  data: Record<string, any>
) {
  try {
    const headers = await getStaffAuthHeaders();
    const res = await fetch(
      `${API_BASE_URL}/loans/admin/application/${applicationId}`,
      {
        method: "PATCH",
        headers,
        body: JSON.stringify(data),
      }
    );

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      return {
        success: false,
        status: res.status,
        message: errorData.detail || errorData.message || "Failed to update application",
      };
    }

    const result = await res.json();
    return { success: true, data: result };
  } catch (error) {
    console.error("updateApplicationAdmin error:", error);
    return { success: false, message: "Network error occurred." };
  }
}
