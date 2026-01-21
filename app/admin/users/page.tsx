"use client";

import { useState, useEffect } from "react";
import { getAllUsers, adminToggleUserStatus } from "@/lib/actions/admin.action";
import type { UserWithCompanies } from "@/types/admin";

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserWithCompanies[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    setLoading(true);
    const result = await getAllUsers({ limit: 200 });
    if (result.success && result.users) {
      setUsers(result.users);
    }
    setLoading(false);
  };

  const handleToggleStatus = async (userId: string, suspend: boolean) => {
    const result = await adminToggleUserStatus(userId, suspend);
    if (result.success) {
      setUsers(
        users.map((u) =>
          u.userId === userId ? { ...u, status: suspend ? "suspended" : "active" } : u
        )
      );
    }
  };

  const filteredUsers = users.filter(
    (u) =>
      u.email.toLowerCase().includes(search.toLowerCase()) ||
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.companies.some((c) => c.companyName.toLowerCase().includes(search.toLowerCase()))
  );

  if (loading) {
    return (
      <div className="p-8">
        <div className="text-center text-gray-400">Loading users...</div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-white mb-2">User Management</h1>
        <p className="text-gray-400">View and manage all users on the platform</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-gradient-to-br from-primary-200/10 to-primary-200/5 border border-primary-200/20 rounded-xl p-6">
          <p className="text-sm text-gray-400 mb-1">Total Users</p>
          <p className="text-3xl font-bold text-white">{users.length}</p>
        </div>
        <div className="bg-gradient-to-br from-success-100/10 to-success-100/5 border border-success-100/20 rounded-xl p-6">
          <p className="text-sm text-gray-400 mb-1">Active Users</p>
          <p className="text-3xl font-bold text-white">
            {users.filter((u) => u.status === "active").length}
          </p>
        </div>
        <div className="bg-gradient-to-br from-red-500/10 to-red-500/5 border border-red-500/20 rounded-xl p-6">
          <p className="text-sm text-gray-400 mb-1">Suspended</p>
          <p className="text-3xl font-bold text-white">
            {users.filter((u) => u.status === "suspended").length}
          </p>
        </div>
      </div>

      {/* Search */}
      <div className="mb-6">
        <input
          type="text"
          placeholder="Search users by name, email, or company..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-primary-200/50"
        />
      </div>

      {/* Users Table */}
      <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/10">
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">User</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Companies</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Campaigns</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Status</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Joined</th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-gray-300">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((user) => (
                <tr key={user.userId} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                  <td className="px-6 py-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-white">{user.name || "N/A"}</p>
                        {user.isSuperAdmin && (
                          <span className="px-2 py-0.5 bg-yellow-400/10 text-yellow-400 border border-yellow-400/20 rounded text-xs font-medium">
                            ADMIN
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-400">{user.email}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="space-y-1">
                      {user.companies.length === 0 ? (
                        <span className="text-gray-400 text-sm">No companies</span>
                      ) : (
                        user.companies.map((company) => (
                          <div key={company.companyId} className="flex items-center gap-2">
                            <span className="text-white text-sm">{company.companyName}</span>
                            <span className="px-2 py-0.5 bg-primary-200/10 text-primary-200 rounded text-xs">
                              {company.role}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-white">{user.totalCampaigns}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        user.status === "active"
                          ? "bg-success-100/10 text-success-100 border border-success-100/20"
                          : "bg-red-500/10 text-red-400 border border-red-500/20"
                      }`}
                    >
                      {user.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-gray-400 text-sm">
                      {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : "N/A"}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-2">
                      {user.status === "active" ? (
                        <button
                          onClick={() => handleToggleStatus(user.userId, true)}
                          className="px-3 py-1.5 bg-red-500/10 text-red-400 rounded-lg hover:bg-red-500/20 transition-colors text-sm font-medium"
                          disabled={user.isSuperAdmin}
                        >
                          Suspend
                        </button>
                      ) : (
                        <button
                          onClick={() => handleToggleStatus(user.userId, false)}
                          className="px-3 py-1.5 bg-success-100/10 text-success-100 rounded-lg hover:bg-success-100/20 transition-colors text-sm font-medium"
                        >
                          Activate
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredUsers.length === 0 && (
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
                d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
              />
            </svg>
            <p className="text-gray-400">No users found</p>
          </div>
        )}
      </div>
    </div>
  );
}
