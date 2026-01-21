import { auth } from "@/firebase/admin";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getCandidateById, getCandidateTimeline } from "@/lib/actions/candidates.action";
import { getUserCompanies } from "@/lib/actions/company.action";
import CandidateDetailClient from "@/components/CandidateDetailClient";

async function getCurrentUser() {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get("session")?.value;
    
    if (!sessionCookie) return null;
    
    const decodedClaims = await auth.verifySessionCookie(sessionCookie, true);
    return {
      id: decodedClaims.uid,
      email: decodedClaims.email || "",
      name: decodedClaims.name || "",
    };
  } catch {
    return null;
  }
}

export default async function CandidateDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await getCurrentUser();
  
  if (!user) {
    redirect("/sign-in");
  }

  // Check if user has any companies
  const companiesResult = await getUserCompanies(user.id);
  const companies = companiesResult.success ? (companiesResult.companies || []) : [];
  
  if (companies.length === 0) {
    redirect("/company");
  }

  const activeCompanyId = companies[0].id;
  const candidateEmail = decodeURIComponent(id);

  // Fetch candidate details
  const { candidate, invitations, success, error } = await getCandidateById(
    candidateEmail,
    activeCompanyId
  );

  if (!success || !candidate) {
    return (
      <div className="container mx-auto py-10">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6">
          <h2 className="text-lg font-semibold text-red-800 mb-2">Candidate Not Found</h2>
          <p className="text-red-600">{error || "This candidate does not exist or you don't have access."}</p>
        </div>
      </div>
    );
  }

  // Fetch activity timeline
  const timelineResult = await getCandidateTimeline(candidateEmail);

  return (
    <CandidateDetailClient
      candidate={candidate}
      invitations={invitations}
      activities={timelineResult.success ? timelineResult.activities : []}
      companyId={activeCompanyId}
      userId={user.id}
      userName={user.name || user.email || "Unknown"}
    />
  );
}
