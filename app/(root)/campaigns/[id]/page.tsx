import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/actions/auth.action";
import CampaignDetailsClient from "@/components/CampaignDetailsClient";

export default async function CampaignDetailsPage({
  params,
}: {
  params: { id: string };
}) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/sign-in");
  }

  return <CampaignDetailsClient campaignId={params.id} userId={user.id} />;
}
