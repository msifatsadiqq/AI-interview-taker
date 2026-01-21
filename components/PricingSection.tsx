"use client";

import { Check, Zap, Crown, Sparkles } from "lucide-react";
import { motion } from "framer-motion";
import Link from "next/link";

interface PricingSectionProps {
  currentTier?: SubscriptionTier;
}

export function PricingSection({ currentTier = "free" }: PricingSectionProps) {
  const plans = [
    {
      id: "free" as const,
      name: "Free",
      price: 0,
      icon: Zap,
      gradient: "from-gray-600 to-gray-800",
      features: [
        "5 interviews per month",
        "Basic AI feedback",
        "Standard question sets",
        "Community support",
      ],
      popular: false,
    },
    {
      id: "pro" as const,
      name: "Pro",
      price: 19,
      icon: Sparkles,
      gradient: "from-blue-600 to-purple-600",
      features: [
        "Unlimited interviews",
        "Advanced AI feedback",
        "Custom question sets",
        "Priority email support",
        "Detailed analytics",
        "Export transcripts",
      ],
      popular: true,
    },
    {
      id: "enterprise" as const,
      name: "Enterprise",
      price: 99,
      icon: Crown,
      gradient: "from-yellow-500 to-orange-500",
      features: [
        "Everything in Pro",
        "Unlimited AI credits",
        "Custom branding",
        "Priority support",
        "Team collaboration",
        "API access",
      ],
      popular: false,
    },
  ];

  const isCurrentPlan = (planId: string) => planId === currentTier;

  return (
    <section id="pricing" className="relative py-20 overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-900/20 via-slate-900/20 to-transparent" />
      
      <div className="relative max-w-7xl mx-auto px-4">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-white via-blue-100 to-purple-100 bg-clip-text text-transparent">
            Choose Your Plan
          </h2>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto">
            Select the perfect plan to accelerate your interview preparation journey
          </p>
        </motion.div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {plans.map((plan, index) => {
            const Icon = plan.icon;
            return (
              <motion.div
                key={plan.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="relative group"
              >
                {/* Popular Badge */}
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 z-10">
                    <span className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 py-1 rounded-full text-sm font-semibold shadow-lg">
                      Most Popular
                    </span>
                  </div>
                )}

                {/* Card */}
                <div
                  className={`relative h-full bg-slate-900/50 backdrop-blur-sm rounded-2xl p-8 border transition-all duration-300 ${
                    plan.popular
                      ? "border-blue-500/50 shadow-xl shadow-blue-500/20 scale-105"
                      : "border-white/10 hover:border-white/20"
                  } ${
                    isCurrentPlan(plan.id)
                      ? "ring-2 ring-green-500/50"
                      : ""
                  }`}
                >
                  {/* Current Plan Indicator */}
                  {isCurrentPlan(plan.id) && (
                    <div className="absolute top-4 right-4">
                      <span className="bg-green-600 text-white px-3 py-1 rounded-full text-xs font-semibold">
                        Current Plan
                      </span>
                    </div>
                  )}

                  {/* Icon */}
                  <div
                    className={`inline-flex p-3 rounded-xl bg-gradient-to-br ${plan.gradient} mb-6`}
                  >
                    <Icon className="w-6 h-6 text-white" />
                  </div>

                  {/* Plan Name */}
                  <h3 className="text-2xl font-bold text-white mb-2">
                    {plan.name}
                  </h3>

                  {/* Price */}
                  <div className="mb-6">
                    <span className="text-5xl font-bold text-white">
                      ${plan.price}
                    </span>
                    <span className="text-gray-400 ml-2">/month</span>
                  </div>

                  {/* Features */}
                  <ul className="space-y-4 mb-8">
                    {plan.features.map((feature, i) => (
                      <li key={i} className="flex items-start gap-3">
                        <Check className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                        <span className="text-gray-300 text-sm">{feature}</span>
                      </li>
                    ))}
                  </ul>

                  {/* CTA Button */}
                  <Link
                    href={isCurrentPlan(plan.id) ? "#" : "/#pricing"}
                    className={`block w-full py-3 px-6 rounded-lg font-semibold text-center transition-all duration-300 ${
                      isCurrentPlan(plan.id)
                        ? "bg-gray-700 text-gray-400 cursor-not-allowed"
                        : plan.popular
                        ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 shadow-lg hover:shadow-xl"
                        : "bg-white/10 text-white hover:bg-white/20 border border-white/20"
                    }`}
                    onClick={(e) => isCurrentPlan(plan.id) && e.preventDefault()}
                  >
                    {isCurrentPlan(plan.id) ? "Current Plan" : "Get Started"}
                  </Link>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Payment Notice */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="mt-12 text-center"
        >
          <div className="inline-block bg-yellow-500/10 border border-yellow-500/30 rounded-lg px-6 py-3">
            <p className="text-sm text-yellow-200">
              💡 <strong>Coming Soon:</strong> Payment integration with Stripe
              will be available in the next update!
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
