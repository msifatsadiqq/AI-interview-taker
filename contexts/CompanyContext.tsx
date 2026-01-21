"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';
import { Company, CompanyMember } from '@/types/multi-tenant';

interface CompanyContextValue {
  currentCompany: Company | null;
  userMemberships: CompanyMember[];
  setCurrentCompany: (company: Company) => void;
  loading: boolean;
}

const CompanyContext = createContext<CompanyContextValue | undefined>(undefined);

export function CompanyProvider({ children }: { children: React.ReactNode }) {
  const [currentCompany, setCurrentCompany] = useState<Company | null>(null);
  const [userMemberships, setUserMemberships] = useState<CompanyMember[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // TODO: Load user's companies and set default
    // For now, simulate loading
    setLoading(false);
  }, []);

  return (
    <CompanyContext.Provider value={{ currentCompany, userMemberships, setCurrentCompany, loading }}>
      {children}
    </CompanyContext.Provider>
  );
}

export function useCompany() {
  const context = useContext(CompanyContext);
  if (!context) {
    throw new Error('useCompany must be used within CompanyProvider');
  }
  return context;
}
