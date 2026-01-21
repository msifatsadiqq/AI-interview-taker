"use client";

import { useState } from "react";
import { OnboardingState } from "@/types/onboarding.d";
import { Rocket, Plus, ArrowRight } from "lucide-react";
import { getQuestionSetForRole } from "@/constants/questions";
import { createCampaign } from "@/lib/actions/campaign.action";

interface QuickCampaignStepProps {
  userId: string;
  companyId: string;
  data: Partial<OnboardingState>;
  onDataChange: (data: Partial<OnboardingState>) => void;
  onNext: () => void;
}

const jobRoles = [
  { id: "software-engineer", label: "Software Engineer" },
  { id: "frontend-developer", label: "Frontend Developer" },
  { id: "backend-developer", label: "Backend Developer" },
  { id: "fullstack-developer", label: "Full Stack Developer" },
  { id: "product-manager", label: "Product Manager" },
  { id: "data-scientist", label: "Data Scientist" },
  { id: "designer", label: "Designer (UI/UX)" },
  { id: "marketing-manager", label: "Marketing Manager" },
  { id: "sales-representative", label: "Sales Representative" },
  { id: "customer-support", label: "Customer Support" },
  { id: "hr-specialist", label: "HR Specialist" },
  { id: "business-analyst", label: "Business Analyst" },
];

const experienceLevels = [
  { id: "junior", label: "Junior (0-2 years)" },
  { id: "mid", label: "Mid-level (2-5 years)" },
  { id: "senior", label: "Senior (5+ years)" },
];

export default function QuickCampaignStep({
  userId,
  companyId,
  data,
  onDataChange,
  onNext,
}: QuickCampaignStepProps) {
  const [selectedRole, setSelectedRole] = useState<string>("");
  const [selectedLevel, setSelectedLevel] = useState<string>("mid");
  const [campaignName, setCampaignName] = useState<string>("");
  const [isCreating, setIsCreating] = useState(false);
  const [skipCampaign, setSkipCampaign] = useState(false);

  const handleCreateCampaign = async () => {
    if (!selectedRole || !campaignName) return;

    setIsCreating(true);
    try {
      // Get recommended questions for this role
      const questions = getQuestionSetForRole(
        selectedRole as any,
        selectedLevel as "junior" | "mid" | "senior"
      );

      // Create the campaign
      const result = await createCampaign(
        {
          name: campaignName,
          role: selectedRole,
          experienceLevel: selectedLevel,
          questions: questions.map((q) => q.text).join("\n"),
          duration: 20,
          maxAttempts: 1,
          isActive: true,
          expiryDate: new Date(
            Date.now() + 30 * 24 * 60 * 60 * 1000
          ).toISOString(),
        },
        companyId,
        userId
      );

      if (result.success && result.data) {
        onDataChange({ firstCampaignId: result.data.id });
        onNext();
      }
    } catch (error) {
      console.error("Failed to create campaign:", error);
    } finally {
      setIsCreating(false);
    }
  };

  const handleSkip = () => {
    setSkipCampaign(true);
    onNext();
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="w-16 h-16 bg-primary-200/20 rounded-full flex items-center justify-center mx-auto mb-4">
          <Rocket className="h-8 w-8 text-primary-200" />
        </div>
        <h2 className="text-3xl font-bold text-white">
          Create your first campaign
        </h2>
        <p className="text-white/70">
          We'll set up a campaign with recommended questions for you
        </p>
      </div>

      {/* Campaign Form */}
      <div className="space-y-6">
        {/* Campaign Name */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-white block">
            Campaign Name
          </label>
          <input
            type="text"
            value={campaignName}
            onChange={(e) => setCampaignName(e.target.value)}
            placeholder="e.g., Senior Software Engineer - Q1 2024"
            className="w-full px-4 py-3 rounded-lg border border-white/10 bg-white/5 text-white placeholder:text-white/40 focus:outline-none focus:border-primary-200 focus:bg-white/10 transition-colors"
          />
        </div>

        {/* Job Role Selection */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-white block">
            Job Role
          </label>
          <select
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value)}
            className="w-full px-4 py-3 rounded-lg border border-white/10 bg-white/5 text-white focus:outline-none focus:border-primary-200 focus:bg-white/10 transition-colors"
          >
            <option value="" className="bg-gray-900">
              Select a role...
            </option>
            {jobRoles.map((role) => (
              <option key={role.id} value={role.id} className="bg-gray-900">
                {role.label}
              </option>
            ))}
          </select>
        </div>

        {/* Experience Level */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-white block">
            Experience Level
          </label>
          <div className="grid grid-cols-3 gap-3">
            {experienceLevels.map((level) => {
              const isSelected = selectedLevel === level.id;

              return (
                <button
                  key={level.id}
                  onClick={() => setSelectedLevel(level.id)}
                  className={`p-3 rounded-lg border-2 transition-all text-center ${
                    isSelected
                      ? "border-primary-200 bg-primary-200/10 text-white"
                      : "border-white/10 bg-white/5 hover:border-white/20 text-white/70"
                  }`}
                >
                  <div className="text-sm font-medium">{level.label}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Info Box */}
        {selectedRole && (
          <div className="p-4 rounded-lg bg-primary-200/10 border border-primary-200/20">
            <div className="flex items-start gap-3">
              <Plus className="h-5 w-5 text-primary-200 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm text-white/90">
                  We'll add{" "}
                  <span className="font-semibold text-primary-200">
                    8-10 recommended questions
                  </span>{" "}
                  based on the selected role and experience level. You can edit
                  these later.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center gap-3 pt-4">
          <button
            onClick={handleCreateCampaign}
            disabled={!selectedRole || !campaignName || isCreating}
            className="flex-1 px-6 py-3 bg-primary-200 hover:bg-primary-300 disabled:bg-white/10 disabled:text-white/40 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
          >
            {isCreating ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Creating...
              </>
            ) : (
              <>
                Create Campaign
                <ArrowRight className="h-5 w-5" />
              </>
            )}
          </button>

          <button
            onClick={handleSkip}
            disabled={isCreating}
            className="px-6 py-3 border border-white/20 hover:border-white/40 text-white/70 hover:text-white font-medium rounded-lg transition-colors"
          >
            Skip for now
          </button>
        </div>

        {/* Skip note */}
        <p className="text-sm text-white/50 text-center">
          Don't worry, you can create campaigns anytime from your dashboard
        </p>
      </div>
    </div>
  );
}
