import { db } from '@/firebase/admin';
import { Company } from '@/types/multi-tenant';
import { CompanySettings } from '@/components/company/CompanySettings';
import { notFound, redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/actions/auth.action';
import { requireCompanyPermission } from '@/lib/authorization/companyAuth';

interface CompanySettingsPageProps {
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

export default async function CompanySettingsPage({ params }: CompanySettingsPageProps) {
  // Get current user
  const user = await getCurrentUser();
  if (!user) {
    redirect('/sign-in');
  }

  const company = await getCompanyBySlug(params.slug);

  if (!company) {
    notFound();
  }

  // Verify user has permission to manage company settings
  try {
    await requireCompanyPermission({ 
      companyId: company.id, 
      userId: user.id, 
      permission: 'company.manage' 
    });
  } catch (error) {
    // User doesn't have permission, redirect to dashboard
    redirect('/dashboard');
  }

  return <CompanySettings company={company} userId={user.id} />;
}
