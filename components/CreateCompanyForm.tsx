"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';

interface CreateCompanyFormProps {
  userId: string;
  onSuccess?: () => void;
}

export function CreateCompanyForm({ userId, onSuccess }: CreateCompanyFormProps) {
  const [companyName, setCompanyName] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!companyName.trim()) {
      toast.error('Please enter a company name');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/api/company/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: companyName,
          ownerUserId: userId
        })
      });

      const result = await response.json();

      if (result.success) {
        toast.success('Company created successfully!');
        
        // Fetch the company to get the slug
        const companyResponse = await fetch(`/api/company/${result.companyId}`);
        const companyData = await companyResponse.json();
        
        // Redirect to company dashboard
        if (companyData.success && companyData.company?.slug) {
          router.push(`/company/${companyData.company.slug}`);
        }
        
        setCompanyName('');
        onSuccess?.();
      } else {
        toast.error(result.error || 'Failed to create company');
      }
    } catch (error) {
      console.error('Create company error:', error);
      toast.error('An error occurred while creating the company');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="companyName" className="block text-sm font-medium mb-2">
          Company Name
        </label>
        <Input
          id="companyName"
          type="text"
          value={companyName}
          onChange={(e) => setCompanyName(e.target.value)}
          placeholder="e.g., Acme Corporation"
          className="bg-white/5 border-white/10"
          disabled={loading}
          autoFocus
        />
        <p className="text-xs text-white/50 mt-1">
          A unique URL slug will be automatically generated
        </p>
      </div>

      <div className="flex gap-3">
        <Button 
          type="submit" 
          disabled={loading || !companyName.trim()}
          className="bg-gradient-to-r from-primary-200 to-purple-400"
        >
          {loading ? 'Creating...' : 'Create Company'}
        </Button>
      </div>
    </form>
  );
}
