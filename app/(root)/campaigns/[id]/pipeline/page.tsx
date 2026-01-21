/**
 * Pipeline Page
 * 
 * Displays the hiring pipeline kanban board for a campaign
 */

import { Suspense } from 'react';
import PipelineBoard from '@/components/PipelineBoard';

export default async function PipelinePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  
  return (
    <div className="container mx-auto px-4 py-8">
      <Suspense fallback={<LoadingSkeleton />}>
        <PipelineBoard campaignId={id} />
      </Suspense>
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="space-y-6">
      <div className="h-8 w-64 bg-gray-800 rounded animate-pulse" />
      <div className="h-32 w-full bg-gray-800 rounded animate-pulse" />
      <div className="flex gap-4">
        {[1, 2, 3, 4].map(i => (
          <div key={i} className="flex-1 h-96 bg-gray-800 rounded animate-pulse" />
        ))}
      </div>
    </div>
  );
}
