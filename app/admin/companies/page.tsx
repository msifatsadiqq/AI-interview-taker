"use client";

import { useState, useEffect } from "react";
import { getAllCompanies, adminDeleteCompany } from "@/lib/actions/admin.action";
import type { CompanyWithDetails } from "@/types/admin";
import Link from "next/link";

export default function AdminCompaniesPage() {
  const [companies, setCompanies] = useState<CompanyWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  useEffect(() => {
    loadCompanies();
  }, []);

  const loadCompanies = async () => {
    setLoading(true);
    const result = await getAllCompanies();
    if (result.success && result.companies) {
      setCompanies(result.companies);
    }
    setLoading(false);
  };

  const handleDelete = async (companyId: string) => {
    if (deleteConfirm !== companyId) {
      setDeleteConfirm(companyId);
      setTimeout(() => setDeleteConfirm(null), 3000);
      return;
    }

    const result = await adminDeleteCompany(companyId);
    if (result.success) {
      setCompanies(companies.filter((c) => c.id !== companyId));
      setDeleteConfirm(null);
    }
  };

  const filteredCompanies = companies.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.slug.toLowerCase().includes(search.toLowerCase()) ||
      c.ownerEmail?.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <div className="p-8">
        <div className="text-center text-gray-400">Loading companies...</div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-white mb-2">Company Management</h1>
        <p className="text-gray-400">View and manage all companies on the platform</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-gradient-to-br from-primary-200/10 to-primary-200/5 border border-primary-200/20 rounded-xl p-6">
          <p className="text-sm text-gray-400 mb-1">Total Companies</p>
          <p className="text-3xl font-bold text-white">{companies.length}</p>
        </div>
        <div className="bg-gradient-to-br from-success-100/10 to-success-100/5 border border-success-100/20 rounded-xl p-6">
          <p className="text-sm text-gray-400 mb-1">Active Companies</p>
          <p className="text-3xl font-bold text-white">
            {companies.filter((c) => c.status === "active").length}
          </p>
        </div>
        <div className="bg-gradient-to-br from-accent-200/10 to-accent-200/5 border border-accent-200/20 rounded-xl p-6">
          <p className="text-sm text-gray-400 mb-1">Total Members</p>
          <p className="text-3xl font-bold text-white">
            {companies.reduce((sum, c) => sum + c.memberCount, 0)}
          </p>
        </div>
      </div>

      {/* Search */}
      <div className="mb-6">
        <input
          type="text"
          placeholder="Search companies by name, slug, or owner email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-primary-200/50"
        />
      </div>

      {/* Companies Table */}
      <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/10">
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Company</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Owner</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Members</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Campaigns</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Status</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Created</th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-gray-300">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredCompanies.map((company) => (
                <tr key={company.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                  <td className="px-6 py-4">
                    <div>
                      <p className="font-semibold text-white">{company.name}</p>
                      <p className="text-sm text-gray-400">/{company.slug}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div>
                      <p className="text-white">{company.ownerName || "N/A"}</p>
                      <p className="text-sm text-gray-400">{company.ownerEmail || "N/A"}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-white">{company.memberCount}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-white">{company.campaignCount}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        company.status === "active"
                          ? "bg-success-100/10 text-success-100 border border-success-100/20"
                          : "bg-red-500/10 text-red-400 border border-red-500/20"
                      }`}
                    >
                      {company.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-gray-400 text-sm">
                      {new Date(company.createdAt).toLocaleDateString()}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        href={`/company/${company.slug}`}
                        className="px-3 py-1.5 bg-primary-200/10 text-primary-200 rounded-lg hover:bg-primary-200/20 transition-colors text-sm font-medium"
                      >
                        View
                      </Link>
                      <button
                        onClick={() => handleDelete(company.id)}
                        className={`px-3 py-1.5 rounded-lg transition-colors text-sm font-medium ${
                          deleteConfirm === company.id
                            ? "bg-red-500 text-white hover:bg-red-600"
                            : "bg-red-500/10 text-red-400 hover:bg-red-500/20"
                        }`}
                      >
                        {deleteConfirm === company.id ? "Confirm?" : "Delete"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredCompanies.length === 0 && (
          <div className="p-12 text-center">
            <svg
              className="w-16 h-16 text-gray-600 mx-auto mb-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
              />
            </svg>
            <p className="text-gray-400">No companies found</p>
          </div>
        )}
      </div>
    </div>
  );
}
