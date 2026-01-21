import { db } from '@/firebase/admin';
import { Company } from '@/types/multi-tenant';
import { getCompanyUsage } from '@/lib/actions/companySettings.action';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

interface CompanyDashboardProps {
  params: { slug: string };
}

async function getCompanyBySlug(slug: string): Promise<Company | null> {
  try {
    const snapshot = await db
      .collection('companies')
      .where('slug', '==', slug)
      .limit(1)
      .get();

    if (snapshot.empty) return null;
    const doc = snapshot.docs[0];
    return { id: doc.id, ...doc.data() } as Company;
  } catch (error) {
    console.error('getCompanyBySlug error', error);
    return null;
  }
}

export default async function CompanyDashboard({ params }: CompanyDashboardProps) {
  const company = await getCompanyBySlug(params.slug);

  if (!company) {
    notFound();
  }

  // TODO: Get userId from auth
  const userId = 'current-user-id';
  
  const usageResult = await getCompanyUsage(company.id, userId);
  const usage = usageResult.success ? usageResult.usage : null;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2">Company Dashboard</h1>
          <p className="text-white/70">Overview of your company&apos;s interview activities</p>
        </div>
        <div className="flex gap-3">
          <Link href={`/company/${params.slug}/campaigns`}>
            <Button className="bg-gradient-to-r from-primary-200 to-purple-400">
              View Campaigns
            </Button>
          </Link>
          <Link href={`/company/${params.slug}/settings`}>
            <Button variant="outline" className="border-white/10">
              Settings
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      {usage && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="p-6 rounded-lg border border-white/10 bg-gradient-to-br from-purple-900/20 to-transparent">
            <div className="text-white/70 text-sm mb-2">Active Campaigns</div>
            <div className="text-3xl font-bold">{usage.campaignsActive}</div>
          </div>
          
          <div className="p-6 rounded-lg border border-white/10 bg-gradient-to-br from-blue-900/20 to-transparent">
            <div className="text-white/70 text-sm mb-2">Interviews Completed</div>
            <div className="text-3xl font-bold">{usage.interviewsUsed}</div>
          </div>
          
          <div className="p-6 rounded-lg border border-white/10 bg-gradient-to-br from-green-900/20 to-transparent">
            <div className="text-white/70 text-sm mb-2">Candidates Invited</div>
            <div className="text-3xl font-bold">{usage.candidatesInvited}</div>
          </div>
          
          <div className="p-6 rounded-lg border border-white/10 bg-gradient-to-br from-orange-900/20 to-transparent">
            <div className="text-white/70 text-sm mb-2">Team Members</div>
            <div className="text-3xl font-bold">{usage.membersCount}</div>
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="p-6 rounded-lg border border-white/10 bg-white/5">
        <h2 className="text-xl font-bold mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link href="/campaigns/create" className="p-4 rounded-lg border border-white/10 hover:bg-white/5 transition">
            <div className="font-medium mb-1">Create Campaign</div>
            <div className="text-sm text-white/60">Start a new interview campaign</div>
          </Link>
          
          <Link href={`/company/${params.slug}/settings`} className="p-4 rounded-lg border border-white/10 hover:bg-white/5 transition">
            <div className="font-medium mb-1">Invite Team Member</div>
            <div className="text-sm text-white/60">Add people to your workspace</div>
          </Link>
          
          <Link href="/dashboard" className="p-4 rounded-lg border border-white/10 hover:bg-white/5 transition">
            <div className="font-medium mb-1">View Analytics</div>
            <div className="text-sm text-white/60">Analyze interview performance</div>
          </Link>
        </div>
      </div>

      {/* Recent Activity Placeholder */}
      <div className="p-6 rounded-lg border border-white/10 bg-white/5">
        <h2 className="text-xl font-bold mb-4">Recent Activity</h2>
        <div className="text-center py-8 text-white/50">
          No recent activity to display
        </div>
      </div>
    </div>
  );
}
