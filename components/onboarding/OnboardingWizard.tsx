"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { OnboardingState } from "@/types/onboarding.d";
import { updateOnboardingStep, completeOnboarding } from "@/lib/actions/onboarding.action";
import WelcomeStep from "@/components/onboarding/WelcomeStep";
import RoleSelectionStep from "@/components/onboarding/RoleSelectionStep";
import QuickCampaignStep from "@/components/onboarding/QuickCampaignStep";
import ProductTourStep from "@/components/onboarding/ProductTourStep";
import { Button } from "@/components/ui/button";
import { ArrowRight, ArrowLeft } from "lucide-react";

interface OnboardingWizardProps {
  userId: string;
  companyId: string;
  initialState?: OnboardingState | null;
}

export default function OnboardingWizard({ 
  userId, 
  companyId,
  initialState 
}: OnboardingWizardProps) {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(initialState?.currentStep || 0);
  const [completedSteps, setCompletedSteps] = useState<string[]>(
    initialState?.completedSteps || []
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [stepData, setStepData] = useState<Partial<OnboardingState>>({
    accountType: initialState?.accountType,
    role: initialState?.role,
    companySize: initialState?.companySize,
  });

  const steps = [
    { id: "welcome", title: "Welcome", component: WelcomeStep },
    { id: "role", title: "Your Role", component: RoleSelectionStep },
    { id: "campaign", title: "First Campaign", component: QuickCampaignStep },
    { id: "tour", title: "Tour", component: ProductTourStep },
  ];

  const CurrentStepComponent = steps[currentStep].component;

  const handleNext = async () => {
    const stepId = steps[currentStep].id;
    
    // Mark step as completed
    if (!completedSteps.includes(stepId)) {
      setIsSubmitting(true);
      const result = await updateOnboardingStep(userId, stepId, stepData);
      setIsSubmitting(false);
      
      if (result.success) {
        setCompletedSteps([...completedSteps, stepId]);
      }
    }

    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      // Complete onboarding
      await handleComplete();
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleComplete = async () => {
    setIsSubmitting(true);
    await completeOnboarding(userId);
    setIsSubmitting(false);
    router.push("/dashboard");
  };

  const handleStepDataChange = (data: Partial<OnboardingState>) => {
    setStepData({ ...stepData, ...data });
  };

  const progress = ((currentStep + 1) / steps.length) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl">
        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <span className="text-white/70 text-sm">
              Step {currentStep + 1} of {steps.length}
            </span>
            <span className="text-white/70 text-sm">{Math.round(progress)}% Complete</span>
          </div>
          <div className="h-2 bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-primary-200 to-purple-400 transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Step Indicators */}
        <div className="flex items-center justify-center mb-8 gap-2">
          {steps.map((step, index) => (
            <div key={step.id} className="flex items-center">
              <div
                className={`flex items-center justify-center w-10 h-10 rounded-full border-2 transition-all ${
                  index < currentStep
                    ? "bg-gradient-to-r from-primary-200 to-purple-400 border-transparent"
                    : index === currentStep
                    ? "border-primary-200 bg-white/5"
                    : "border-white/20 bg-white/5"
                }`}
              >
                <span
                  className={`text-sm font-medium ${
                    index <= currentStep ? "text-white" : "text-white/50"
                  }`}
                >
                  {index + 1}
                </span>
              </div>
              {index < steps.length - 1 && (
                <div
                  className={`w-12 h-0.5 mx-1 ${
                    index < currentStep ? "bg-primary-200" : "bg-white/20"
                  }`}
                />
              )}
            </div>
          ))}
        </div>

        {/* Step Content */}
        <div className="bg-white/5 backdrop-blur-lg border border-white/10 rounded-2xl p-8 mb-6">
          <CurrentStepComponent
            userId={userId}
            companyId={companyId}
            data={stepData}
            onDataChange={handleStepDataChange}
            onNext={handleNext}
          />
        </div>

        {/* Navigation */}
        <div className="flex items-center justify-between">
          <Button
            variant="outline"
            onClick={handleBack}
            disabled={currentStep === 0 || isSubmitting}
            className="border-white/10 text-white/70"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>

          <Button
            onClick={handleNext}
            disabled={isSubmitting}
            className="bg-gradient-to-r from-primary-200 to-purple-400"
          >
            {currentStep === steps.length - 1 ? (
              "Complete Setup"
            ) : (
              <>
                Next
                <ArrowRight className="h-4 w-4 ml-2" />
              </>
            )}
          </Button>
        </div>

        {/* Skip Option */}
        <div className="text-center mt-6">
          <button
            onClick={handleComplete}
            disabled={isSubmitting}
            className="text-white/50 hover:text-white/70 text-sm underline"
          >
            Skip onboarding
          </button>
        </div>
      </div>
    </div>
  );
}
