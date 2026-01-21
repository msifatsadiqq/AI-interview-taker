import { redirect } from "next/navigation";
import { auth } from "@/firebase/admin";
import { cookies } from "next/headers";
import { getUserCompanies } from "@/lib/actions/company.action";
import CampaignFormWrapper from "@/components/CampaignFormWrapper";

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

export default async function CreateCampaignPage() {
  const user = await getCurrentUser();
  
  // Require authentication
  if (!user) {
    redirect('/sign-in');
  }
  
  const userId = user.id;

  // Check if user has any companies
  const companiesResult = await getUserCompanies(userId);
  const companies = companiesResult.companies || [];
  
  // If no company, redirect to campaigns page where they'll see create company form
  if (companies.length === 0) {
    redirect("/campaigns");
  }

  // Use the first company (or implement company selection logic)
  const companyId = companies[0].id;

  return (
    <div className="container mx-auto px-4 py-8">
      <CampaignFormWrapper
        userId={userId}
        companyId={companyId}
      />
    </div>
  );
}
