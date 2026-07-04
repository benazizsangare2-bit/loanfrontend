"use server";

import { cookies } from "next/headers";
import { API_BASE_URL } from "@/lib/api/config";
import { extractArray } from "@/lib/utils/extractArray";

async function getAuthHeaders() {
  const cookieStore = await cookies();
  const token = cookieStore.get("access_token")?.value;
  return {
    "Content-Type": "application/json",
    Authorization: token ? `Bearer ${token}` : "",
  };
}

export async function getMyApplications() {
  try {
    const headers = await getAuthHeaders();
    const res = await fetch(`${API_BASE_URL}/loans/my-applications`, {
      method: "GET",
      headers,
      cache: "no-store",
    });

    if (!res.ok) {
      if (res.status === 404) return { success: true, status: 404, data: [] };
      const errorData = await res.json().catch(() => ({}));
      return {
        success: false,
        status: res.status,
        message: errorData.detail || errorData.message || "Failed to fetch applications",
      };
    }

    const data = await res.json();
    return { success: true, data: extractArray(data) };
  } catch (error) {
    console.error("getMyApplications error:", error);
    return { success: false, message: "Network error occurred." };
  }
}

export async function getDraftApplication() {
  try {
    const headers = await getAuthHeaders();
    const res = await fetch(`${API_BASE_URL}/loans/draft`, {
      method: "GET",
      headers,
      cache: "no-store",
    });

    if (!res.ok) {
      if (res.status === 404) return { success: true, status: 404, data: null };
      const errorData = await res.json().catch(() => ({}));
      return {
        success: false,
        status: res.status,
        message: errorData.detail || errorData.message || "Failed to fetch draft application",
      };
    }

    const data = await res.json();
    return { success: true, status: res.status, data };
  } catch (error) {
    console.error("getDraftApplication error:", error);
    return { success: false, message: "Network error occurred." };
  }
}

export async function createDraft(data: any) {
  try {
    const headers = await getAuthHeaders();
    const res = await fetch(`${API_BASE_URL}/loans/draft/create`, {
      method: "POST",
      headers,
      body: JSON.stringify(data),
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      return {
        success: false,
        status: res.status,
        message: errorData.detail || errorData.message || "Failed to create draft",
      };
    }

    const responseData = await res.json();
    return { success: true, status: res.status, data: responseData };
  } catch (error) {
    console.error("createDraft error:", error);
    return { success: false, message: "Network error occurred." };
  }
}

export async function updateDraft(applicationId: string, data: any) {
  try {
    const headers = await getAuthHeaders();
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30000);

    const res = await fetch(
      `${API_BASE_URL}/loans/application/${applicationId}`,
      {
        method: "PATCH",
        headers,
        body: JSON.stringify(data),
        signal: controller.signal,
      },
    );

    clearTimeout(timeout);

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      return {
        success: false,
        status: res.status,
        message: errorData.detail || errorData.message || "Failed to update draft",
      };
    }

    const responseData = await res.json();
    return { success: true, status: res.status, data: responseData };
  } catch (error: any) {
    if (error?.name === "AbortError") {
      return { success: false, message: "Request timed out." };
    }
    console.error("updateDraft error:", error);
    return { success: false, message: "Network error occurred." };
  }
}

export async function getApplicationDetails(applicationId: string) {
  try {
    const headers = await getAuthHeaders();
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30000);

    const res = await fetch(
      `${API_BASE_URL}/loans/application/${applicationId}`,
      {
        method: "GET",
        headers,
        signal: controller.signal,
        cache: "no-store",
      },
    );

    clearTimeout(timeout);

    if (!res.ok) {
      if (res.status === 404) return { success: false, status: 404, message: "Application not found." };
      const errorData = await res.json().catch(() => ({}));
      return {
        success: false,
        status: res.status,
        message: errorData.detail || errorData.message || "Failed to fetch application details",
      };
    }

    const data = await res.json();
    return { success: true, status: res.status, data };
  } catch (error: any) {
    if (error?.name === "AbortError") {
      return { success: false, message: "Request timed out." };
    }
    console.error("getApplicationDetails error:", error);
    return { success: false, message: "Network error occurred." };
  }
}

export async function getSignatureStatus(agreementId: number) {
  try {
    const headers = await getAuthHeaders();
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30000);

    const res = await fetch(
      `${API_BASE_URL}/signature/agreement/${agreementId}/status`,
      {
        method: "GET",
        headers,
        signal: controller.signal,
        cache: "no-store",
      },
    );

    clearTimeout(timeout);

    if (!res.ok) {
      if (res.status === 404) return { success: false, status: 404, message: "Agreement not found." };
      const errorData = await res.json().catch(() => ({}));
      return {
        success: false,
        status: res.status,
        message: errorData.detail || errorData.message || "Failed to fetch signature status",
      };
    }

    const responseData = await res.json();
    return { success: true, status: res.status, data: responseData.data || responseData };
  } catch (error: any) {
    if (error?.name === "AbortError") {
      return { success: false, message: "Request timed out." };
    }
    console.error("getSignatureStatus error:", error);
    return { success: false, message: "Network error occurred." };
  }
}

export async function getAgreementDetails(agreementId: number) {
  try {
    const headers = await getAuthHeaders();
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30000);

    const res = await fetch(
      `${API_BASE_URL}/loans/loan-agreement/${agreementId}`,
      {
        method: "GET",
        headers,
        signal: controller.signal,
        cache: "no-store",
      },
    );

    clearTimeout(timeout);

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      return {
        success: false as const,
        status: res.status,
        message: errorData.detail || errorData.message || "Agreement details not found",
      };
    }

    const data = await res.json();
    return { success: true as const, data };
  } catch (error: any) {
    if (error?.name === "AbortError") {
      return { success: false as const, message: "Request timed out." };
    }
    console.error("getAgreementDetails error:", error);
    return { success: false as const, message: "Network error occurred." };
  }
}

export async function signAgreement(agreementId: number, body: {
  signed_name: string;
  agreed_to_terms: boolean;
}) {
  try {
    const headers = await getAuthHeaders();
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30000);

    const res = await fetch(
      `${API_BASE_URL}/signature/agreement/${agreementId}/sign`,
      {
        method: "POST",
        headers,
        body: JSON.stringify(body),
        signal: controller.signal,
      },
    );

    clearTimeout(timeout);

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      return {
        success: false,
        status: res.status,
        message: errorData.detail || errorData.message || "Failed to sign agreement",
      };
    }

    const responseData = await res.json();
    return { success: true, status: res.status, data: responseData };
  } catch (error: any) {
    if (error?.name === "AbortError") {
      return { success: false, message: "Request timed out." };
    }
    console.error("signAgreement error:", error);
    return { success: false, message: "Network error occurred." };
  }
}

export async function getAgreementDocument(agreementId: number) {
  try {
    const headers = await getAuthHeaders();
    const res = await fetch(
      `${API_BASE_URL}/signature/agreement/${agreementId}/document`,
      {
        method: "GET",
        headers,
        cache: "no-store",
      },
    );

    if (!res.ok) {
      if (res.status === 404) return { success: false, status: 404, message: "Agreement not found." };
      const errorData = await res.json().catch(() => ({}));
      return { success: false, status: res.status, message: errorData.message || "Failed to fetch agreement document" };
    }

    const data = await res.json();
    return { success: true, data };
  } catch (error: any) {
    if (error?.name === "AbortError") {
      return { success: false, message: "Request timed out." };
    }
    console.error("getAgreementDocument error:", error);
    return { success: false, message: "Network error occurred." };
  }
}

export async function submitApplication(applicationId: string) {
  try {
    const headers = await getAuthHeaders();
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30000);

    const res = await fetch(
      `${API_BASE_URL}/loans/application/${applicationId}/submit`,
      {
        method: "POST",
        headers,
        signal: controller.signal,
      },
    );

    clearTimeout(timeout);

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      return {
        success: false,
        status: res.status,
        message: errorData.detail || errorData.message || "Failed to submit application",
      };
    }

    const responseData = await res.json();
    return { success: true, status: res.status, data: responseData };
  } catch (error: any) {
    if (error?.name === "AbortError") {
      return { success: false, message: "Request timed out." };
    }
    console.error("submitApplication error:", error);
    return { success: false, message: "Network error occurred." };
  }
}

export async function getPaymentHistory(loanAgreementId: number) {
  try {
    const headers = await getAuthHeaders();
    const res = await fetch(
      `${API_BASE_URL}/loans/my-loans/${loanAgreementId}/payments`,
      {
        method: "GET",
        headers,
        cache: "no-store",
      }
    );

    if (!res.ok) {
      if (res.status === 404) return { success: true, data: [] };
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
    console.error("getPaymentHistory error:", error);
    return { success: false, message: "Network error occurred." };
  }
}

export async function getNextPayment(loanAgreementId: number) {
  try {
    const headers = await getAuthHeaders();
    const res = await fetch(
      `${API_BASE_URL}/loans/my-loans/${loanAgreementId}/next-payment`,
      {
        method: "GET",
        headers,
        cache: "no-store",
      }
    );

    if (!res.ok) {
      if (res.status === 404) return { success: true, data: null };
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
    console.error("getNextPayment error:", error);
    return { success: false, message: "Network error occurred." };
  }
}

export async function getCurrentLateFees(loanAgreementId: number) {
  try {
    const headers = await getAuthHeaders();
    const res = await fetch(
      `${API_BASE_URL}/loans/my-loans/${loanAgreementId}/late-fees`,
      {
        method: "GET",
        headers,
        cache: "no-store",
      }
    );

    if (!res.ok) {
      if (res.status === 404) return { success: true, data: null };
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
    console.error("getCurrentLateFees error:", error);
    return { success: false, message: "Network error occurred." };
  }
}

export async function getMyActiveLoans() {
  try {
    const headers = await getAuthHeaders();
    const res = await fetch(`${API_BASE_URL}/loans/my-active-loans`, {
      method: "GET",
      headers,
      cache: "no-store",
    });

    if (!res.ok) {
      if (res.status === 404) return { success: true, data: [] };
      const errorData = await res.json().catch(() => ({}));
      return {
        success: false,
        status: res.status,
        message: errorData.detail || errorData.message || "Failed to fetch active loans",
      };
    }

    const data = await res.json();
    return { success: true, data: extractArray(data) };
  } catch (error) {
    console.error("getMyActiveLoans error:", error);
    return { success: false, message: "Network error occurred." };
  }
}

export async function getRepaymentSchedule(loanAgreementId: number) {
  try {
    const headers = await getAuthHeaders();
    const res = await fetch(
      `${API_BASE_URL}/loans/my-loans/${loanAgreementId}/schedule`,
      {
        method: "GET",
        headers,
        cache: "no-store",
      }
    );

    if (!res.ok) {
      if (res.status === 404) return { success: true, data: [] };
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
    console.error("getRepaymentSchedule error:", error);
    return { success: false, message: "Network error occurred." };
  }
}
