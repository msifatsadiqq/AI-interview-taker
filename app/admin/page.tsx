import { getAdminStats } from "@/lib/actions/admin.action";

export default async function AdminDashboard() {
  const { stats, error } = await getAdminStats();

  if (error || !stats) {
    return (
      <div className="p-8">
        <div className="bg-red-500/10 border border-red-500/50 rounded-xl p-6">
          <p className="text-red-400">Error loading dashboard: {error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-white mb-2">Super Admin Portal</h1>
        <p className="text-gray-400">Platform management and oversight</p>
      </div>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <StatCard
          title="Total Companies"
          value={stats.totalCompanies}
          change={stats.companiesCreatedThisMonth}
          changeLabel="this month"
          icon="building"
          color="primary"
        />
        <StatCard
          title="Total Users"
          value={stats.totalUsers}
          change={stats.usersJoinedThisMonth}
          changeLabel="this month"
          icon="users"
          color="success"
        />
        <StatCard
          title="Total Campaigns"
          value={stats.totalCampaigns}
          change={stats.campaignsCreatedThisMonth}
          changeLabel="this month"
          icon="briefcase"
          color="accent"
        />
      </div>

      {/* Platform Activity Overview */}
      <div className="bg-gradient-to-br from-white/5 to-white/0 border border-white/10 rounded-2xl p-6 mb-8">
        <h2 className="text-xl font-bold text-white mb-4">Platform Activity</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div>
            <p className="text-sm text-gray-400 mb-1">Active Campaigns</p>
            <p className="text-2xl font-bold text-white">{stats.activeCampaigns}</p>
            <p className="text-xs text-gray-500 mt-1">
              {((stats.activeCampaigns / stats.totalCampaigns) * 100 || 0).toFixed(0)}% of total
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-400 mb-1">Proctored Sessions</p>
            <p className="text-2xl font-bold text-white">{stats.totalProctoredSessions}</p>
            <p className="text-xs text-gray-500 mt-1">Total monitored</p>
          </div>
          <div>
            <p className="text-sm text-gray-400 mb-1">Flagged Sessions</p>
            <p className="text-2xl font-bold text-yellow-400">{stats.flaggedSessions}</p>
            <p className="text-xs text-gray-500 mt-1">
              {stats.totalProctoredSessions > 0 ? ((stats.flaggedSessions / stats.totalProctoredSessions) * 100).toFixed(1) : 0}% of total
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-400 mb-1">This Month</p>
            <p className="text-2xl font-bold text-primary-200">+{stats.companiesCreatedThisMonth + stats.usersJoinedThisMonth}</p>
            <p className="text-xs text-gray-500 mt-1">New users & companies</p>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <QuickActionCard
          title="Manage Companies"
          description="View, edit, and delete companies"
          href="/admin/companies"
          icon="building"
          stats={`${stats.totalCompanies} companies`}
        />
        <QuickActionCard
          title="Manage Users"
          description="View and manage user accounts"
          href="/admin/users"
          icon="users"
          stats={`${stats.totalUsers} users`}
        />
        <QuickActionCard
          title="Audit Logs"
          description="View system activity and changes"
          href="/admin/audit-logs"
          icon="clipboard"
          stats="System monitoring"
        />
      </div>
    </div>
  );
}

function StatCard({
  title,
  value,
  change,
  changeLabel,
  subtitle,
  icon,
  color,
}: {
  title: string;
  value: number;
  change?: number;
  changeLabel?: string;
  subtitle?: string;
  icon: string;
  color: 'primary' | 'accent' | 'success' | 'warning';
}) {
  const colorClasses = {
    primary: 'from-primary-200/10 to-primary-200/5 border-primary-200/20',
    accent: 'from-accent-200/10 to-accent-200/5 border-accent-200/20',
    success: 'from-success-100/10 to-success-100/5 border-success-100/20',
    warning: 'from-yellow-400/10 to-yellow-400/5 border-yellow-400/20',
  };

  const iconColorClasses = {
    primary: 'text-primary-200 bg-primary-200/10',
    accent: 'text-accent-200 bg-accent-200/10',
    success: 'text-success-100 bg-success-100/10',
    warning: 'text-yellow-400 bg-yellow-400/10',
  };

  const icons: Record<string, React.ReactNode> = {
    building: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
      </svg>
    ),
    briefcase: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
      </svg>
    ),
    users: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
      </svg>
    ),
    chart: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    ),
    shield: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
      </svg>
    ),
    alert: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
      </svg>
    ),
  };

  return (
    <div className={`bg-gradient-to-br ${colorClasses[color]} border rounded-2xl p-6 hover:scale-105 transition-transform`}>
      <div className="flex items-start justify-between mb-4">
        <div>
          <p className="text-sm text-gray-400 mb-1">{title}</p>
          <p className="text-3xl font-bold text-white">{value.toLocaleString()}</p>
        </div>
        <div className={`p-3 rounded-xl ${iconColorClasses[color]}`}>
          {icons[icon]}
        </div>
      </div>
      {change !== undefined && changeLabel && (
        <div className="flex items-center gap-2 text-sm">
          <span className="text-success-100">+{change}</span>
          <span className="text-gray-400">{changeLabel}</span>
        </div>
      )}
      {subtitle && (
        <p className="text-sm text-gray-400 mt-2">{subtitle}</p>
      )}
    </div>
  );
}

function QuickActionCard({
  title,
  description,
  href,
  icon,
  stats,
}: {
  title: string;
  description: string;
  href: string;
  icon: string;
  stats: string;
}) {
  const icons: Record<string, React.ReactNode> = {
    building: (
      <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
      </svg>
    ),
    users: (
      <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
      </svg>
    ),
    clipboard: (
      <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
      </svg>
    ),
  };

  return (
    <a
      href={href}
      className="bg-gradient-to-br from-white/5 to-white/0 border border-white/10 rounded-2xl p-6 hover:border-primary-200/50 hover:bg-white/10 transition-all group"
    >
      <div className="flex items-start gap-4">
        <div className="p-3 rounded-xl bg-primary-200/10 text-primary-200 group-hover:bg-primary-200/20 transition-colors">
          {icons[icon]}
        </div>
        <div className="flex-1">
          <h3 className="text-lg font-bold text-white mb-1 group-hover:text-primary-200 transition-colors">
            {title}
          </h3>
          <p className="text-sm text-gray-400 mb-3">{description}</p>
          <p className="text-xs text-gray-500">{stats}</p>
        </div>
      </div>
    </a>
  );
}
