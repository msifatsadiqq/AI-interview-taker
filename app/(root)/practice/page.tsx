import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/actions/auth.action";
import { getUserCompanies } from "@/lib/actions/company.action";
import PracticeInterviewClient from "@/components/PracticeInterviewClient";

export const metadata = {
  title: "Practice Interview | InterviewAI",
  description: "Test your equipment before the real interview",
};

export default async function PracticeInterviewPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/sign-in");
  }

  const companiesResult = await getUserCompanies(user.id);
  if (!companiesResult.success || !companiesResult.companies || companiesResult.companies.length === 0) {
    redirect("/company");
  }

  return (
    <PracticeInterviewClient
      userId={user.id}
      companyId={companiesResult.companies[0].id}
    />
  );
}
