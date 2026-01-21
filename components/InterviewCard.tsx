"use client";
import dayjs from "dayjs";
import Image from "next/image";
import Link from "next/link";
import DisplayTechIcons from "./DisplayTechIcons";
import { Button } from "./ui/button";
import { BackgroundGradient } from "./ui/background-gradient";
import { motion } from "framer-motion";

const InterviewCard = ({
  id,
  role,
  type,
  techstack,
  createdAt,
  finalized,
  coverImage,
}: InterviewCardProps) => {
  const normalizedType = /mix/gi.test(type) ? "Mixed" : type;
  const formattedDate = dayjs(createdAt || Date.now()).format("MMM D, YYYY");
  
  return (
    <BackgroundGradient className="w-[360px] max-sm:w-full rounded-3xl p-1">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 rounded-3xl p-6 h-full flex flex-col justify-between gap-6 relative overflow-hidden backdrop-blur-xl"
      >
        {/* Glassmorphism overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-white/[0.05] to-transparent pointer-events-none" />
        
        {/* Type Badge */}
        <div className="absolute top-0 right-0 z-10">
          <div className="bg-gradient-to-r from-purple-500/20 to-blue-500/20 backdrop-blur-md px-4 py-2 rounded-bl-2xl border-l border-b border-white/10">
            <p className="text-sm font-semibold text-purple-300 capitalize">{normalizedType}</p>
          </div>
        </div>

        <div className="relative z-10 space-y-5">
          {/* Avatar with glow effect */}
          <div className="relative w-fit">
            <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full blur-xl opacity-50 animate-pulse" />
            <Image
              src={coverImage || "/covers/amazon.png"}
              alt="cover image"
              width={90}
              height={90}
              className="rounded-full object-cover size-[90px] border-2 border-white/10 relative z-10"
            />
          </div>

          {/* Title */}
          <h3 className="text-2xl font-bold capitalize bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
            {role} Interview
          </h3>

          {/* Meta Info */}
          <div className="flex flex-row gap-5">
            <div className="flex flex-row gap-2 items-center bg-white/5 px-3 py-1.5 rounded-full border border-white/10">
              <Image
                src="/calendar.svg"
                alt="calendar"
                width={18}
                height={18}
                className="opacity-70"
              />
              <p className="text-sm text-gray-300">{formattedDate}</p>
            </div>
            <div className="flex flex-row gap-2 items-center bg-white/5 px-3 py-1.5 rounded-full border border-white/10">
              <Image 
                src="/star.svg" 
                alt="star" 
                width={18} 
                height={18}
                className="opacity-70"
              />
              <p className="text-sm text-gray-300">{finalized ? "Completed" : "Pending"}</p>
            </div>
          </div>

          {/* Description */}
          <p className="line-clamp-2 text-gray-400 text-sm leading-relaxed">
            {finalized
              ? "Interview completed! Click to view your detailed feedback and scores."
              : "Ready to start? Click below to begin your AI-powered interview practice session."}
          </p>
        </div>

        {/* Footer */}
        <div className="flex flex-row justify-between items-center relative z-10 pt-4 border-t border-white/10">
          <DisplayTechIcons techStack={techstack} />
          <Link href={finalized ? `/interview/${id}/feedback` : `/interview/${id}`}>
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Button className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-semibold px-6 py-2 rounded-full shadow-lg shadow-purple-500/50 border-0">
                {finalized ? "View Feedback" : "Start Interview"}
              </Button>
            </motion.div>
          </Link>
        </div>
      </motion.div>
    </BackgroundGradient>
  );
};

export default InterviewCard;
