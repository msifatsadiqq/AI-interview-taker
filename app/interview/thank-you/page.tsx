"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { CheckCircle, Clock, Mail, Home } from "lucide-react";

export default function ThankYouPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [candidateName, setCandidateName] = useState<string>("");
  const [companyName, setCompanyName] = useState<string>("");

  useEffect(() => {
    // Get candidate name and company from query params if provided
    const name = searchParams.get("name");
    const company = searchParams.get("company");
    if (name) setCandidateName(name);
    if (company) setCompanyName(company);
  }, [searchParams]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 via-gray-100 to-gray-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="max-w-2xl w-full"
      >
        <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl p-8 md:p-12 border border-gray-200 dark:border-gray-700">
          {/* Success Icon */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            className="flex justify-center mb-6"
          >
            <div className="relative">
              <div className="absolute inset-0 bg-green-500/20 rounded-full blur-2xl"></div>
              <CheckCircle className="relative w-24 h-24 text-green-500" strokeWidth={1.5} />
            </div>
          </motion.div>

          {/* Thank You Message */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-center mb-8"
          >
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-3">
              Thank You{candidateName ? `, ${candidateName}` : ""}!
            </h1>
            <p className="text-xl text-gray-600 dark:text-gray-300 mb-2">
              Your Interview Has Been Successfully Submitted
            </p>
            <p className="text-gray-500 dark:text-gray-400">
              We appreciate you taking the time to complete the interview{companyName ? ` for ${companyName}` : ""}.
            </p>
          </motion.div>

          {/* Info Cards */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="space-y-4 mb-8"
          >
            <InfoCard
              icon={<Clock className="w-6 h-6 text-blue-500" />}
              title="What's Next?"
              description="Our hiring team will review your responses and get back to you within 3-5 business days."
            />
            <InfoCard
              icon={<Mail className="w-6 h-6 text-purple-500" />}
              title="Stay Connected"
              description="Check your email for updates on your application status. Make sure to check your spam folder too."
            />
          </motion.div>

          {/* Additional Info */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-2xl p-6 mb-8 border border-blue-200 dark:border-blue-800"
          >
            <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Important Reminders:</h3>
            <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-300">
              <li className="flex items-start gap-2">
                <span className="text-green-500 mt-0.5">✓</span>
                <span>Your interview responses have been securely recorded and will be reviewed by the hiring team</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-500 mt-0.5">✓</span>
                <span>You will receive an email confirmation shortly</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-500 mt-0.5">✓</span>
                <span>No further action is required from you at this time</span>
              </li>
            </ul>
          </motion.div>

          {/* Action Button */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1 }}
            className="text-center"
          >
            <Button
              onClick={() => router.push("/")}
              className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold px-8 py-6 rounded-full shadow-lg inline-flex items-center gap-2"
            >
              <Home className="w-5 h-5" />
              Return to Homepage
            </Button>
          </motion.div>

          {/* Footer Note */}
          <p className="text-center text-xs text-gray-400 dark:text-gray-500 mt-8">
            If you have any questions, please contact the hiring team directly.
          </p>
        </div>
      </motion.div>
    </div>
  );
}

function InfoCard({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <div className="flex items-start gap-4 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl border border-gray-200 dark:border-gray-600">
      <div className="flex-shrink-0 mt-1">
        {icon}
      </div>
      <div>
        <h3 className="font-semibold text-gray-900 dark:text-white mb-1">{title}</h3>
        <p className="text-sm text-gray-600 dark:text-gray-300">{description}</p>
      </div>
    </div>
  );
}
