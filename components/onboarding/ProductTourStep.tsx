"use client";

import { useState } from "react";
import { OnboardingState } from "@/types/onboarding.d";
import { CheckCircle2, LayoutDashboard, Megaphone, Library, BarChart3 } from "lucide-react";

interface ProductTourStepProps {
  userId: string;
  companyId: string;
  data: Partial<OnboardingState>;
  onDataChange: (data: Partial<OnboardingState>) => void;
  onNext: () => void;
}

const features = [
  {
    id: "dashboard",
    title: "Dashboard",
    description: "Get an overview of all your campaigns, candidates, and analytics at a glance.",
    icon: LayoutDashboard,
    color: "text-blue-400",
    bgColor: "bg-blue-400/10",
  },
  {
    id: "campaigns",
    title: "Campaigns",
    description: "Create targeted interview campaigns for different roles. Send invitations and track progress.",
    icon: Megaphone,
    color: "text-purple-400",
    bgColor: "bg-purple-400/10",
  },
  {
    id: "questions",
    title: "Question Library",
    description: "Access 120+ pre-built questions or create your own. Filter by role, difficulty, and category.",
    icon: Library,
    color: "text-green-400",
    bgColor: "bg-green-400/10",
  },
  {
    id: "analytics",
    title: "Analytics & Reports",
    description: "View AI-powered evaluation scores, skill breakdowns, and proctoring reports for every candidate.",
    icon: BarChart3,
    color: "text-orange-400",
    bgColor: "bg-orange-400/10",
  },
];

export default function ProductTourStep({
  userId,
  companyId,
  data,
  onDataChange,
  onNext,
}: ProductTourStepProps) {
  const [viewedFeatures, setViewedFeatures] = useState<string[]>([]);

  const handleFeatureClick = (featureId: string) => {
    if (!viewedFeatures.includes(featureId)) {
      setViewedFeatures([...viewedFeatures, featureId]);
    }
  };

  const allViewed = viewedFeatures.length === features.length;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="w-16 h-16 bg-green-400/20 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 className="h-8 w-8 text-green-400" />
        </div>
        <h2 className="text-3xl font-bold text-white">You're all set!</h2>
        <p className="text-white/70">
          Here's a quick tour of what you can do
        </p>
      </div>

      {/* Features Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {features.map((feature) => {
          const Icon = feature.icon;
          const isViewed = viewedFeatures.includes(feature.id);

          return (
            <button
              key={feature.id}
              onClick={() => handleFeatureClick(feature.id)}
              className={`text-left p-6 rounded-lg border-2 transition-all ${
                isViewed
                  ? "border-green-400/30 bg-green-400/5"
                  : "border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/10"
              }`}
            >
              <div className="flex items-start gap-4">
                <div className={`w-12 h-12 rounded-lg ${feature.bgColor} flex items-center justify-center flex-shrink-0`}>
                  <Icon className={`h-6 w-6 ${feature.color}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <h3 className="font-semibold text-white">
                      {feature.title}
                    </h3>
                    {isViewed && (
                      <CheckCircle2 className="h-5 w-5 text-green-400 flex-shrink-0" />
                    )}
                  </div>
                  <p className="text-sm text-white/60 leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Progress Indicator */}
      <div className="p-4 rounded-lg bg-white/5 border border-white/10">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-white/70">
            Features explored
          </span>
          <span className="text-sm font-medium text-white">
            {viewedFeatures.length} / {features.length}
          </span>
        </div>
        <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-primary-200 to-green-400 transition-all duration-500"
            style={{ width: `${(viewedFeatures.length / features.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Success Message */}
      {allViewed && (
        <div className="p-6 rounded-lg bg-gradient-to-r from-green-400/10 to-primary-200/10 border border-green-400/20 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="h-6 w-6 text-green-400 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold text-white mb-1">
                Great! You're ready to go 🎉
              </h3>
              <p className="text-sm text-white/70">
                {data.firstCampaignId
                  ? "Your first campaign is ready. Start sending invitations from your dashboard!"
                  : "Head to your dashboard to create your first campaign and start interviewing candidates."}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Tips */}
      <div className="space-y-3">
        <h3 className="text-sm font-medium text-white/70">💡 Pro Tips</h3>
        <ul className="space-y-2 text-sm text-white/60">
          <li className="flex items-start gap-2">
            <span className="text-primary-200 mt-0.5">•</span>
            <span>
              Use the <strong className="text-white/80">Question Library</strong> to save time - we have 120+ ready-to-use questions
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-primary-200 mt-0.5">•</span>
            <span>
              Enable <strong className="text-white/80">Proctoring</strong> in campaign settings to ensure interview integrity
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-primary-200 mt-0.5">•</span>
            <span>
              Check <strong className="text-white/80">Analytics</strong> for AI-powered skill assessments and detailed feedback
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-primary-200 mt-0.5">•</span>
            <span>
              Try <strong className="text-white/80">Practice Mode</strong> to test your equipment before sending invitations
            </span>
          </li>
        </ul>
      </div>
    </div>
  );
}
