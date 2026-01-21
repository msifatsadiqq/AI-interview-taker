import { redirect } from "next/navigation";
import { getCampaignById } from "@/lib/actions/campaign.action";
import { auth } from "@/firebase/admin";
import { cookies } from "next/headers";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import BulkInvitationForm from "@/components/BulkInvitationForm";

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
  } catch (error) {
    return null;
  }
}

export default async function InvitationsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: campaignId } = await params;
  const user = await getCurrentUser();
  
  // Require authentication
  if (!user) {
    redirect('/sign-in');
  }
  
  const userId = user.id;

  // Fetch campaign details
  const { campaign, error } = await getCampaignById(campaignId, userId);

  if (error || !campaign) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="dark-gradient border border-destructive-100/50 rounded-2xl p-6">
          <h2 className="text-xl font-semibold text-destructive-100 mb-2">Campaign Not Found</h2>
          <p className="text-gray-400 mb-4">{error || "Campaign doesn't exist"}</p>
          <Link href="/campaigns">
            <Button className="btn-primary">← Back to Campaigns</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      {/* Header */}
      <div className="mb-8">
        <Link
          href={`/campaigns/${campaignId}`}
          className="text-primary-200 hover:text-primary-100 text-sm mb-2 inline-block"
        >
          ← Back to Campaign
        </Link>
        <h1 className="text-3xl font-bold text-white">Invite Candidates</h1>
        <p className="text-gray-400 mt-2">
          Campaign: <span className="font-medium text-white">{campaign.title}</span>
        </p>
        <p className="text-sm text-gray-500 mt-1">
          {campaign.jobTitle} • {campaign.department}
        </p>
      </div>

      {/* Campaign Status Warning */}
      {campaign.status !== "active" && (
        <div className="mb-6 bg-yellow-500/10 border border-yellow-500/30 rounded-2xl p-4">
          <div className="flex items-start">
            <svg
              className="h-5 w-5 text-yellow-400 mt-0.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-yellow-400">
                Campaign is {campaign.status}
              </h3>
              <p className="text-sm text-gray-400 mt-1">
                {campaign.status === "draft"
                  ? "You need to activate this campaign before candidates can take interviews."
                  : campaign.status === "paused"
                  ? "This campaign is currently paused. Candidates cannot access their interviews."
                  : "This campaign is not active."}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Campaign Info */}
      <div className="dark-gradient border border-white/10 rounded-2xl p-6 mb-8">
        <h2 className="text-lg font-semibold mb-4 text-white">Campaign Details</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-gray-400">Interview Duration:</span>
            <span className="ml-2 font-medium text-white">{campaign.interviewDuration} minutes</span>
          </div>
          <div>
            <span className="text-gray-400">Link Expiry:</span>
            <span className="ml-2 font-medium text-white">{campaign.interviewLinkExpiryHours} hours</span>
          </div>
          <div>
            <span className="text-gray-400">Screening Threshold:</span>
            <span className="ml-2 font-medium text-white">{campaign.screeningThreshold}%</span>
          </div>
          <div>
            <span className="text-gray-400">Auto-Shortlist:</span>
            <span className="ml-2 font-medium text-white">{campaign.autoShortlist ? "Yes" : "No"}</span>
          </div>
        </div>
      </div>

      {/* Invitation Form */}
      <div className="dark-gradient rounded-2xl shadow-md border border-white/10 p-6">
        <BulkInvitationForm
          campaignId={campaignId}
          userId={userId}
        />
      </div>

      {/* Help Section */}
      <div className="mt-8 dark-gradient border border-white/10 rounded-2xl p-6">
        <h3 className="text-lg font-semibold mb-3 text-white">Need Help?</h3>
        <div className="space-y-2 text-sm text-gray-400">
          <p>
            <strong className="text-white">Email Notifications:</strong>{" "}
            {campaign.sendInvitationEmail
              ? "Candidates will receive an email with their interview link"
              : "Email notifications are disabled for this campaign"}
          </p>
          <p>
            <strong className="text-white">Interview Links:</strong> Each candidate receives a unique, secure link that
            expires after {campaign.interviewLinkExpiryHours} hours
          </p>
          <p>
            <strong className="text-white">CSV Format:</strong> Make sure your CSV file has an "email" column. Name and
            phone are optional
          </p>
        </div>
      </div>
    </div>
  );
}
