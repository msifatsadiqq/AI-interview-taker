import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/actions/auth.action";
import { getOnboardingState, createOnboardingState } from "@/lib/actions/onboarding.action";
import { getUserCompanies } from "@/lib/actions/company.action";
import OnboardingWizard from "@/components/onboarding/OnboardingWizard";

export default async function OnboardingPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/sign-in");
  }

  // Get user's companies
  const companiesResult = await getUserCompanies(user.id);
  if (!companiesResult.success || !companiesResult.companies || companiesResult.companies.length === 0) {
    redirect("/company");
  }

  const companyId = companiesResult.companies[0].id;

  // Get or create onboarding state
  let onboardingState = await getOnboardingState(user.id);
  
  if (!onboardingState.success || !onboardingState.data) {
    // Create initial onboarding state
    const createResult = await createOnboardingState(user.id);
    if (createResult.success && createResult.data) {
      onboardingState = { success: true, data: createResult.data };
    }
  }

  // If onboarding is already complete, redirect to dashboard
  if (onboardingState.data?.isComplete) {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-primary-900 to-gray-900 flex items-center justify-center p-4">
      <OnboardingWizard
        userId={user.id}
        companyId={companyId}
        initialState={onboardingState.data || null}
      />
    </div>
  );
}
