"use client";

import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { BrandingSettings } from './BrandingSettings';
import { MembersManager } from './MembersManager';
import { Company } from '@/types/multi-tenant';

interface CompanySettingsProps {
  company: Company;
  userId: string;
}

export function CompanySettings({ company, userId }: CompanySettingsProps) {
  return (
    <div className="w-full">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">{company.name} Settings</h1>
        <p className="text-white/70">Manage your company branding and team members</p>
      </div>
      
      <Tabs defaultValue="branding" className="w-full">
        <TabsList className="bg-white/5 border border-white/10 p-1">
          <TabsTrigger 
            value="branding"
            className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-primary-200 data-[state=active]:to-purple-400"
          >
            Branding
          </TabsTrigger>
          <TabsTrigger 
            value="members"
            className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-primary-200 data-[state=active]:to-purple-400"
          >
            Team Members
          </TabsTrigger>
        </TabsList>

        <TabsContent value="branding" className="mt-6">
          <div className="w-full overflow-hidden relative rounded-2xl p-10 bg-gradient-to-br from-purple-900/20 to-primary-900/20 border border-white/10">
            <BrandingSettings company={company} userId={userId} />
          </div>
        </TabsContent>

        <TabsContent value="members" className="mt-6">
          <div className="w-full overflow-hidden relative rounded-2xl p-10 bg-gradient-to-br from-purple-900/20 to-primary-900/20 border border-white/10">
            <MembersManager company={company} userId={userId} />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
