"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { toast } from "sonner";
import { BackgroundGradient } from "./ui/background-gradient";
import { motion } from "framer-motion";

interface InterviewFormProps {
  userId: string;
}

const InterviewForm = ({ userId }: InterviewFormProps) => {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    role: "",
    level: "Mid",
    type: "Mixed",
    techstack: "",
    amount: "5",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.role.trim()) {
      toast.error("Please enter a job role");
      return;
    }
    
    if (!formData.techstack.trim()) {
      toast.error("Please enter at least one technology");
      return;
    }

    setIsLoading(true);
    toast.loading("Generating your interview questions...");

    try {
      const response = await fetch("/api/vapi/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          role: formData.role,
          level: formData.level,
          type: formData.type,
          techstack: formData.techstack,
          amount: parseInt(formData.amount),
          userid: userId,
        }),
      });

      const data = await response.json();

      toast.dismiss();

      if (response.ok && data.success) {
        toast.success("Interview created successfully!");
        // Redirect to the new interview
        if (data.interviewId) {
          router.push(`/interview/${data.interviewId}`);
        } else {
          router.push("/");
        }
      } else {
        toast.error(data.error || "Failed to create interview");
        setIsLoading(false);
      }
    } catch (error) {
      toast.dismiss();
      console.error("Error creating interview:", error);
      toast.error("An unexpected error occurred");
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <BackgroundGradient className="rounded-3xl p-1">
        <motion.form
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          onSubmit={handleSubmit}
          className="bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 rounded-3xl p-8 space-y-6 backdrop-blur-xl border border-white/10"
        >
          {/* Glassmorphism overlay */}
          <div className="absolute inset-0 bg-gradient-to-br from-white/[0.05] to-transparent pointer-events-none rounded-3xl" />

          <div className="relative z-10">
            <h2 className="text-3xl font-bold bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent mb-2">
              Create New Interview
            </h2>
            <p className="text-gray-400">
              Generate AI-powered interview questions tailored to your role and experience level
            </p>
          </div>

          <div className="space-y-5 relative z-10">
            {/* Role */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              <Label htmlFor="role" className="text-gray-300 font-medium">
                Job Role *
              </Label>
              <Input
                id="role"
                type="text"
                placeholder="e.g., Frontend Developer, Data Scientist"
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                required
                disabled={isLoading}
                className="mt-2 bg-slate-900/50 border-white/10 text-white placeholder:text-gray-500 focus:border-purple-500 focus:ring-purple-500/20 rounded-xl"
              />
            </motion.div>

            {/* Experience Level */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <Label htmlFor="level" className="text-gray-300 font-medium">
                Experience Level *
              </Label>
              <select
                id="level"
                value={formData.level}
                onChange={(e) => setFormData({ ...formData, level: e.target.value })}
                className="mt-2 flex h-11 w-full rounded-xl border border-white/10 bg-slate-900/50 px-4 py-2 text-white ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-gray-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500/20 focus-visible:border-purple-500 disabled:cursor-not-allowed disabled:opacity-50"
                disabled={isLoading}
              >
                <option value="Junior">Junior (0-2 years)</option>
                <option value="Mid">Mid-Level (2-5 years)</option>
                <option value="Senior">Senior (5+ years)</option>
              </select>
            </motion.div>

            {/* Interview Type */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
            >
              <Label htmlFor="type" className="text-gray-300 font-medium">
                Interview Focus *
              </Label>
              <select
                id="type"
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                className="mt-2 flex h-11 w-full rounded-xl border border-white/10 bg-slate-900/50 px-4 py-2 text-white ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-gray-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500/20 focus-visible:border-purple-500 disabled:cursor-not-allowed disabled:opacity-50"
                disabled={isLoading}
              >
                <option value="Technical">Technical (Coding & Problem Solving)</option>
                <option value="Mixed">Mixed (Technical + Behavioral)</option>
                <option value="Behavioral">Behavioral (Soft Skills)</option>
              </select>
            </motion.div>

            {/* Tech Stack */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
            >
              <Label htmlFor="techstack" className="text-gray-300 font-medium">
                Tech Stack / Skills *
              </Label>
              <Input
                id="techstack"
                type="text"
                placeholder="e.g., React, TypeScript, Node.js, Python"
                value={formData.techstack}
                onChange={(e) => setFormData({ ...formData, techstack: e.target.value })}
                required
                disabled={isLoading}
                className="mt-2 bg-slate-900/50 border-white/10 text-white placeholder:text-gray-500 focus:border-purple-500 focus:ring-purple-500/20 rounded-xl"
              />
              <p className="text-xs text-gray-500 mt-1.5">
                Separate multiple technologies with commas
              </p>
            </motion.div>

            {/* Number of Questions */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.5 }}
            >
              <Label htmlFor="amount" className="text-gray-300 font-medium">
                Number of Questions *
              </Label>
              <select
                id="amount"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                className="mt-2 flex h-11 w-full rounded-xl border border-white/10 bg-slate-900/50 px-4 py-2 text-white ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-gray-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500/20 focus-visible:border-purple-500 disabled:cursor-not-allowed disabled:opacity-50"
                disabled={isLoading}
              >
                <option value="3">3 Questions (Quick Practice)</option>
                <option value="5">5 Questions (Standard)</option>
                <option value="7">7 Questions (Thorough)</option>
                <option value="10">10 Questions (Comprehensive)</option>
              </select>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.6 }}
            className="flex gap-4 relative z-10 pt-4"
          >
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="flex-1">
              <Button 
                type="submit" 
                className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-semibold py-6 rounded-xl shadow-lg shadow-purple-500/30 border-0"
                disabled={isLoading}
              >
                {isLoading ? "Generating..." : "Generate Interview"}
              </Button>
            </motion.div>
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Button 
                type="button"
                onClick={() => router.push("/")}
                disabled={isLoading}
                className="bg-slate-800/50 hover:bg-slate-800 text-gray-300 border border-white/10 py-6 rounded-xl"
              >
                Cancel
              </Button>
            </motion.div>
          </motion.div>
        </motion.form>
      </BackgroundGradient>
    </div>
  );
};

export default InterviewForm;
