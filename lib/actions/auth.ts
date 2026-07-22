"use server";

import { cookies } from "next/headers";
import { API_BASE_URL } from "@/lib/api/config";

/**
 * Helper function to handle the login and store the token securely.
 */
export async function loginClient(formData: FormData) {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  try {
    const res = await fetch(`${API_BASE_URL}/client/auth/ClientLogin`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    if (!res.ok) {
      const errorData = await res.json();
      return {
        success: false,
        message: errorData.detail || errorData.message || "Login failed",
      };
    }

    const data = await res.json();

    if (data.access_token) {
      // ----------------------------------------------------------------------------------
      // EXPLANATION OF HTTPONLY & SECURE COOKIES FOR THE USER:
      //
      // Imagine a cookie is like an ID badge that your browser shows the server to prove who you are.
      //
      // 1. `httpOnly: true`: This means "Only the server can read this ID badge".
      //    If a hacker manages to sneak bad JavaScript code into your website (called an XSS attack),
      //    that bad code CANNOT read this cookie. This protects your token from being stolen!
      //
      // 2. `secure: process.env.NODE_ENV === "production"`: This means "Only send this ID badge
      //    if the connection is encrypted (HTTPS)". We use true in production to make sure the
      //    badge isn't intercepted over public Wi-Fi. In local development (HTTP), it's false so it works.
      //
      // 3. `sameSite: "strict"`: This means "Only send this ID badge if the user is actually on my website".
      //    It stops other bad websites from tricking your browser into sending the badge (CSRF attacks).
      // ----------------------------------------------------------------------------------

      const cookieStore = await cookies();
      cookieStore.set({
        name: "access_token",
        value: data.access_token,
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        path: "/",
        maxAge: 60 * 60 * 24 * 7, // 1 week
      });

      return { success: true };
    } else {
      return { success: false, message: "No token received from the server." };
    }
  } catch (error) {
    console.error("Login error:", error);
    return { success: false, message: "Network error occurred." };
  }
}

export async function registerClient(formData: FormData) {
  const name = formData.get("name") as string;
  const email = formData.get("email") as string;
  const profession = formData.get("profession") as string;
  const phone_number = formData.get("phone_number") as string;
  const password = formData.get("password") as string;

  try {
    const res = await fetch(`${API_BASE_URL}/client/auth/registerClient`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, profession, phone_number, password }),
    });

    if (!res.ok) {
      const errorData = await res.json();
      return {
        success: false,
        message: errorData.detail || errorData.message || "Registration failed",
      };
    }

    // Success response should have user_id, email, etc.
    return { success: true, email };
  } catch (error) {
    console.error("Registration error:", error);
    return { success: false, message: "Network error occurred." };
  }
}

export async function verifyOtp(formData: FormData) {
  const email = formData.get("email") as string;
  const otp_code = formData.get("otp_code") as string;

  try {
    // Assuming backend takes email and otp in a verify endpoint, though you didn't specify the route name,
    // I'll assume /auth/verify-otp based on standard practices.
    const res = await fetch(`${API_BASE_URL}/client/auth/verify-otp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, otp_code }),
    });

    if (!res.ok) {
      const errorData = await res.json();
      return { success: false, message: errorData.detail || errorData.message || "Invalid OTP" };
    }

    return { success: true };
  } catch (error) {
    console.error("OTP Verification error:", error);
    return { success: false, message: "Network error occurred." };
  }
}

export async function resendOtp(formData: FormData) {
  const email = formData.get("email") as string;
  try {
    // Assuming /auth/resend-otp endpoint
    const res = await fetch(`${API_BASE_URL}/client/auth/resend-otp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });

    if (!res.ok) {
      const errorData = await res.json();
      return {
        success: false,
        message: errorData.detail || errorData.message || "Failed to resend OTP",
      };
    }

    return { success: true, message: "OTP resent successfully!" };
  } catch (error) {
    console.error("OTP Resend error:", error);
    return { success: false, message: "Network error occurred." };
  }
}

export async function forgotPassword(formData: FormData) {
  const email = formData.get("email") as string;

  try {
    const res = await fetch(`${API_BASE_URL}/client/auth/forgot-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });

    if (!res.ok) {
      const errorData = await res.json();
      return {
        success: false,
        message: errorData.detail || errorData.message || "Failed to request password reset",
      };
    }

    return { success: true, message: "Password reset email sent" };
  } catch (error) {
    console.error("Forgot password error:", error);
    return { success: false, message: "Network error occurred." };
  }
}

export async function resetPassword(formData: FormData) {
  const token = formData.get("token") as string;
  const new_password = formData.get("new_password") as string;

  // Note: Confirm password check usually happens on the client side before calling this,
  // but we can also pass it here if the backend requires it. You mentioned 'must match'.
  const confirm_password = formData.get("confirm_password") as string;

  if (new_password !== confirm_password) {
    return { success: false, message: "Passwords do not match." };
  }

  try {
    // Calling auth/reset-password
    const res = await fetch(`${API_BASE_URL}/client/auth/reset-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, new_password, confirm_password }),
    });

    if (!res.ok) {
      const errorData = await res.json();
      return {
        success: false,
        message: errorData.detail || errorData.message || "Failed to reset password",
      };
    }

    return { success: true };
  } catch (error) {
    console.error("Reset password error:", error);
    return { success: false, message: "Network error occurred." };
  }
}

export async function logoutClient() {
  const cookieStore = await cookies();
  cookieStore.delete("access_token");
  return { success: true };
}

export async function getCurrentUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get("access_token")?.value;

  if (!token) {
    return { success: false, status: 401, message: "No token found" };
  }

  try {
    const res = await fetch(`${API_BASE_URL}/client/auth/users/me`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`,
      },
    });

    if (!res.ok) {
      return { success: false, status: res.status, message: "Failed to fetch user" };
    }

    const data = await res.json();
    return { success: true, status: res.status, data };
  } catch (error) {
    console.error("Get user error:", error);
    return { success: false, message: "Network error occurred." };
  }
}

/**
 * Change the authenticated client's password.
 * Maps to POST /client/auth/change-password (requires Bearer token).
 */
export async function changePassword(formData: FormData) {
  const old_password = formData.get("old_password") as string;
  const new_password = formData.get("new_password") as string;
  const confirm_new_password = formData.get("confirm_new_password") as string;

  if (new_password !== confirm_new_password) {
    return { success: false, message: "New passwords do not match." };
  }

  const cookieStore = await cookies();
  const token = cookieStore.get("access_token")?.value;

  if (!token) {
    return { success: false, message: "Not authenticated. Please log in." };
  }

  try {
    const res = await fetch(`${API_BASE_URL}/client/auth/change-password`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ old_password, new_password, confirm_password: confirm_new_password }),
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      return {
        success: false,
        message: errorData.detail || errorData.message || "Failed to change password.",
      };
    }

    return { success: true, message: "Password changed successfully." };
  } catch (error) {
    console.error("Change password error:", error);
    return { success: false, message: "Network error occurred." };
  }
}
