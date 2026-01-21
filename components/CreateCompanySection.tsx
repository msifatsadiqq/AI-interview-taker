"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { CreateCompanyForm } from '@/components/CreateCompanyForm';

interface CreateCompanySectionProps {
  userId: string;
}

export function CreateCompanySection({ userId }: CreateCompanySectionProps) {
  const [showForm, setShowForm] = useState(false);

  if (!showForm) {
    return (
      <div className="mb-8 p-6 bg-gradient-to-r from-purple-500/10 to-blue-500/10 border border-purple-500/20 rounded-lg">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
              🏢 Create Your Company Workspace
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              Set up a company account to manage teams, campaigns, and collaborate with colleagues
            </p>
          </div>
          <Button
            onClick={() => setShowForm(true)}
            className="bg-gradient-to-r from-primary-200 to-purple-400 hover:opacity-90"
          >
            Create Company
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mb-8 p-6 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white">
          Create New Company
        </h3>
        <Button
          onClick={() => setShowForm(false)}
          variant="outline"
          className="text-sm"
        >
          Cancel
        </Button>
      </div>
      
      <CreateCompanyForm 
        userId={userId} 
        onSuccess={() => setShowForm(false)}
      />
    </div>
  );
}
