import Link from "next/link";
import { Button } from "@/components/ui/button";
import { getUserCampaigns } from "@/lib/actions/campaign.action";
import { getUserCompanies } from "@/lib/actions/company.action";
import { auth } from "@/firebase/admin";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import CampaignsDashboard from "@/components/CampaignsDashboard";
import { CreateCompanySection } from "@/components/CreateCompanySection";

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

export default async function CampaignsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; search?: string }>;
}) {
  const user = await getCurrentUser();
  
  // Require authentication - redirect if not logged in
  if (!user) {
    redirect('/sign-in');
  }
  
  const userId = user.id;
  
  // Check if user has any companies
  const companiesResult = await getUserCompanies(userId);
  
  // Handle or no companies case
  const companies = companiesResult.success ? (companiesResult.companies || []) : [];
  const hasCompany = companies.length > 0;

  console.log('getUserCompanies result:', { success: companiesResult.success, companiesCount: companies.length });

  // If no company, show create company prompt
  if (!hasCompany) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50/30">
        <div className="w-full py-16">
          <div className="text-center mb-8 max-w-4xl mx-auto">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">Welcome to Campaign Management</h1>
            <p className="text-gray-600 text-lg">
              Before creating campaigns, you need to set up your company workspace
            </p>
          </div>

          <div className="bg-white border border-gray-200 rounded-2xl p-8 shadow-lg">
            <div className="flex items-start gap-6 mb-8">
              <div className="bg-blue-100 p-4 rounded-xl">
                <svg className="w-12 h-12 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <div className="flex-1">
                <h2 className="text-2xl font-bold text-gray-900 mb-3">Why Create a Company?</h2>
                <ul className="space-y-2 text-gray-700">
                  <li className="flex items-start gap-2">
                    <svg className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    <span>Organize all your campaigns in one workspace</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <svg className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    <span>Invite team members to collaborate</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <svg className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    <span>Customize branding for candidate-facing pages</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <svg className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    <span>Track analytics across all campaigns</span>
                  </li>
                </ul>
              </div>
            </div>

            <CreateCompanySection userId={userId} />
          </div>

          <div className="mt-8 text-center text-sm text-gray-600">
            <p>Already have a company? <Link href="/dashboard" className="text-blue-600 hover:text-blue-700 font-medium hover:underline">Go to Dashboard</Link></p>
          </div>
        </div>
      </div>
    );
  }
  
  const params = await searchParams;
  const statusFilter = params.status as "draft" | "active" | "paused" | "completed" | "archived" | undefined;

  // Get user's primary company for filtering campaigns
  const primaryCompany = companies[0];

  // Fetch campaigns for this company only (multi-tenant isolation)
  const { campaigns = [] } = await getUserCampaigns(primaryCompany.id, {
    status: statusFilter,
    limit: 50,
  });

  // Calculate statistics
  const activeCampaigns = campaigns.filter(c => c.status === "active").length;
  const totalInvitations = campaigns.reduce((sum, c) => sum + c.totalInvitations, 0);
  const totalCompleted = campaigns.reduce((sum, c) => sum + c.completedInterviews, 0);
  const completionRate = totalInvitations > 0 
    ? Math.round((totalCompleted / totalInvitations) * 100) 
    : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50/30">
      <div className="w-full py-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-4xl font-bold text-gray-900">Interview Campaigns</h1>
              <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm font-medium border border-blue-200">
                {primaryCompany.name}
              </span>
            </div>
            <p className="text-gray-600">
              Manage bulk interview campaigns and track candidate progress
            </p>
          </div>
          <Link href="/campaigns/create">
            <Button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold px-6 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all">
              + Create New Campaign
            </Button>
          </Link>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-2xl p-6 border border-gray-200 hover:border-blue-300 hover:shadow-lg transition-all">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-2">Active Campaigns</p>
                <p className="text-4xl font-bold text-blue-600">{activeCampaigns}</p>
              </div>
              <div className="bg-blue-100 p-4 rounded-xl">
                <svg className="w-8 h-8 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-gray-200 hover:border-purple-300 hover:shadow-lg transition-all">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-2">Total Invitations</p>
                <p className="text-4xl font-bold text-purple-600">{totalInvitations}</p>
              </div>
              <div className="bg-purple-100 p-4 rounded-xl">
                <svg className="w-8 h-8 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-gray-200 hover:border-green-300 hover:shadow-lg transition-all">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-2">Completion Rate</p>
                <p className="text-4xl font-bold text-green-600">{completionRate}%</p>
              </div>
              <div className="bg-green-100 p-4 rounded-xl">
                <svg className="w-8 h-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Campaigns Table */}
        <CampaignsDashboard 
          campaigns={campaigns} 
          userId={userId}
          initialStatus={statusFilter}
        />
      </div>
    </div>
  );
}
