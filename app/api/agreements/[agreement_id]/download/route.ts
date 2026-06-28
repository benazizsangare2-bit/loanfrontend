import { NextRequest, NextResponse } from "next/server";
import { API_BASE_URL } from "@/lib/api/config";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ agreement_id: string }> }
) {
  try {
    const { agreement_id } = await params;
    const agreementId = Number(agreement_id);
    if (isNaN(agreementId)) {
      return NextResponse.json({ error: "Invalid agreement ID" }, { status: 400 });
    }

    const staffToken = request.cookies.get("staff_access_token")?.value;
    const clientToken = request.cookies.get("access_token")?.value;
    const token = staffToken || clientToken;

    const headers: Record<string, string> = {
      Authorization: token ? `Bearer ${token}` : "",
    };

    const res = await fetch(
      `${API_BASE_URL}/signature/agreement/${agreementId}/document`,
      {
        method: "GET",
        headers,
        cache: "no-store",
      }
    );

    if (!res.ok) {
      return NextResponse.json(
        { error: "Failed to fetch agreement document" },
        { status: res.status }
      );
    }

    const arrayBuffer = await res.arrayBuffer();
    const formattedDate = new Date().toISOString().split("T")[0];

    const responseHeaders = new Headers();
    responseHeaders.set("Content-Type", "application/pdf");
    responseHeaders.set(
      "Content-Disposition",
      `attachment; filename="loan_agreement_${agreementId}_downloaded_${formattedDate}.pdf"`
    );

    return new NextResponse(Buffer.from(arrayBuffer), {
      status: 200,
      headers: responseHeaders,
    });
  } catch (error) {
    console.error("Agreement download error:", error);
    return NextResponse.json(
      { error: "Internal server error occurred." },
      { status: 500 }
    );
  }
}
