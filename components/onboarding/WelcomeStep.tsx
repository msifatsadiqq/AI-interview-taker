"use client";

import { OnboardingState } from "@/types/onboarding.d";
import { Sparkles, Users, Zap, Shield } from "lucide-react";

interface WelcomeStepProps {
  userId: string;
  companyId: string;
  data: Partial<OnboardingState>;
  onDataChange: (data: Partial<OnboardingState>) => void;
  onNext: () => void;
}

export default function WelcomeStep({ 
  userId, 
  companyId,
  data, 
  onDataChange,
  onNext 
}: WelcomeStepProps) {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center space-y-4">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-primary-200 to-purple-400 rounded-full mb-4">
          <Sparkles className="h-8 w-8 text-white" />
        </div>
        <h1 className="text-4xl font-bold bg-gradient-to-r from-primary-200 to-purple-400 bg-clip-text text-transparent">
          Welcome to InterviewAI
        </h1>
        <p className="text-xl text-white/70 max-w-2xl mx-auto">
          The world's most advanced AI-powered interview platform
        </p>
      </div>

      {/* Features */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-8">
        <div className="bg-white/5 border border-white/10 rounded-lg p-6 space-y-3">
          <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center">
            <Zap className="h-6 w-6 text-blue-400" />
          </div>
          <h3 className="text-lg font-semibold text-white">AI Voice Interviews</h3>
          <p className="text-white/60 text-sm">
            Conduct natural conversations with candidates using advanced voice AI. 
            No more scheduling nightmares.
          </p>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-lg p-6 space-y-3">
          <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center">
            <Users className="h-6 w-6 text-green-400" />
          </div>
          <h3 className="text-lg font-semibold text-white">Smart Screening</h3>
          <p className="text-white/60 text-sm">
            AI evaluates candidates instantly with detailed feedback and scores.
            Screen 100x faster than manual reviews.
          </p>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-lg p-6 space-y-3">
          <div className="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center">
            <Shield className="h-6 w-6 text-purple-400" />
          </div>
          <h3 className="text-lg font-semibold text-white">Proctoring Built-in</h3>
          <p className="text-white/60 text-sm">
            Real-time proctoring with webcam monitoring and violation detection.
            Ensure interview integrity.
          </p>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-lg p-6 space-y-3">
          <div className="w-12 h-12 bg-orange-500/20 rounded-lg flex items-center justify-center">
            <Sparkles className="h-6 w-6 text-orange-400" />
          </div>
          <h3 className="text-lg font-semibold text-white">120+ Questions</h3>
          <p className="text-white/60 text-sm">
            Pre-built question library covering technical, behavioral, and role-specific questions.
          </p>
        </div>
      </div>

      {/* CTA */}
      <div className="bg-gradient-to-r from-primary-200/20 to-purple-400/20 border border-primary-200/30 rounded-lg p-6 mt-8">
        <p className="text-white/90 text-center text-lg">
          Let's get you set up in just <span className="font-bold text-primary-200">2 minutes</span> 🚀
        </p>
      </div>
    </div>
  );
}
