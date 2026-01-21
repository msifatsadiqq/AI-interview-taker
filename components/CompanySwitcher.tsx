"use client";

import { useState } from 'react';
import { useCompany } from '@/contexts/CompanyContext';
import { Company } from '@/types/multi-tenant';

export function CompanySwitcher() {
  const { currentCompany, userMemberships, setCurrentCompany } = useCompany();
  const [isOpen, setIsOpen] = useState(false);

  // Get unique companies from memberships
  const companies: Company[] = []; // TODO: Fetch companies from memberships

  if (companies.length <= 1) return null;

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 rounded-lg border border-white/10 hover:bg-white/5 transition"
      >
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-200 to-purple-400 flex items-center justify-center text-sm font-bold">
            {currentCompany?.name.charAt(0) || 'P'}
          </div>
          <span className="text-sm font-medium">{currentCompany?.name || 'Personal Workspace'}</span>
        </div>
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isOpen && (
        <div className="absolute top-full mt-2 w-64 rounded-lg border border-white/10 bg-[#1A1C20] shadow-xl z-50">
          <div className="p-2">
            {companies.map((company) => (
              <button
                key={company.id}
                onClick={() => {
                  setCurrentCompany(company);
                  setIsOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-white/5 transition ${
                  currentCompany?.id === company.id ? 'bg-white/10' : ''
                }`}
              >
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-200 to-purple-400 flex items-center justify-center text-sm font-bold">
                  {company.name.charAt(0)}
                </div>
                <div className="flex-1 text-left">
                  <div className="text-sm font-medium">{company.name}</div>
                  <div className="text-xs text-white/50">{company.slug}</div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
