"use client";

import { useState, useEffect } from "react";
import { getAuditLogs } from "@/lib/actions/audit.action";
import type { AuditLog } from "@/types/admin";

export default function AdminAuditLogsPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>("all");

  useEffect(() => {
    loadLogs();
  }, [filter]);

  const loadLogs = async () => {
    setLoading(true);
    const result = await getAuditLogs({
      targetType: filter === "all" ? undefined : filter,
      limit: 100,
    });
    if (result.success && result.logs) {
      setLogs(result.logs);
    }
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="p-8">
        <div className="text-center text-gray-400">Loading audit logs...</div>
      </div>
    );
  }

  const actionColors: Record<string, string> = {
    create: "text-success-100 bg-success-100/10 border-success-100/20",
    update: "text-primary-200 bg-primary-200/10 border-primary-200/20",
    delete: "text-red-400 bg-red-500/10 border-red-500/20",
    view: "text-gray-400 bg-gray-500/10 border-gray-500/20",
    suspend: "text-yellow-400 bg-yellow-400/10 border-yellow-400/20",
    activate: "text-success-100 bg-success-100/10 border-success-100/20",
  };

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-white mb-2">Audit Logs</h1>
        <p className="text-gray-400">Track all admin actions and system changes</p>
      </div>

      {/* Filter */}
      <div className="mb-6">
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-primary-200/50"
        >
          <option value="all">All Actions</option>
          <option value="company">Company Actions</option>
          <option value="campaign">Campaign Actions</option>
          <option value="user">User Actions</option>
          <option value="system">System Actions</option>
        </select>
      </div>

      {/* Logs Timeline */}
      <div className="space-y-4">
        {logs.map((log) => {
          const actionType = log.action.split(".")[1];
          const colorClass = actionColors[actionType] || actionColors.view;

          return (
            <div
              key={log.id}
              className="bg-white/5 border border-white/10 rounded-xl p-6 hover:border-white/20 transition-colors"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium border ${colorClass}`}>
                      {log.action}
                    </span>
                    <span className="text-sm text-gray-400">
                      {new Date(log.timestamp).toLocaleString()}
                    </span>
                  </div>

                  <p className="text-white mb-1">
                    <span className="font-semibold">{log.adminEmail}</span>
                    {" performed "}
                    <span className="font-semibold">{actionType}</span>
                    {" on "}
                    <span className="font-semibold">{log.targetType}</span>
                    {log.targetName && `: ${log.targetName}`}
                  </p>

                  {log.details && Object.keys(log.details).length > 0 && (
                    <details className="mt-3">
                      <summary className="text-sm text-gray-400 cursor-pointer hover:text-gray-300">
                        View Details
                      </summary>
                      <pre className="mt-2 p-3 bg-black/30 rounded-lg text-xs text-gray-300 overflow-x-auto">
                        {JSON.stringify(log.details, null, 2)}
                      </pre>
                    </details>
                  )}
                </div>

                <div className="text-sm text-gray-500">
                  ID: {log.targetId.substring(0, 8)}...
                </div>
              </div>
            </div>
          );
        })}

        {logs.length === 0 && (
          <div className="bg-white/5 border border-white/10 rounded-xl p-12 text-center">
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
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
              />
            </svg>
            <p className="text-gray-400">No audit logs found</p>
          </div>
        )}
      </div>
    </div>
  );
}
