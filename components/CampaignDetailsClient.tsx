"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { toast } from "sonner";

interface CampaignDetailsClientProps {
  campaignId: string;
  userId: string;
}

export default function CampaignDetailsClient({ campaignId, userId }: CampaignDetailsClientProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [campaign, setCampaign] = useState<any | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Fetch campaign data - memoized to prevent infinite loops
  useEffect(() => {
    let isMounted = true; // Prevent state updates on unmounted component
    
    const fetchCampaign = async () => {
      if (!campaignId || !userId) return;
      
      try {
        const response = await fetch(`/api/campaigns/${campaignId}?userId=${userId}`);
        const data = await response.json();

        if (!isMounted) return; // Component unmounted, don't update state

        if (response.ok && data.campaign) {
          setCampaign(data.campaign);
        } else {
          setError(data.error || "Failed to fetch campaign");
          toast.error(data.error || "Failed to fetch campaign");
        }
      } catch (error) {
        if (!isMounted) return;
        console.error("Error fetching campaign:", error);
        setError("Failed to fetch campaign");
        toast.error("Failed to fetch campaign");
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchCampaign();

    return () => {
      isMounted = false; // Cleanup: mark component as unmounted
    };
  }, [campaignId, userId]); // Only re-run if campaignId or userId changes

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-200 mx-auto"></div>
          <p className="mt-4 text-gray-400">Loading campaign...</p>
        </div>
      </div>
    );
  }

  if (error || !campaign) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white mb-4">
            {error || "Campaign Not Found"}
          </h1>
          <Link href="/campaigns">
            <Button className="btn-primary">Back to Campaigns</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <Link
          href="/campaigns"
          className="text-sm text-primary-200 hover:text-primary-100 mb-2 inline-block"
        >
          ← Back to Campaigns
        </Link>
        <h1 className="text-3xl font-bold text-white">{campaign.name}</h1>
        <p className="text-gray-400 mt-1">{campaign.role}</p>
      </div>

      {/* Campaign Details */}
      <div className="dark-gradient rounded-2xl border border-white/10 p-6 mb-8">
        <h2 className="text-xl font-bold text-white mb-4">Campaign Details</h2>
        
        <div className="space-y-4">
          <div>
            <h3 className="text-sm font-medium text-gray-400">Status</h3>
            <span
              className={`inline-block mt-1 px-3 py-1 rounded-full text-sm font-medium border ${
                campaign.isActive
                  ? "bg-success-100/20 text-success-100 border-success-100/50"
                  : "bg-gray-700 text-gray-300 border-gray-600"
              }`}
            >
              {campaign.isActive ? "Active" : "Inactive"}
            </span>
          </div>

          <div>
            <h3 className="text-sm font-medium text-gray-400">Description</h3>
            <p className="text-white mt-1">{campaign.description || "No description"}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h3 className="text-sm font-medium text-gray-400">Duration</h3>
              <p className="text-white mt-1">{campaign.duration || 20} minutes</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-400">Experience Level</h3>
              <p className="text-white mt-1 capitalize">{campaign.experienceLevel || "Not specified"}</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-400">Max Attempts</h3>
              <p className="text-white mt-1">{campaign.maxAttempts || 1}</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-400">Created</h3>
              <p className="text-white mt-1">
                {campaign.createdAt ? new Date(campaign.createdAt).toLocaleDateString() : "N/A"}
              </p>
            </div>
          </div>

          {campaign.questions && (
            <div>
              <h3 className="text-sm font-medium text-gray-400 mb-2">Interview Questions</h3>
              <ol className="list-decimal list-inside space-y-2 text-gray-300">
                {campaign.questions.split("\n").filter((q: string) => q.trim()).map((question: string, index: number) => (
                  <li key={index}>{question.trim()}</li>
                ))}
              </ol>
            </div>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-4">
        <Link href={`/campaigns/${campaignId}/edit`}>
          <Button variant="outline" className="border-white/10 text-white hover:bg-dark-200">
            Edit Campaign
          </Button>
        </Link>
        <Link href={`/campaigns/${campaignId}/invitations`}>
          <Button className="btn-primary">
            View Invitations
          </Button>
        </Link>
      </div>
    </div>
  );
}
