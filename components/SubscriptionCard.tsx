"use client";

import { Check, Zap, Crown } from "lucide-react";

interface SubscriptionCardProps {
  currentTier: SubscriptionTier;
  usage: SubscriptionUsage | null;
}

export function SubscriptionCard({
  currentTier,
  usage,
}: SubscriptionCardProps) {
  const handleUpgrade = (tier: SubscriptionTier) => {
    console.log("Upgrade to:", tier);
    // Payment integration will be implemented later
    // For now, just log the action
  };

  const plans: SubscriptionPlan[] = [
    {
      id: "free",
      name: "Free",
      price: 0,
      interval: "month",
      features: [
        "5 interviews per month",
        "Basic AI feedback",
        "Standard question sets",
        "Community support",
      ],
      interviewLimit: 5,
      aiCredits: 100,
      supportLevel: "community",
      customBranding: false,
    },
    {
      id: "pro",
      name: "Pro",
      price: 19,
      interval: "month",
      features: [
        "Unlimited interviews",
        "Advanced AI feedback",
        "Custom question sets",
        "Priority email support",
        "Detailed analytics",
        "Export interview transcripts",
      ],
      interviewLimit: -1,
      aiCredits: 1000,
      supportLevel: "email",
      customBranding: false,
    },
    {
      id: "enterprise",
      name: "Enterprise",
      price: 99,
      interval: "month",
      features: [
        "Everything in Pro",
        "Unlimited AI credits",
        "Custom branding",
        "Priority support",
        "Team collaboration",
        "Advanced analytics & insights",
        "API access",
      ],
      interviewLimit: -1,
      aiCredits: -1,
      supportLevel: "priority",
      customBranding: true,
    },
  ];

  const getPlanIcon = (planId: SubscriptionTier) => {
    switch (planId) {
      case "free":
        return <Zap className="w-6 h-6" />;
      case "pro":
        return <Zap className="w-6 h-6 text-blue-500" />;
      case "enterprise":
        return <Crown className="w-6 h-6 text-yellow-500" />;
    }
  };

  const getButtonText = (planId: SubscriptionTier) => {
    if (planId === currentTier) return "Current Plan";
    if (planId === "free") return "Downgrade";
    return "Upgrade";
  };

  const isCurrentPlan = (planId: SubscriptionTier) => planId === currentTier;

  return (
    <div className="space-y-6">
      {/* Usage Overview */}
      {usage && currentTier !== "enterprise" && (
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl p-6 text-white">
          <h3 className="text-lg font-semibold mb-4">Your Usage This Month</h3>
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm opacity-90">Interviews</span>
                <span className="text-sm font-semibold">
                  {usage.interviewsUsed} /{" "}
                  {usage.interviewLimit === -1
                    ? "Unlimited"
                    : usage.interviewLimit}
                </span>
              </div>
              {usage.interviewLimit !== -1 && (
                <div className="w-full bg-white/20 rounded-full h-2">
                  <div
                    className="bg-white rounded-full h-2 transition-all duration-300"
                    style={{ width: `${Math.min(usage.percentageUsed, 100)}%` }}
                  />
                </div>
              )}
            </div>
            {usage.percentageUsed >= 80 && usage.interviewLimit !== -1 && (
              <p className="text-sm bg-white/10 rounded-lg p-3">
                ⚠️ You&apos;ve used {usage.percentageUsed}% of your monthly
                limit. Consider upgrading to Pro for unlimited interviews!
              </p>
            )}
          </div>
        </div>
      )}

      {/* Plans Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {plans.map((plan) => (
          <div
            key={plan.id}
            className={`relative rounded-xl p-6 border-2 transition-all ${
              isCurrentPlan(plan.id)
                ? "border-blue-600 bg-blue-50 dark:bg-blue-900/20 shadow-lg"
                : "border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-blue-400 dark:hover:border-blue-500"
            }`}
          >
            {isCurrentPlan(plan.id) && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-blue-600 text-white px-4 py-1 rounded-full text-xs font-semibold">
                Current Plan
              </div>
            )}

            <div className="flex items-center gap-3 mb-4">
              {getPlanIcon(plan.id)}
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                {plan.name}
              </h3>
            </div>

            <div className="mb-6">
              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-bold text-gray-900 dark:text-white">
                  ${plan.price}
                </span>
                <span className="text-gray-600 dark:text-gray-400">
                  /{plan.interval}
                </span>
              </div>
            </div>

            <ul className="space-y-3 mb-6">
              {plan.features.map((feature, index) => (
                <li key={index} className="flex items-start gap-2">
                  <Check className="w-5 h-5 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
                  <span className="text-sm text-gray-700 dark:text-gray-300">
                    {feature}
                  </span>
                </li>
              ))}
            </ul>

            <button
              onClick={() => !isCurrentPlan(plan.id) && handleUpgrade(plan.id)}
              disabled={isCurrentPlan(plan.id)}
              className={`w-full py-3 rounded-lg font-semibold transition-all ${
                isCurrentPlan(plan.id)
                  ? "bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400 cursor-not-allowed"
                  : plan.id === "pro"
                  ? "bg-blue-600 text-white hover:bg-blue-700"
                  : plan.id === "enterprise"
                  ? "bg-gradient-to-r from-yellow-500 to-orange-500 text-white hover:from-yellow-600 hover:to-orange-600"
                  : "bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600"
              }`}
            >
              {getButtonText(plan.id)}
            </button>
          </div>
        ))}
      </div>

      {/* Coming Soon Notice */}
      <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
        <p className="text-sm text-yellow-800 dark:text-yellow-200">
          💡 <strong>Coming Soon:</strong> Payment integration with Stripe will
          be available in the next update. For now, enjoy exploring the
          subscription tiers!
        </p>
      </div>
    </div>
  );
}
