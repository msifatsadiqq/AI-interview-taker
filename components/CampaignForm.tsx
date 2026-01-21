"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { QuestionBrowserModal } from "@/components/QuestionBrowserModal";
import { InterviewQuestion } from "@/types/questions.d";
import { BookOpen, Plus, X } from "lucide-react";

interface CampaignFormProps {
  userId: string;
  companyId: string;
  onSuccess?: (campaignId: string) => void;
}

export default function CampaignForm({
  userId,
  companyId,
  onSuccess,
}: CampaignFormProps) {
  const [loading, setLoading] = useState(false);
  const [showQuestionBrowser, setShowQuestionBrowser] = useState(false);
  const [selectedQuestions, setSelectedQuestions] = useState<InterviewQuestion[]>([]);
  const [formData, setFormData] = useState({
    title: "",
    jobTitle: "",
    department: "",
    level: "junior",
    description: "",
    requiredSkills: "",
    interviewQuestions: "",
    screeningThreshold: 60,
    autoShortlist: true,
    maxCandidates: 100,
    interviewDuration: 30,
    allowRescheduling: true,
    requiresScheduling: false,
    campaignStartDate: "",
    campaignEndDate: "",
    interviewLinkExpiryHours: 72,
    sendInvitationEmail: true,
    sendReminderEmail: true,
    reminderHoursBefore: 24,
    timezone: "UTC",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Parse arrays from comma-separated strings
      const requiredSkills = formData.requiredSkills
        .split(",")
        .map((s) => s.trim())
        .filter((s) => s);

      // Use selected questions from library OR manual input
      let interviewQuestions: string[];
      if (selectedQuestions.length > 0) {
        interviewQuestions = selectedQuestions.map(q => q.text);
      } else {
        interviewQuestions = formData.interviewQuestions
          .split("\n")
          .map((q) => q.trim())
          .filter((q) => q);
      }

      if (interviewQuestions.length === 0) {
        toast.error("Please add at least one interview question");
        setLoading(false);
        return;
      }

      const payload: CreateCampaignParams = {
        companyId,
        userId,
        title: formData.title,
        jobTitle: formData.jobTitle,
        department: formData.department,
        level: formData.level,
        description: formData.description,
        requiredSkills,
        interviewQuestions,
        screeningThreshold: formData.screeningThreshold,
        autoShortlist: formData.autoShortlist,
        maxCandidates: formData.maxCandidates,
        interviewDuration: formData.interviewDuration,
        allowRescheduling: formData.allowRescheduling,
        requiresScheduling: formData.requiresScheduling,
        campaignStartDate: formData.campaignStartDate,
        campaignEndDate: formData.campaignEndDate,
        interviewLinkExpiryHours: formData.interviewLinkExpiryHours,
        sendInvitationEmail: formData.sendInvitationEmail,
        sendReminderEmail: formData.sendReminderEmail,
        reminderHoursBefore: formData.reminderHoursBefore,
        timezone: formData.timezone,
      };

      const response = await fetch("/api/campaigns/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to create campaign");
      }

      toast.success("Campaign created successfully!");
      if (onSuccess && data.campaignId) {
        onSuccess(data.campaignId);
      }
    } catch (error: any) {
      console.error("Error creating campaign:", error);
      toast.error(error.message || "Failed to create campaign");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
    <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl mx-auto p-6">
      <div className="space-y-4">
        <h2 className="text-2xl font-bold">Create Job Campaign</h2>
        <p className="text-gray-600">
          Set up a new interview campaign for bulk candidate screening
        </p>
      </div>

      {/* Basic Information */}
      <div className="space-y-4 border p-4 rounded-lg">
        <h3 className="text-lg font-semibold">Basic Information</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="title">Campaign Title *</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) =>
                setFormData({ ...formData, title: e.target.value })
              }
              placeholder="Q1 2024 Junior Developer Hiring"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="jobTitle">Job Title *</Label>
            <Input
              id="jobTitle"
              value={formData.jobTitle}
              onChange={(e) =>
                setFormData({ ...formData, jobTitle: e.target.value })
              }
              placeholder="Junior Full Stack Developer"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="department">Department *</Label>
            <Input
              id="department"
              value={formData.department}
              onChange={(e) =>
                setFormData({ ...formData, department: e.target.value })
              }
              placeholder="Engineering"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="level">Level *</Label>
            <select
              id="level"
              value={formData.level}
              onChange={(e) =>
                setFormData({ ...formData, level: e.target.value })
              }
              className="w-full p-2 border rounded-md"
              required
            >
              <option value="intern">Intern</option>
              <option value="junior">Junior</option>
              <option value="mid">Mid-Level</option>
              <option value="senior">Senior</option>
              <option value="lead">Lead</option>
            </select>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="description">Job Description *</Label>
          <textarea
            id="description"
            value={formData.description}
            onChange={(e) =>
              setFormData({ ...formData, description: e.target.value })
            }
            placeholder="Describe the role and responsibilities..."
            className="w-full p-2 border rounded-md min-h-[100px]"
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="requiredSkills">Required Skills (comma-separated) *</Label>
          <Input
            id="requiredSkills"
            value={formData.requiredSkills}
            onChange={(e) =>
              setFormData({ ...formData, requiredSkills: e.target.value })
            }
            placeholder="React, Node.js, TypeScript, MongoDB"
            required
          />
        </div>
      </div>

      {/* Interview Configuration */}
      <div className="space-y-4 border p-4 rounded-lg">
        <h3 className="text-lg font-semibold">Interview Configuration</h3>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="interviewQuestions">Interview Questions *</Label>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setShowQuestionBrowser(true)}
              className="flex items-center gap-2"
            >
              <BookOpen className="h-4 w-4" />
              Browse Question Library (120+)
            </Button>
          </div>

          {/* Show selected questions from library */}
          {selectedQuestions.length > 0 && (
            <div className="space-y-2 p-3 bg-green-500/10 border border-green-500/30 rounded-lg">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-green-400">
                  {selectedQuestions.length} questions selected from library
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedQuestions([])}
                  className="text-red-400 hover:text-red-300"
                >
                  Clear All
                </Button>
              </div>
              <div className="space-y-1 max-h-40 overflow-y-auto">
                {selectedQuestions.map((q, idx) => (
                  <div 
                    key={q.id} 
                    className="flex items-start gap-2 text-sm text-white/80 p-2 bg-white/5 rounded"
                  >
                    <span className="text-white/50 font-mono">{idx + 1}.</span>
                    <span className="flex-1">{q.text}</span>
                    <button
                      type="button"
                      onClick={() => setSelectedQuestions(prev => prev.filter(pq => pq.id !== q.id))}
                      className="text-red-400 hover:text-red-300"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Manual textarea input */}
          <div className="space-y-2">
            <p className="text-sm text-white/70">
              {selectedQuestions.length > 0 
                ? "Or add custom questions below (one per line):" 
                : "Add questions manually (one per line):"}
            </p>
            <textarea
              id="interviewQuestions"
              value={formData.interviewQuestions}
              onChange={(e) =>
                setFormData({ ...formData, interviewQuestions: e.target.value })
              }
              placeholder="Tell me about your experience with React...&#10;How do you handle state management?&#10;Describe a challenging project you worked on..."
              className="w-full p-2 border rounded-md min-h-[120px] bg-white/5 border-white/10 text-white"
              required={selectedQuestions.length === 0}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="interviewDuration">Interview Duration (minutes)</Label>
            <Input
              id="interviewDuration"
              type="number"
              value={formData.interviewDuration}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  interviewDuration: parseInt(e.target.value),
                })
              }
              min="15"
              max="120"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="screeningThreshold">
              Screening Threshold (0-100)
            </Label>
            <Input
              id="screeningThreshold"
              type="number"
              value={formData.screeningThreshold}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  screeningThreshold: parseInt(e.target.value),
                })
              }
              min="0"
              max="100"
            />
            <p className="text-sm text-gray-500">
              Minimum score to pass screening
            </p>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="maxCandidates">Maximum Candidates (optional)</Label>
          <Input
            id="maxCandidates"
            type="number"
            value={formData.maxCandidates}
            onChange={(e) =>
              setFormData({
                ...formData,
                maxCandidates: parseInt(e.target.value),
              })
            }
            min="1"
          />
        </div>

        <div className="flex items-center space-x-2">
          <input
            type="checkbox"
            id="autoShortlist"
            checked={formData.autoShortlist}
            onChange={(e) =>
              setFormData({ ...formData, autoShortlist: e.target.checked })
            }
            className="w-4 h-4"
          />
          <Label htmlFor="autoShortlist">
            Automatically shortlist candidates above threshold
          </Label>
        </div>

        <div className="flex items-center space-x-2">
          <input
            type="checkbox"
            id="requiresScheduling"
            checked={formData.requiresScheduling}
            onChange={(e) =>
              setFormData({ ...formData, requiresScheduling: e.target.checked })
            }
            className="w-4 h-4"
          />
          <Label htmlFor="requiresScheduling">
            Require candidates to schedule interview slot
          </Label>
        </div>

        <div className="flex items-center space-x-2">
          <input
            type="checkbox"
            id="allowRescheduling"
            checked={formData.allowRescheduling}
            onChange={(e) =>
              setFormData({ ...formData, allowRescheduling: e.target.checked })
            }
            className="w-4 h-4"
          />
          <Label htmlFor="allowRescheduling">
            Allow candidates to reschedule
          </Label>
        </div>
      </div>

      {/* Campaign Timeline */}
      <div className="space-y-4 border p-4 rounded-lg">
        <h3 className="text-lg font-semibold">Campaign Timeline</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="campaignStartDate">Campaign Start Date *</Label>
            <Input
              id="campaignStartDate"
              type="datetime-local"
              value={formData.campaignStartDate}
              onChange={(e) =>
                setFormData({ ...formData, campaignStartDate: e.target.value })
              }
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="campaignEndDate">Campaign End Date *</Label>
            <Input
              id="campaignEndDate"
              type="datetime-local"
              value={formData.campaignEndDate}
              onChange={(e) =>
                setFormData({ ...formData, campaignEndDate: e.target.value })
              }
              required
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="interviewLinkExpiryHours">
            Interview Link Expiry (hours)
          </Label>
          <Input
            id="interviewLinkExpiryHours"
            type="number"
            value={formData.interviewLinkExpiryHours}
            onChange={(e) =>
              setFormData({
                ...formData,
                interviewLinkExpiryHours: parseInt(e.target.value),
              })
            }
            min="1"
            max="720"
          />
          <p className="text-sm text-gray-500">
            How long before the invitation link expires
          </p>
        </div>
      </div>

      {/* Notifications */}
      <div className="space-y-4 border p-4 rounded-lg">
        <h3 className="text-lg font-semibold">Notifications</h3>

        <div className="flex items-center space-x-2">
          <input
            type="checkbox"
            id="sendInvitationEmail"
            checked={formData.sendInvitationEmail}
            onChange={(e) =>
              setFormData({
                ...formData,
                sendInvitationEmail: e.target.checked,
              })
            }
            className="w-4 h-4"
          />
          <Label htmlFor="sendInvitationEmail">
            Send invitation emails automatically
          </Label>
        </div>

        <div className="flex items-center space-x-2">
          <input
            type="checkbox"
            id="sendReminderEmail"
            checked={formData.sendReminderEmail}
            onChange={(e) =>
              setFormData({ ...formData, sendReminderEmail: e.target.checked })
            }
            className="w-4 h-4"
          />
          <Label htmlFor="sendReminderEmail">Send reminder emails</Label>
        </div>

        {formData.sendReminderEmail && (
          <div className="space-y-2 ml-6">
            <Label htmlFor="reminderHoursBefore">
              Send reminder (hours before interview)
            </Label>
            <Input
              id="reminderHoursBefore"
              type="number"
              value={formData.reminderHoursBefore}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  reminderHoursBefore: parseInt(e.target.value),
                })
              }
              min="1"
              max="72"
            />
          </div>
        )}
      </div>

      <div className="flex gap-4">
        <Button type="submit" disabled={loading} className="flex-1">
          {loading ? "Creating Campaign..." : "Create Campaign"}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => window.history.back()}
          className="flex-1"
        >
          Cancel
        </Button>
      </div>
    </form>

    {/* Question Browser Modal */}
    <QuestionBrowserModal
      open={showQuestionBrowser}
      onClose={() => setShowQuestionBrowser(false)}
      onSelectQuestions={(questions) => {
        setSelectedQuestions(questions);
        setShowQuestionBrowser(false);
      }}
      preSelected={selectedQuestions.map(q => q.id)}
      maxSelection={20}
    />
    </>
  );
}
