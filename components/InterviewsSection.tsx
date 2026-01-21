"use client";
import InterviewCard from "@/components/InterviewCard";
import { motion } from "framer-motion";

interface InterviewsSectionProps {
  userInterviews: Interview[];
  latestInterviews: Interview[];
  hasPastInterviews: boolean;
  hasUpcomingInterviews: boolean;
}

export const InterviewsSection = ({
  userInterviews,
  latestInterviews,
  hasPastInterviews,
  hasUpcomingInterviews,
}: InterviewsSectionProps) => {
  return (
    <>
      {/* Completed Interviews Section */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.8 }}
        className="flex flex-col gap-6 mt-12"
      >
        <h2 className="text-3xl font-bold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
          Your Completed Interviews
        </h2>
        <div className="flex flex-wrap gap-4 max-lg:flex-col w-full items-stretch">
          {hasPastInterviews ? (
            userInterviews?.map((interview, index) => (
              <motion.div
                key={interview.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.9 + index * 0.1 }}
              >
                <InterviewCard {...interview} />
              </motion.div>
            ))
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.9 }}
              className="bg-slate-900/50 backdrop-blur-sm rounded-2xl p-8 border border-white/10"
            >
              <p className="text-gray-400">You have not completed any interviews yet</p>
            </motion.div>
          )}
        </div>
      </motion.section>

      {/* Pending Interviews Section */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 1 }}
        className="flex flex-col gap-6 mt-12"
      >
        <h2 className="text-3xl font-bold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
          Pending Interviews
        </h2>
        <div className="flex flex-wrap gap-4 max-lg:flex-col w-full items-stretch">
          {hasUpcomingInterviews ? (
            latestInterviews?.map((interview, index) => (
              <motion.div
                key={interview.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 1.1 + index * 0.1 }}
              >
                <InterviewCard {...interview} />
              </motion.div>
            ))
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 1.1 }}
              className="bg-slate-900/50 backdrop-blur-sm rounded-2xl p-8 border border-white/10"
            >
              <p className="text-gray-400">No pending interviews. Generate a new interview above!</p>
            </motion.div>
          )}
        </div>
      </motion.section>
    </>
  );
};
