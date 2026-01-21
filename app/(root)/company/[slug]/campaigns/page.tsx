import { db } from '@/firebase/admin';
import { Company } from '@/types/multi-tenant';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

interface CompanyCampaignsPageProps {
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

interface CampaignData {
  id: string;
  jobTitle: string;
  jobDescription?: string;
  status: string;
  totalInvitations?: number;
  [key: string]: unknown;
}

async function getCompanyCampaigns(companyId: string): Promise<CampaignData[]> {
  try {
    const snapshot = await db
      .collection('job-campaigns')
      .where('companyId', '==', companyId)
      .orderBy('createdAt', 'desc')
      .limit(20)
      .get();

    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as CampaignData[];
  } catch (error) {
    console.error('getCompanyCampaigns error', error);
    return [];
  }
}

export default async function CompanyCampaignsPage({ params }: CompanyCampaignsPageProps) {
  const company = await getCompanyBySlug(params.slug);

  if (!company) {
    notFound();
  }

  const campaigns = await getCompanyCampaigns(company.id);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2">Campaigns</h1>
          <p className="text-white/70">Manage interview campaigns for {company.name}</p>
        </div>
        <Link href="/campaigns/create">
          <Button className="bg-gradient-to-r from-primary-200 to-purple-400">
            Create Campaign
          </Button>
        </Link>
      </div>

      {campaigns.length === 0 ? (
        <div className="text-center py-12 border border-white/10 rounded-lg">
          <p className="text-white/70 mb-4">No campaigns yet</p>
          <Link href="/campaigns/create">
            <Button className="bg-gradient-to-r from-primary-200 to-purple-400">
              Create Your First Campaign
            </Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {campaigns.map((campaign) => (
            <Link 
              key={campaign.id} 
              href={`/campaigns/${campaign.id}`}
              className="p-6 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 transition"
            >
              <h3 className="font-bold text-lg mb-2">{campaign.jobTitle}</h3>
              <p className="text-sm text-white/60 mb-4 line-clamp-2">{campaign.jobDescription}</p>
              <div className="flex items-center justify-between text-xs text-white/50">
                <span>Status: {campaign.status}</span>
                <span>{campaign.totalInvitations || 0} invited</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
