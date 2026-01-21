"use client";

import { useState } from "react";
import { OnboardingState } from "@/types/onboarding.d";
import { Briefcase, Users, Building2, TrendingUp } from "lucide-react";

interface RoleSelectionStepProps {
  userId: string;
  companyId: string;
  data: Partial<OnboardingState>;
  onDataChange: (data: Partial<OnboardingState>) => void;
  onNext: () => void;
}

const roles = [
  {
    id: "recruiter",
    title: "Recruiter",
    description: "I source and screen candidates",
    icon: Users,
  },
  {
    id: "hiring-manager",
    title: "Hiring Manager",
    description: "I make hiring decisions for my team",
    icon: Briefcase,
  },
  {
    id: "hr-director",
    title: "HR Director",
    description: "I oversee recruitment strategy",
    icon: Building2,
  },
  {
    id: "founder",
    title: "Founder / CEO",
    description: "I'm building my company",
    icon: TrendingUp,
  },
];

const companySizes = [
  { id: "1-10", label: "1-10 employees" },
  { id: "11-50", label: "11-50 employees" },
  { id: "51-200", label: "51-200 employees" },
  { id: "201-1000", label: "201-1000 employees" },
  { id: "1000+", label: "1000+ employees" },
];

export default function RoleSelectionStep({
  userId,
  companyId,
  data,
  onDataChange,
  onNext,
}: RoleSelectionStepProps) {
  const [selectedRole, setSelectedRole] = useState(data.role || "");
  const [selectedSize, setSelectedSize] = useState(data.companySize || "");

  const handleRoleSelect = (roleId: string) => {
    setSelectedRole(roleId);
    onDataChange({ role: roleId });
  };

  const handleSizeSelect = (sizeId: string) => {
    setSelectedSize(sizeId);
    onDataChange({ companySize: sizeId });
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold text-white">
          Tell us about yourself
        </h2>
        <p className="text-white/70">
          This helps us personalize your experience
        </p>
      </div>

      {/* Role Selection */}
      <div className="space-y-4">
        <label className="text-lg font-medium text-white block">
          What's your role?
        </label>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {roles.map((role) => {
            const Icon = role.icon;
            const isSelected = selectedRole === role.id;

            return (
              <button
                key={role.id}
                onClick={() => handleRoleSelect(role.id)}
                className={`text-left p-6 rounded-lg border-2 transition-all ${
                  isSelected
                    ? "border-primary-200 bg-primary-200/10"
                    : "border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/10"
                }`}
              >
                <div className="flex items-start gap-4">
                  <div
                    className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                      isSelected
                        ? "bg-primary-200/20"
                        : "bg-white/10"
                    }`}
                  >
                    <Icon
                      className={`h-6 w-6 ${
                        isSelected ? "text-primary-200" : "text-white/70"
                      }`}
                    />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-white mb-1">
                      {role.title}
                    </h3>
                    <p className="text-sm text-white/60">
                      {role.description}
                    </p>
                  </div>
                  {isSelected && (
                    <div className="w-5 h-5 bg-primary-200 rounded-full flex items-center justify-center">
                      <svg
                        className="w-3 h-3 text-white"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Company Size */}
      <div className="space-y-4">
        <label className="text-lg font-medium text-white block">
          Company size (optional)
        </label>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {companySizes.map((size) => {
            const isSelected = selectedSize === size.id;

            return (
              <button
                key={size.id}
                onClick={() => handleSizeSelect(size.id)}
                className={`p-4 rounded-lg border-2 transition-all text-center ${
                  isSelected
                    ? "border-primary-200 bg-primary-200/10 text-white"
                    : "border-white/10 bg-white/5 hover:border-white/20 text-white/70"
                }`}
              >
                {size.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
