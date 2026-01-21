"use server";

import { db } from "@/firebase/admin";

// Subscription Plans Definition - internal to this module
const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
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
    interviewLimit: -1, // -1 means unlimited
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
    aiCredits: -1, // -1 means unlimited
    supportLevel: "priority",
    customBranding: true,
  },
];

/**
 * Get all subscription plans
 */
export async function getSubscriptionPlans(): Promise<SubscriptionPlan[]> {
  return SUBSCRIPTION_PLANS;
}

/**
 * Get user's subscription
 */
export async function getUserSubscription(
  userId: string
): Promise<UserSubscription | null> {
  try {
    const subscriptionDoc = await db
      .collection("subscriptions")
      .doc(userId)
      .get();

    if (!subscriptionDoc.exists) {
      return null;
    }

    return { id: subscriptionDoc.id, ...subscriptionDoc.data() } as UserSubscription;
  } catch (error) {
    console.error("Error fetching subscription:", error);
    return null;
  }
}

/**
 * Create default free subscription for new users
 */
export async function createDefaultSubscription(
  userId: string
): Promise<UserSubscription> {
  const freePlan = SUBSCRIPTION_PLANS.find((plan) => plan.id === "free")!;
  
  const subscription: Omit<UserSubscription, "id"> = {
    userId,
    tier: "free",
    status: "active",
    startDate: new Date().toISOString(),
    interviewsUsed: 0,
    interviewLimit: freePlan.interviewLimit,
    aiCreditsUsed: 0,
    aiCreditsLimit: freePlan.aiCredits,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  await db.collection("subscriptions").doc(userId).set(subscription);

  return { id: userId, ...subscription };
}

/**
 * Update subscription tier (for future payment integration)
 */
export async function updateSubscriptionTier(
  userId: string,
  newTier: SubscriptionTier
): Promise<{ success: boolean; error?: string }> {
  try {
    const plan = SUBSCRIPTION_PLANS.find((p) => p.id === newTier);
    
    if (!plan) {
      return { success: false, error: "Invalid subscription tier" };
    }

    const updateData = {
      tier: newTier,
      interviewLimit: plan.interviewLimit,
      aiCreditsLimit: plan.aiCredits,
      updatedAt: new Date().toISOString(),
    };

    await db.collection("subscriptions").doc(userId).update(updateData);

    return { success: true };
  } catch (error) {
    console.error("Error updating subscription:", error);
    return { success: false, error: "Failed to update subscription" };
  }
}

/**
 * Check if user can create a new interview based on their subscription
 */
export async function canCreateInterview(
  userId: string
): Promise<{ allowed: boolean; reason?: string }> {
  try {
    let subscription = await getUserSubscription(userId);

    // Create default subscription if none exists
    if (!subscription) {
      subscription = await createDefaultSubscription(userId);
    }

    // Check if subscription is active
    if (subscription.status !== "active") {
      return {
        allowed: false,
        reason: "Your subscription is not active. Please renew to continue.",
      };
    }

    // Unlimited interviews
    if (subscription.interviewLimit === -1) {
      return { allowed: true };
    }

    // Check interview limit
    if (subscription.interviewsUsed >= subscription.interviewLimit) {
      return {
        allowed: false,
        reason: `You've reached your monthly limit of ${subscription.interviewLimit} interviews. Upgrade to Pro for unlimited interviews.`,
      };
    }

    return { allowed: true };
  } catch (error) {
    console.error("Error checking interview limit:", error);
    return { allowed: false, reason: "Error checking subscription status" };
  }
}

/**
 * Increment interview usage count
 */
export async function incrementInterviewUsage(
  userId: string
): Promise<{ success: boolean }> {
  try {
    const subscriptionRef = db.collection("subscriptions").doc(userId);
    const subscription = await subscriptionRef.get();

    if (!subscription.exists) {
      await createDefaultSubscription(userId);
    }

    await subscriptionRef.update({
      interviewsUsed: (subscription.data()?.interviewsUsed || 0) + 1,
      updatedAt: new Date().toISOString(),
    });

    return { success: true };
  } catch (error) {
    console.error("Error incrementing interview usage:", error);
    return { success: false };
  }
}

/**
 * Get subscription usage statistics
 */
export async function getSubscriptionUsage(
  userId: string
): Promise<SubscriptionUsage | null> {
  try {
    const subscription = await getUserSubscription(userId);

    if (!subscription) {
      return null;
    }

    const interviewPercentage =
      subscription.interviewLimit === -1
        ? 0
        : (subscription.interviewsUsed / subscription.interviewLimit) * 100;

    return {
      interviewsUsed: subscription.interviewsUsed,
      interviewLimit: subscription.interviewLimit,
      aiCreditsUsed: subscription.aiCreditsUsed,
      aiCreditsLimit: subscription.aiCreditsLimit,
      percentageUsed: Math.round(interviewPercentage),
    };
  } catch (error) {
    console.error("Error fetching subscription usage:", error);
    return null;
  }
}

/**
 * Reset monthly usage (to be called by a cron job)
 */
export async function resetMonthlyUsage(
  userId: string
): Promise<{ success: boolean }> {
  try {
    await db.collection("subscriptions").doc(userId).update({
      interviewsUsed: 0,
      aiCreditsUsed: 0,
      updatedAt: new Date().toISOString(),
    });

    return { success: true };
  } catch (error) {
    console.error("Error resetting monthly usage:", error);
    return { success: false };
  }
}
