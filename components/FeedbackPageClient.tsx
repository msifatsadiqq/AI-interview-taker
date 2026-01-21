"use client";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { CircularProgress } from "@/components/CircularProgress";
import { SkillRadarChart } from "@/components/SkillRadarChart";
import { CategoryBreakdown } from "@/components/CategoryBreakdown";
import { ConfettiEffect } from "@/components/ConfettiEffect";
import { motion } from "framer-motion";
import { BackgroundGradient } from "@/components/ui/background-gradient";

interface FeedbackPageClientProps {
  interview: Interview;
  feedback: Feedback;
}

export const FeedbackPageClient = ({
  interview,
  feedback,
}: FeedbackPageClientProps) => {
  const getScoreMessage = (score: number) => {
    if (score >= 90) return { text: "Outstanding! 🎉", emoji: "🌟" };
    if (score >= 80) return { text: "Excellent Work! 🎊", emoji: "🔥" };
    if (score >= 70) return { text: "Great Job! 👏", emoji: "💪" };
    if (score >= 60) return { text: "Good Effort! 👍", emoji: "📈" };
    return { text: "Keep Practicing! 💪", emoji: "🎯" };
  };

  const scoreMessage = getScoreMessage(feedback.totalScore);

  return (
    <>
      <ConfettiEffect score={feedback.totalScore} />
      
      <div className="flex flex-col gap-8 max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="flex flex-col gap-4"
        >
          <Link 
            href="/" 
            className="text-purple-400 hover:text-purple-300 transition-colors flex items-center gap-2 w-fit"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to Dashboard
          </Link>
          
          <div>
            <h1 className="text-4xl font-bold capitalize bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent mb-2">
              {interview.role} Interview Feedback
            </h1>
            <p className="text-gray-400 text-lg">
              {scoreMessage.text} Review your performance and areas for improvement.
            </p>
          </div>
        </motion.div>

        {/* Overall Score Section */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <BackgroundGradient className="rounded-3xl p-1">
            <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 rounded-3xl p-12">
              <div className="flex flex-col items-center">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.4, type: "spring" }}
                  className="text-6xl mb-6"
                >
                  {scoreMessage.emoji}
                </motion.div>
                <CircularProgress 
                  score={feedback.totalScore}
                  size={240}
                  strokeWidth={16}
                  label="Overall Score"
                />
              </div>
            </div>
          </BackgroundGradient>
        </motion.div>

        {/* Skills Radar & Breakdown Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Radar Chart */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
          >
            <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 rounded-3xl p-8 border border-white/10 h-full">
              <h2 className="text-2xl font-bold mb-6 bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
                Skills Overview
              </h2>
              <SkillRadarChart categoryScores={feedback.categoryScores} />
            </div>
          </motion.div>

          {/* Category Breakdown */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
          >
            <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 rounded-3xl p-8 border border-white/10 h-full">
              <h2 className="text-2xl font-bold mb-6 bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
                Performance Breakdown
              </h2>
              <CategoryBreakdown categoryScores={feedback.categoryScores} />
            </div>
          </motion.div>
        </div>

        {/* Strengths & Improvements Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Strengths */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.6 }}
          >
            <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 rounded-3xl p-8 border border-white/10 h-full">
              <div className="flex items-center gap-3 mb-6">
                <div className="bg-green-500/20 rounded-full p-3">
                  <svg className="w-6 h-6 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h2 className="text-2xl font-bold text-white">Strengths</h2>
              </div>
              <ul className="space-y-4">
                {feedback.strengths.map((strength, index) => (
                  <motion.li
                    key={index}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.7 + index * 0.1 }}
                    className="flex items-start gap-3 text-gray-300 leading-relaxed"
                  >
                    <span className="text-green-400 mt-1 flex-shrink-0">✓</span>
                    <span>{strength}</span>
                  </motion.li>
                ))}
              </ul>
            </div>
          </motion.div>

          {/* Areas for Improvement */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.6 }}
          >
            <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 rounded-3xl p-8 border border-white/10 h-full">
              <div className="flex items-center gap-3 mb-6">
                <div className="bg-amber-500/20 rounded-full p-3">
                  <svg className="w-6 h-6 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <h2 className="text-2xl font-bold text-white">Areas to Improve</h2>
              </div>
              <ul className="space-y-4">
                {feedback.areasForImprovement.map((area, index) => (
                  <motion.li
                    key={index}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.7 + index * 0.1 }}
                    className="flex items-start gap-3 text-gray-300 leading-relaxed"
                  >
                    <span className="text-amber-400 mt-1 flex-shrink-0">→</span>
                    <span>{area}</span>
                  </motion.li>
                ))}
              </ul>
            </div>
          </motion.div>
        </div>

        {/* Final Assessment */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.8 }}
        >
          <BackgroundGradient className="rounded-3xl p-1">
            <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 rounded-3xl p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="bg-blue-500/20 rounded-full p-3">
                  <svg className="w-6 h-6 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <h2 className="text-2xl font-bold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
                  Final Assessment
                </h2>
              </div>
              <p className="text-lg text-gray-300 leading-relaxed">
                {feedback.finalAssessment}
              </p>
            </div>
          </BackgroundGradient>
        </motion.div>

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 1 }}
          className="flex flex-wrap gap-4 justify-center pb-8"
        >
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Link href="/">
              <Button className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-semibold px-8 py-6 rounded-xl text-lg shadow-lg shadow-purple-500/30 border-0">
                Back to Dashboard
              </Button>
            </Link>
          </motion.div>
          
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Link href="/interview">
              <Button className="bg-slate-800 hover:bg-slate-700 text-white font-semibold px-8 py-6 rounded-xl text-lg border border-white/10">
                Practice Another Interview
              </Button>
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </>
  );
};
