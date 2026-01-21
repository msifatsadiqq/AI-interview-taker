import InterviewForm from "@/components/InterviewForm";
import { getCurrentUser } from "@/lib/actions/auth.action";
import { canCreateInterview, getSubscriptionUsage } from "@/lib/actions/subscription.action";
import { redirect } from "next/navigation";
import Link from "next/link";
import { AlertCircle } from "lucide-react";

const page = async () => {
  const user = await getCurrentUser();
  
  if (!user) {
    redirect("/sign-in");
  }

  const canCreate = await canCreateInterview(user.id);
  const usage = await getSubscriptionUsage(user.id);

  if (!canCreate.allowed) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16">
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-8 text-center">
          <AlertCircle className="w-16 h-16 text-red-600 dark:text-red-400 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-red-900 dark:text-red-100 mb-3">
            Interview Limit Reached
          </h1>
          <p className="text-red-700 dark:text-red-300 mb-6">
            {canCreate.reason}
          </p>
          {usage && (
            <div className="bg-white dark:bg-gray-800 rounded-lg p-4 mb-6">
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                Your current usage:
              </p>
              <p className="text-lg font-semibold text-gray-900 dark:text-white">
                {usage.interviewsUsed} / {usage.interviewLimit} interviews used
              </p>
            </div>
          )}
          <div className="flex gap-4 justify-center">
            <Link
              href="/#pricing"
              className="px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
            >
              Upgrade Now
            </Link>
            <Link
              href="/"
              className="px-6 py-3 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg font-semibold hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <h1 className="text-3xl font-bold mb-8 text-center">Generate New Interview</h1>
      <InterviewForm userId={user.id} />
    </>
  );
};

export default page;
