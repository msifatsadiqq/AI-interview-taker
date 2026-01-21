import { ReactNode } from "react";

export default function CandidateInterviewLayout({ children }: { children: ReactNode }) {
  // No authentication required, no navbar - clean interview experience
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      {children}
    </div>
  );
}
