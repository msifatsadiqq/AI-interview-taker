"use client";
import { motion } from "framer-motion";

interface CategoryScore {
  name: string;
  score: number;
  comment: string;
}

interface CategoryBreakdownProps {
  categoryScores: CategoryScore[];
}

export const CategoryBreakdown = ({ categoryScores }: CategoryBreakdownProps) => {
  const getColorClasses = (score: number) => {
    if (score >= 80) return { bg: "bg-green-500", text: "text-green-400" };
    if (score >= 60) return { bg: "bg-yellow-500", text: "text-yellow-400" };
    return { bg: "bg-red-500", text: "text-red-400" };
  };

  return (
    <div className="space-y-6">
      {categoryScores.map((category, index) => {
        const colors = getColorClasses(category.score);
        
        return (
          <motion.div
            key={category.name}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            className="space-y-3"
          >
            {/* Header */}
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold text-white">{category.name}</h3>
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.3 + index * 0.1, type: "spring" }}
                className={`text-2xl font-bold ${colors.text}`}
              >
                {category.score}/100
              </motion.span>
            </div>

            {/* Progress Bar */}
            <div className="relative w-full bg-gray-700 rounded-full h-3 overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${category.score}%` }}
                transition={{ duration: 1, delay: 0.2 + index * 0.1, ease: "easeOut" }}
                className={`h-full ${colors.bg} rounded-full relative`}
              >
                {/* Shine effect */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" />
              </motion.div>
            </div>

            {/* Comment */}
            <p className="text-sm text-gray-400 leading-relaxed">{category.comment}</p>
          </motion.div>
        );
      })}
    </div>
  );
};
