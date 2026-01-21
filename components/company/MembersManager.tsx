"use client";

import { useState, useEffect } from 'react';
import { Company, CompanyMember, CompanyRole } from '@/types/multi-tenant';
import { 
  listCompanyMembers, 
  inviteCompanyMember, 
  removeCompanyMember 
} from '@/lib/actions/company.action';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';

interface MembersManagerProps {
  company: Company;
  userId: string;
}

interface EnrichedMember extends CompanyMember {
  email?: string;
}

export function MembersManager({ company, userId }: MembersManagerProps) {
  const [members, setMembers] = useState<EnrichedMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<CompanyRole>('hr');
  const [inviting, setInviting] = useState(false);

  useEffect(() => {
    loadMembers();
  }, [company.id]);

  const loadMembers = async () => {
    setLoading(true);
    const result = await listCompanyMembers({ companyId: company.id, userId });
    if (result.success && result.members) {
      // TODO: Enrich with user email from users collection
      setMembers(result.members.map(m => ({ ...m, email: m.userId + '@user.com' })));
    }
    setLoading(false);
  };

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail) return;

    setInviting(true);
    try {
      const result = await inviteCompanyMember({
        companyId: company.id,
        userId,
        email: inviteEmail,
        roles: [inviteRole],
      });

      if (result.success) {
        toast.success(`Invitation sent to ${inviteEmail}`);
        setInviteEmail('');
        setInviteRole('hr');
      } else {
        toast.error(result.error || 'Failed to send invitation');
      }
    } catch (error) {
      toast.error('An error occurred');
    } finally {
      setInviting(false);
    }
  };

  const handleRemove = async (memberId: string) => {
    if (!confirm('Are you sure you want to remove this member?')) return;

    const result = await removeCompanyMember(company.id, memberId, userId);
    if (result.success) {
      toast.success('Member removed');
      loadMembers();
    } else {
      toast.error(result.error || 'Failed to remove member');
    }
  };

  const getRoleBadgeColor = (roles: CompanyRole[]) => {
    // Show color for highest role
    if (roles.includes('owner')) return 'bg-yellow-500/20 text-yellow-300';
    if (roles.includes('admin')) return 'bg-red-500/20 text-red-300';
    if (roles.includes('hr')) return 'bg-blue-500/20 text-blue-300';
    if (roles.includes('interviewer')) return 'bg-green-500/20 text-green-300';
    if (roles.includes('analyst')) return 'bg-purple-500/20 text-purple-300';
    if (roles.includes('billing')) return 'bg-orange-500/20 text-orange-300';
    return 'bg-white/20 text-white';
  };

  const getDisplayRole = (roles: CompanyRole[]) => {
    if (roles.includes('owner')) return 'owner';
    if (roles.includes('admin')) return 'admin';
    return roles.join(', ');
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Team Members</h2>
        <p className="text-white/70 text-base">Manage who has access to your company workspace</p>
      </div>

      {/* Invite Form */}
      <div className="p-6 bg-white/5 rounded-lg border border-white/10">
        <h3 className="text-lg font-semibold mb-4">Invite New Member</h3>
        <form onSubmit={handleInvite} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Email Address</label>
              <Input
                type="email"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                placeholder="colleague@company.com"
                className="bg-white/5 border-white/10"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Role</label>
              <select
                value={inviteRole}
                onChange={(e) => setInviteRole(e.target.value as CompanyRole)}
                className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-sm"
              >
                <option value="hr">HR Manager</option>
                <option value="interviewer">Interviewer</option>
                <option value="analyst">Analyst</option>
                <option value="admin">Admin</option>
                <option value="billing">Billing Manager</option>
              </select>
            </div>
          </div>
          <Button type="submit" disabled={inviting} className="bg-gradient-to-r from-primary-200 to-purple-400">
            {inviting ? 'Sending...' : 'Send Invitation'}
          </Button>
        </form>
      </div>

      {/* Members List */}
      <div className="space-y-3">
        <h3 className="text-lg font-semibold">Current Members ({members.length})</h3>
        
        {loading ? (
          <div className="text-center py-8 text-white/50">Loading members...</div>
        ) : members.length === 0 ? (
          <div className="text-center py-8 text-white/50">No members yet</div>
        ) : (
          <div className="space-y-2">
            {members.map((member) => (
              <div
                key={member.id}
                className="flex items-center justify-between p-4 bg-white/5 rounded-lg border border-white/10"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-200 to-purple-400 flex items-center justify-center text-sm font-bold">
                    {(member.email || 'U').charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div className="font-medium">{member.email || member.userId}</div>
                    <div className="text-xs text-white/50">
                      Joined {new Date(member.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${getRoleBadgeColor(member.roles)}`}>
                    {getDisplayRole(member.roles)}
                  </span>
                  {!member.roles.includes('owner') && (
                    <Button
                      onClick={() => handleRemove(member.id)}
                      variant="outline"
                      className="text-red-400 border-red-400/30 hover:bg-red-400/10"
                      size="sm"
                    >
                      Remove
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
