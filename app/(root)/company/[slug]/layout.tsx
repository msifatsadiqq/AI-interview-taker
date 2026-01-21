import { ReactNode } from 'react';
import { db } from '@/firebase/admin';
import { Company } from '@/types/multi-tenant';
import { notFound } from 'next/navigation';

interface CompanyLayoutProps {
  children: ReactNode;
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

export default async function CompanyLayout({ children, params }: CompanyLayoutProps) {
  const company = await getCompanyBySlug(params.slug);

  if (!company) {
    notFound();
  }

  // TODO: Verify user has access to this company
  
  return (
    <div className="min-h-screen">
      <div className="border-b border-white/10 bg-[#1A1C20]/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary-200 to-purple-400 flex items-center justify-center text-sm font-bold">
              {company.name.charAt(0)}
            </div>
            <div>
              <h1 className="text-lg font-bold">{company.name}</h1>
              <p className="text-xs text-white/50">{company.slug}</p>
            </div>
          </div>
        </div>
      </div>
      
      <div className="max-w-7xl mx-auto px-4 py-8">
        {children}
      </div>
    </div>
  );
}
