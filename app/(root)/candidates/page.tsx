import { auth } from "@/firebase/admin";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getAllCandidates } from "@/lib/actions/candidates.action";
import { getUserCompanies } from "@/lib/actions/company.action";
import { getUserCampaigns } from "@/lib/actions/campaign.action";
import CandidatesDashboardClient from "@/components/CandidatesDashboardClient";

export const metadata = {
  title: "Candidates | HR Management",
  description: "Manage and track all your candidates",
};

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

export default async function CandidatesPage({
  searchParams,
}: {
  searchParams: { [key: string]: string | string[] | undefined };
}) {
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

  // Fetch campaigns for the company
  const campaignsResult = await getUserCampaigns(activeCompanyId);
  const campaigns = campaignsResult.success && campaignsResult.campaigns ? campaignsResult.campaigns : [];

  // Parse search params
  const campaignId = typeof searchParams.campaign === 'string' ? searchParams.campaign : undefined;
  const searchQuery = typeof searchParams.q === 'string' ? searchParams.q : undefined;
  const statusFilter = searchParams.status ? 
    (Array.isArray(searchParams.status) ? searchParams.status : [searchParams.status]) : undefined;
  const flagsFilter = searchParams.flags ?
    (Array.isArray(searchParams.flags) ? searchParams.flags : [searchParams.flags]) : undefined;
  const tagsFilter = searchParams.tags ?
    (Array.isArray(searchParams.tags) ? searchParams.tags : [searchParams.tags]) : undefined;
  const safeZoneFilter = searchParams.safeZone === 'true' ? true : searchParams.safeZone === 'false' ? false : undefined;
  const sortBy = typeof searchParams.sortBy === 'string' ? searchParams.sortBy : 'updatedAt';
  const sortOrder = searchParams.sortOrder === 'asc' ? 'asc' : 'desc';
  const page = typeof searchParams.page === 'string' ? parseInt(searchParams.page) : 1;
  const perPage = 50;

  // Debug log
  console.log('Fetching candidates for company:', activeCompanyId);

  // Fetch candidates
  const { candidates, total, success, error } = await getAllCandidates({
    companyId: activeCompanyId,
    campaignId,
    searchQuery,
    status: statusFilter as any,
    flags: flagsFilter as any,
    tags: tagsFilter,
    safeZone: safeZoneFilter,
    sortBy,
    sortOrder,
    limit: perPage,
    offset: (page - 1) * perPage,
  });

  console.log('Candidates fetch result:', { success, total, candidatesCount: candidates.length, error });

  if (!success) {
    return (
      <div className="w-full py-10">
        <div className="bg-red-50 border border-red-200 rounded-2xl p-8 shadow-sm">
          <h2 className="text-lg font-semibold text-red-800 mb-2">Error Loading Candidates</h2>
          <p className="text-red-600">{error || "Failed to load candidates"}</p>
        </div>
      </div>
    );
  }

  return (
    <CandidatesDashboardClient
      initialCandidates={candidates}
      totalCount={total}
      companyId={activeCompanyId}
      userId={user.id}
      userName={user.name || user.email || "Unknown"}
      currentPage={page}
      perPage={perPage}
      campaigns={campaigns}
      selectedCampaignId={campaignId}
    />
  );
}
