"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";

export default function CandidatesFilter() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const statusOptions = ['new', 'in-progress', 'completed', 'rejected', 'needs-review'];
  const flagOptions = ['incomplete', 'ai-issue', 'needs-review', 'low-audio', 'dropped-off', 'technical-issue'];

  const currentStatus = searchParams.getAll('status');
  const currentFlags = searchParams.getAll('flags');
  const currentSafeZone = searchParams.get('safeZone');

  const toggleFilter = (type: 'status' | 'flags' | 'safeZone', value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    
    if (type === 'safeZone') {
      if (currentSafeZone === value) {
        params.delete('safeZone');
      } else {
        params.set('safeZone', value);
      }
    } else {
      const current = params.getAll(type);
      
      if (current.includes(value)) {
        params.delete(type);
        current.filter(v => v !== value).forEach(v => params.append(type, v));
      } else {
        params.append(type, value);
      }
    }
    
    params.set('page', '1');
    router.push(`/candidates?${params.toString()}`);
  };

  const clearFilters = () => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete('status');
    params.delete('flags');
    params.delete('safeZone');
    params.set('page', '1');
    router.push(`/candidates?${params.toString()}`);
  };

  const hasFilters = currentStatus.length > 0 || currentFlags.length > 0 || currentSafeZone;

  return (
    <div className="space-y-4">
      {/* Status Filter */}
      <div>
        <label className="text-sm font-medium text-gray-300 mb-2 block">Status</label>
        <div className="flex flex-wrap gap-2">
          {statusOptions.map((status) => (
            <Button
              key={status}
              size="sm"
              variant="outline"
              onClick={() => toggleFilter('status', status)}
              className={
                currentStatus.includes(status)
                  ? 'bg-purple-600 border-purple-600 text-white'
                  : 'bg-white/5 border-white/10 text-white hover:bg-white/10'
              }
            >
              {status}
            </Button>
          ))}
        </div>
      </div>

      {/* Flags Filter */}
      <div>
        <label className="text-sm font-medium text-gray-300 mb-2 block">Flags</label>
        <div className="flex flex-wrap gap-2">
          {flagOptions.map((flag) => (
            <Button
              key={flag}
              size="sm"
              variant="outline"
              onClick={() => toggleFilter('flags', flag)}
              className={
                currentFlags.includes(flag)
                  ? 'bg-red-600 border-red-600 text-white'
                  : 'bg-white/5 border-white/10 text-white hover:bg-white/10'
              }
            >
              {flag}
            </Button>
          ))}
        </div>
      </div>

      {/* Safe Zone Filter */}
      <div>
        <label className="text-sm font-medium text-gray-300 mb-2 block">Safe Zone</label>
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => toggleFilter('safeZone', 'true')}
            className={
              currentSafeZone === 'true'
                ? 'bg-green-600 border-green-600 text-white'
                : 'bg-white/5 border-white/10 text-white hover:bg-white/10'
            }
          >
            Shortlisted Only
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => toggleFilter('safeZone', 'false')}
            className={
              currentSafeZone === 'false'
                ? 'bg-gray-600 border-gray-600 text-white'
                : 'bg-white/5 border-white/10 text-white hover:bg-white/10'
            }
          >
            Not Shortlisted
          </Button>
        </div>
      </div>

      {/* Clear Filters */}
      {hasFilters && (
        <div className="pt-4 border-t border-white/10">
          <Button
            size="sm"
            variant="outline"
            onClick={clearFilters}
            className="bg-white/5 border-white/10 text-white hover:bg-white/10"
          >
            <X className="w-4 h-4 mr-2" />
            Clear All Filters
          </Button>
        </div>
      )}
    </div>
  );
}
