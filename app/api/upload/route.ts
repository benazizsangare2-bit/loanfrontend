import { NextRequest, NextResponse } from "next/server";
import { API_BASE_URL } from "@/lib/api/config";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const token = request.cookies.get("access_token")?.value;

    const headers: Record<string, string> = {
      Authorization: token ? `Bearer ${token}` : "",
    };

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30000);

    const res = await fetch(`${API_BASE_URL}/uploads/loan-document`, {
      method: "POST",
      headers,
      body: formData,
      signal: controller.signal,
    });

    clearTimeout(timeout);

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      return NextResponse.json(
        { success: false, message: errorData.message || "Failed to upload document" },
        { status: res.status },
      );
    }

    const responseData = await res.json();
    const data: Record<string, any> = { ...responseData };

    if (!data.url) {
      data.url = data.file_path || data.path || data.filename || "";
      if (data.url && !data.url.startsWith("http")) {
        data.url = `${API_BASE_URL}${data.url.startsWith("/") ? "" : "/"}${data.url}`;
      }
    }

    return NextResponse.json({ success: true, data });
  } catch (error: any) {
    if (error?.name === "AbortError") {
      return NextResponse.json(
        { success: false, message: "Upload timed out." },
        { status: 504 },
      );
    }
    console.error("Upload error:", error);
    return NextResponse.json(
      { success: false, message: "Network error occurred." },
      { status: 500 },
    );
  }
}
