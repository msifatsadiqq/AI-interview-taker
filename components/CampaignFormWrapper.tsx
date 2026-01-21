"use client";

import { useRouter } from "next/navigation";
import CampaignForm from "@/components/CampaignForm";

interface CampaignFormWrapperProps {
  userId: string;
  companyId: string;
}

export default function CampaignFormWrapper({ userId, companyId }: CampaignFormWrapperProps) {
  const router = useRouter();

  const handleSuccess = (campaignId: string) => {
    router.push(`/campaigns/${campaignId}`);
  };

  return (
    <CampaignForm
      userId={userId}
      companyId={companyId}
      onSuccess={handleSuccess}
    />
  );
}
