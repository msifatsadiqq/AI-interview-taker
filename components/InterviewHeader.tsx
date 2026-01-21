"use client";
import Image from "next/image";
import DisplayTechIcons from "./DisplayTechIcons";
import { motion } from "framer-motion";

interface InterviewHeaderProps {
  coverImage: string;
  role: string;
  type: string;
  techStack: string[];
}

export const InterviewHeader = ({
  coverImage,
  role,
  type,
  techStack,
}: InterviewHeaderProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="relative mb-8"
    >
      <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 rounded-3xl p-6 border border-white/10 overflow-hidden">
        {/* Animated gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-purple-500/5 via-blue-500/5 to-purple-500/5 animate-gradient-x" />
        
        <div className="relative z-10 flex flex-row gap-6 justify-between items-center max-sm:flex-col max-sm:items-start">
          {/* Left Side - Role & Tech */}
          <div className="flex flex-row gap-4 items-center max-sm:flex-col max-sm:items-start max-sm:w-full">
            <div className="flex flex-row gap-4 items-center">
              {/* Avatar with glow */}
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full blur-lg opacity-40" />
                <Image
                  src={coverImage}
                  alt="interview-cover"
                  width={56}
                  height={56}
                  className="rounded-full object-cover size-14 border-2 border-white/20 relative z-10"
                />
              </div>
              
              {/* Title */}
              <h2 className="text-2xl font-bold capitalize bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
                {role} Interview
              </h2>
            </div>
            
            {/* Tech Stack */}
            <div className="max-sm:ml-0 sm:ml-2">
              <DisplayTechIcons techStack={techStack} />
            </div>
          </div>

          {/* Right Side - Type Badge */}
          <motion.div
            whileHover={{ scale: 1.05 }}
            className="bg-gradient-to-r from-purple-600/20 to-blue-600/20 backdrop-blur-md px-6 py-2.5 rounded-full border border-white/10 shadow-lg"
          >
            <p className="text-sm font-semibold capitalize bg-gradient-to-r from-purple-300 to-blue-300 bg-clip-text text-transparent">
              {type}
            </p>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
};
