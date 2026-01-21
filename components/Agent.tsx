"use client";
import { interviewer } from "@/constants";
import { cn } from "@/lib/utils";
import { vapi } from "@/lib/vapi.sdk";
import { createFeedback } from "@/lib/actions/general.action";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import type { AgentProps } from "@/types";

enum CallStatus {
  INACTIVE = "INACTIVE",
  CONNECTION = "CONNECTION",
  ACTIVE = "ACTIVE",
  FINISHED = "FINISHED",
}

interface SavedMessage {
  role: "user" | "system" | "assistant";
  content: string;
}

const Agent = ({
  userName,
  userId,
  type,
  interviewId,
  questions,
  isCandidateInterview = false,
}: AgentProps) => {
  const router = useRouter();
  const [isSpeaking, setIsSpeaking] = useState(false);

  const [callStatus, setCallStatus] = useState<CallStatus>(CallStatus.INACTIVE);
  const [messages, setMessages] = useState<SavedMessage[]>([]);

  useEffect(() => {
    const onCallStart = () => setCallStatus(CallStatus.ACTIVE);
    const onCallEnd = () => setCallStatus(CallStatus.FINISHED);

    const onMessage = (message: Message) => {
      if (message.type === "transcript" && message.transcriptType === "final") {
        const newMessage = { role: message.role, content: message.transcript };
        setMessages((prev) => [...prev, newMessage]);
      }
    };

    const onSpeechStart = () => setIsSpeaking(true);
    const onSpeechEnd = () => setIsSpeaking(false);
    
    const onError = (error: Error) => {
      // Suppress expected "Meeting ended" errors from Daily.js
      if (error.message?.includes("Meeting ended") || 
          error.message?.includes("Meeting has ended") ||
          error.message?.includes("ejection")) {
        console.log("Call ended normally");
        return;
      }
      // Log actual errors
      console.error("Vapi error:", error);
    };

    vapi.on("call-start", onCallStart);
    vapi.on("call-end", onCallEnd);
    vapi.on("message", onMessage);
    vapi.on("speech-start", onSpeechStart);
    vapi.on("speech-end", onSpeechEnd);
    vapi.on("error", onError);

    return () => {
      vapi.off("call-start", onCallStart);
      vapi.off("call-end", onCallEnd);
      vapi.off("message", onMessage);
      vapi.off("speech-start", onSpeechStart);
      vapi.off("speech-end", onSpeechEnd);
      vapi.off("error", onError);
    };
  }, []);

  const handleGenerateFeedback = async (messages: SavedMessage[]) => {
    if (!interviewId || !userId) {
      toast.error("Missing interview or user information");
      router.push("/");
      return;
    }

    try {
      toast.loading("Generating your feedback...");
      
      const { success, feedbackId, error } = await createFeedback({
        interviewId,
        userId,
        transcript: messages,
      });

      toast.dismiss();

      if (success && feedbackId) {
        if (isCandidateInterview) {
          // Redirect candidates to thank you page
          toast.success("Interview completed successfully!");
          router.push("/interview/thank-you");
        } else {
          // Redirect HR/internal users to feedback page
          toast.success("Feedback generated successfully!");
          router.push(`/interview/${interviewId}/feedback`);
        }
      } else {
        console.error("Error saving feedback:", error);
        toast.error("Failed to generate feedback. Please try again.");
        router.push(isCandidateInterview ? "/interview/thank-you" : "/");
      }
    } catch (error) {
      toast.dismiss();
      console.error("Error generating feedback:", error);
      toast.error("An unexpected error occurred.");
      router.push(isCandidateInterview ? "/interview/thank-you" : "/");
    }
  };

  useEffect(() => {
    if (callStatus === CallStatus.FINISHED) {
      if (type === "generate") {
        router.push("/");
      } else {
        handleGenerateFeedback(messages);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages, callStatus, type]);

  const handleCall = async () => {
    setCallStatus(CallStatus.CONNECTION);

    if (type === "generate") {
      await vapi.start(process.env.NEXT_PUBLIC_VAPI_WORKFLOW_ID!, {
        variableValues: {
          userName: userName,
          userId: userId,
        },
      });
    } else {
      let formattedQuestions = "";
      if (questions) {
        formattedQuestions = questions
          .map((question) => `- ${question}`)
          .join("\n");
      }
      await vapi.start(interviewer, {
        variableValues: {
          questions: formattedQuestions,
        },
      });
    }
  };
  const handleDisconnect = async () => {
    setCallStatus(CallStatus.FINISHED);
    vapi.stop();
  };

  const latestMessage = messages[messages.length - 1]?.content;
  const isCallInactiveOrFinished =
    callStatus === CallStatus.INACTIVE || callStatus === CallStatus.FINISHED;

  return (
    <div className="space-y-8">
      {/* Interview Participants */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* AI Interviewer Card */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="relative overflow-hidden rounded-3xl"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-purple-900/20 via-blue-900/20 to-slate-900/20" />
          
          <div className="relative bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 rounded-3xl p-8 border border-white/10 h-[400px] flex flex-col items-center justify-center">
            {/* Glassmorphism overlay */}
            <div className="absolute inset-0 bg-gradient-to-br from-white/[0.05] to-transparent pointer-events-none rounded-3xl" />
            
            {/* Avatar Container */}
            <div className="relative z-10 mb-6">
              <motion.div
                animate={isSpeaking ? { scale: [1, 1.1, 1] } : {}}
                transition={{ duration: 1, repeat: isSpeaking ? Infinity : 0 }}
                className="relative"
              >
                {/* Glow effect */}
                <div className={cn(
                  "absolute inset-0 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full blur-2xl opacity-0 transition-opacity duration-500",
                  isSpeaking && "opacity-60 animate-pulse"
                )} />
                
                {/* Avatar */}
                <div className="relative bg-gradient-to-br from-slate-800 to-slate-900 rounded-full p-4 border-2 border-white/10">
                  <Image
                    src="/ai-avatar.png"
                    alt="AI Interviewer"
                    width={120}
                    height={120}
                    className="object-cover rounded-full"
                  />
                  
                  {/* Speaking indicator */}
                  {isSpeaking && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="absolute -bottom-2 -right-2 bg-gradient-to-r from-green-400 to-emerald-400 rounded-full p-3 border-2 border-slate-900"
                    >
                      <div className="flex gap-1 items-end">
                        <motion.div
                          animate={{ height: ["8px", "16px", "8px"] }}
                          transition={{ duration: 0.6, repeat: Infinity }}
                          className="w-1 bg-white rounded-full"
                        />
                        <motion.div
                          animate={{ height: ["12px", "20px", "12px"] }}
                          transition={{ duration: 0.6, repeat: Infinity, delay: 0.2 }}
                          className="w-1 bg-white rounded-full"
                        />
                        <motion.div
                          animate={{ height: ["8px", "16px", "8px"] }}
                          transition={{ duration: 0.6, repeat: Infinity, delay: 0.4 }}
                          className="w-1 bg-white rounded-full"
                        />
                      </div>
                    </motion.div>
                  )}
                </div>
              </motion.div>
            </div>

            {/* Label */}
            <h3 className="text-xl font-bold text-center bg-gradient-to-r from-purple-300 to-blue-300 bg-clip-text text-transparent">
              AI Interviewer
            </h3>
            
            {/* Status indicator */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mt-4 flex items-center gap-2 bg-white/5 px-4 py-2 rounded-full border border-white/10"
            >
              <div className={cn(
                "w-2 h-2 rounded-full transition-colors duration-300",
                callStatus === CallStatus.ACTIVE ? "bg-green-400 animate-pulse" : "bg-gray-500"
              )} />
              <span className="text-sm text-gray-300">
                {callStatus === CallStatus.ACTIVE ? "Active" : 
                 callStatus === CallStatus.CONNECTION ? "Connecting..." : "Ready"}
              </span>
            </motion.div>
          </div>
        </motion.div>

        {/* User Card */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="relative overflow-hidden rounded-3xl max-lg:hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-purple-900/20 via-blue-900/20 to-slate-900/20" />
          
          <div className="relative bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 rounded-3xl p-8 border border-white/10 h-[400px] flex flex-col items-center justify-center">
            {/* Glassmorphism overlay */}
            <div className="absolute inset-0 bg-gradient-to-br from-white/[0.05] to-transparent pointer-events-none rounded-3xl" />
            
            {/* Avatar */}
            <div className="relative z-10 mb-6">
              <div className="relative">
                {/* Subtle glow */}
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full blur-xl opacity-20" />
                
                <div className="relative bg-gradient-to-br from-slate-800 to-slate-900 rounded-full p-2 border-2 border-white/10">
                  <Image
                    src="/user-avatar.png"
                    alt="User"
                    width={120}
                    height={120}
                    className="rounded-full object-cover"
                  />
                </div>
              </div>
            </div>

            {/* Name */}
            <h3 className="text-xl font-bold text-center text-white">
              {userName}
            </h3>
            
            {/* Role badge */}
            <div className="mt-4 bg-gradient-to-r from-blue-600/20 to-purple-600/20 backdrop-blur-sm px-4 py-2 rounded-full border border-white/10">
              <span className="text-sm text-gray-300">Candidate</span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Transcript Section */}
      <AnimatePresence>
        {messages.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.5 }}
            className="relative"
          >
            <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 rounded-3xl p-6 border border-white/10 overflow-hidden">
              {/* Animated gradient overlay */}
              <div className="absolute inset-0 bg-gradient-to-r from-purple-500/5 via-blue-500/5 to-purple-500/5 animate-gradient-x" />
              
              <div className="relative z-10 min-h-24 flex items-center justify-center">
                <motion.p
                  key={latestMessage}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                  className="text-lg text-center text-gray-200 leading-relaxed max-w-3xl"
                >
                  {latestMessage}
                </motion.p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Call Controls */}
      <div className="flex justify-center">
        <motion.div
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          {callStatus !== CallStatus.ACTIVE ? (
            <button
              onClick={handleCall}
              disabled={callStatus === CallStatus.CONNECTION}
              className="relative group"
            >
              {/* Glow effect */}
              <div className="absolute inset-0 bg-gradient-to-r from-green-400 to-emerald-400 rounded-full blur-xl opacity-50 group-hover:opacity-75 transition-opacity" />
              
              {/* Button */}
              <div className={cn(
                "relative bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white font-bold px-12 py-4 rounded-full shadow-2xl border-2 border-white/20 transition-all duration-300 min-w-[160px]",
                callStatus === CallStatus.CONNECTION && "opacity-75 cursor-not-allowed"
              )}>
                {/* Connecting animation */}
                {callStatus === CallStatus.CONNECTION && (
                  <motion.div
                    className="absolute inset-0 rounded-full border-2 border-white/30"
                    animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0, 0.5] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                  />
                )}
                
                <span className="flex items-center gap-3">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" />
                  </svg>
                  {isCallInactiveOrFinished ? "Start Interview" : "Connecting..."}
                </span>
              </div>
            </button>
          ) : (
            <button
              onClick={handleDisconnect}
              className="relative group"
            >
              {/* Glow effect */}
              <div className="absolute inset-0 bg-gradient-to-r from-red-400 to-rose-400 rounded-full blur-xl opacity-50 group-hover:opacity-75 transition-opacity" />
              
              {/* Button */}
              <div className="relative bg-gradient-to-r from-red-500 to-rose-500 hover:from-red-600 hover:to-rose-600 text-white font-bold px-12 py-4 rounded-full shadow-2xl border-2 border-white/20 transition-all duration-300 min-w-[160px]">
                <span className="flex items-center gap-3">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" />
                  </svg>
                  End Interview
                </span>
              </div>
            </button>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default Agent;
