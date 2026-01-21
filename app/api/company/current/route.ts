import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { auth } from "@/firebase/admin";
import { getUserCompanies } from "@/lib/actions/company.action";

export async function GET(request: NextRequest) {
  try {
    // Get current user from session
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get("session")?.value;

    if (!sessionCookie) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const decodedClaims = await auth.verifySessionCookie(sessionCookie, true);
    const userId = decodedClaims.uid;

    // Get user's companies
    const result = await getUserCompanies(userId);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || "Failed to fetch companies" },
        { status: 400 }
      );
    }

    // Return the first company (or null if none)
    const company = result.companies && result.companies.length > 0 
      ? result.companies[0] 
      : null;

    return NextResponse.json({ 
      success: true,
      company 
    });
  } catch (error: any) {
    console.error("Error fetching current company:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch company" },
      { status: 500 }
    );
  }
}
