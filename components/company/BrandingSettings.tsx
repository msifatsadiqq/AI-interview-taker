"use client";

import { useState } from 'react';
import { Company } from '@/types/multi-tenant';
import { updateCompanyBranding, getCompanySettings } from '@/lib/actions/companySettings.action';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';

interface BrandingSettingsProps {
  company: Company;
  userId: string;
}

export function BrandingSettings({ company, userId }: BrandingSettingsProps) {
  const [loading, setLoading] = useState(false);
  const [settings, setSettings] = useState<any>(null);

  const [formData, setFormData] = useState({
    logoUrl: '',
    primaryColor: '#6366f1',
    accentColor: '#a855f7',
    emailFromName: '',
    emailReplyTo: '',
  });

  // Load settings on mount
  useState(() => {
    getCompanySettings(company.id).then(data => {
      if (data.success && data.settings) {
        setFormData({
          logoUrl: data.settings.logoUrl || '',
          primaryColor: data.settings.primaryColor || '#6366f1',
          accentColor: data.settings.accentColor || '#a855f7',
          emailFromName: data.settings.emailFromName || '',
          emailReplyTo: data.settings.emailReplyTo || '',
        });
        setSettings(data.settings);
      }
    });
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const result = await updateCompanyBranding({
        companyId: company.id,
        userId,
        ...formData,
        brandingEnabled: true,
      });
      
      if (result.success) {
        toast.success('Branding updated successfully');
      } else {
        toast.error(result.error || 'Failed to update branding');
      }
    } catch (error) {
      toast.error('An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Brand Customization</h2>
        <p className="text-white/70 text-base">Customize your company's appearance in emails and candidate-facing pages</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium mb-2">Logo URL</label>
          <Input
            type="url"
            value={formData.logoUrl}
            onChange={(e) => setFormData({ ...formData, logoUrl: e.target.value })}
            placeholder="https://example.com/logo.png"
            className="bg-white/5 border-white/10"
          />
          <p className="text-xs text-white/50 mt-1">URL to your company logo (displayed in emails)</p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">Primary Color</label>
            <div className="flex gap-2">
              <Input
                type="color"
                value={formData.primaryColor}
                onChange={(e) => setFormData({ ...formData, primaryColor: e.target.value })}
                className="w-16 h-10 bg-white/5 border-white/10"
              />
              <Input
                type="text"
                value={formData.primaryColor}
                onChange={(e) => setFormData({ ...formData, primaryColor: e.target.value })}
                className="flex-1 bg-white/5 border-white/10"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Accent Color</label>
            <div className="flex gap-2">
              <Input
                type="color"
                value={formData.accentColor}
                onChange={(e) => setFormData({ ...formData, accentColor: e.target.value })}
                className="w-16 h-10 bg-white/5 border-white/10"
              />
              <Input
                type="text"
                value={formData.accentColor}
                onChange={(e) => setFormData({ ...formData, accentColor: e.target.value })}
                className="flex-1 bg-white/5 border-white/10"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">Email From Name</label>
            <Input
              type="text"
              value={formData.emailFromName}
              onChange={(e) => setFormData({ ...formData, emailFromName: e.target.value })}
              placeholder="Your Company HR"
              className="bg-white/5 border-white/10"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Email Reply-To</label>
            <Input
              type="email"
              value={formData.emailReplyTo}
              onChange={(e) => setFormData({ ...formData, emailReplyTo: e.target.value })}
              placeholder="hr@company.com"
              className="bg-white/5 border-white/10"
            />
          </div>
        </div>

        <div className="flex gap-4">
          <Button type="submit" disabled={loading} className="bg-gradient-to-r from-primary-200 to-purple-400">
            {loading ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </form>

      {settings && (
        <div className="mt-8 p-4 bg-white/5 rounded-lg border border-white/10">
          <h3 className="text-lg font-semibold mb-2">Email Preview</h3>
          <div 
            className="p-6 rounded-lg" 
            style={{ 
              background: `linear-gradient(135deg, ${formData.primaryColor}, ${formData.accentColor})` 
            }}
          >
            {formData.logoUrl && (
              <img src={formData.logoUrl} alt="Company Logo" className="h-8 mb-4" />
            )}
            <p className="text-sm text-white/90">From: {formData.emailFromName || 'Your Company'}</p>
            <p className="text-xs text-white/70 mt-1">Reply to: {formData.emailReplyTo || 'Not set'}</p>
          </div>
        </div>
      )}
    </div>
  );
}
