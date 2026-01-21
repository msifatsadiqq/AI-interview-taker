"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { CandidateInvitation, JobCampaign } from "@/types";
import InterviewWithProctoring from "@/components/InterviewWithProctoring";

export default function CandidateInterviewPage() {
  const params = useParams();
  const router = useRouter();
  const token = params.token as string;

  const [loading, setLoading] = useState(true);
  const [invitation, setInvitation] = useState<CandidateInvitation | null>(null);
  const [campaign, setCampaign] = useState<JobCampaign | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [expired, setExpired] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [showTerms, setShowTerms] = useState(true);
  const [interviewStarted, setInterviewStarted] = useState(false);
  const [interviewData, setInterviewData] = useState<any>(null);

  useEffect(() => {
    verifyToken();
  }, [token]);

  const verifyToken = async () => {
    try {
      const response = await fetch("/api/invitations/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 410) {
          setExpired(true);
        }
        throw new Error(data.error || "Invalid invitation link");
      }

      setInvitation(data.invitation);
      setCampaign(data.campaign);
    } catch (err: any) {
      setError(err.message);
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const startInterview = async () => {
    if (!invitation || !campaign) return;

    try {
      setLoading(true);
      
      // Mark interview as started and create interview record
      const response = await fetch("/api/invitations/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          invitationId: invitation.id,
          campaignId: campaign.id,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to start interview");
      }

      // Load interview component on this page instead of redirecting
      if (data.interviewId && data.interview) {
        setInterviewData(data.interview);
        setInterviewStarted(true);
      } else {
        throw new Error("No interview data returned");
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to start interview");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen dark-gradient">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-200 mx-auto"></div>
          <p className="mt-4 text-gray-400">Verifying your invitation...</p>
        </div>
      </div>
    );
  }

  if (error || expired) {
    return (
      <div className="flex items-center justify-center min-h-screen dark-gradient">
        <div className="max-w-md w-full bg-dark-200 border border-white/10 p-8 rounded-2xl shadow-lg text-center">
          <div className="text-destructive-100 text-5xl mb-4">⚠️</div>
          <h1 className="text-2xl font-bold mb-4 text-white">
            {expired ? "Link Expired" : "Invalid Link"}
          </h1>
          <p className="text-gray-400 mb-6">
            {expired
              ? "This interview invitation has expired. Please contact the hiring team for a new invitation."
              : error}
          </p>
          <Button
            onClick={() => router.push("/")}
            variant="outline"
            className="border-white/10 text-white hover:bg-dark-100"
          >
            Go to Homepage
          </Button>
        </div>
      </div>
    );
  }

  if (!invitation || !campaign) {
    return (
      <div className="flex items-center justify-center min-h-screen dark-gradient">
        <div className="text-center">
          <p className="text-gray-400">Loading interview details...</p>
        </div>
      </div>
    );
  }

  // Check if interview requires scheduling
  if (campaign.requiresScheduling && !invitation.scheduledSlotId) {
    return (
      <div className="flex items-center justify-center min-h-screen dark-gradient">
        <div className="max-w-2xl w-full bg-dark-200 border border-white/10 p-8 rounded-2xl shadow-lg">
          <h1 className="text-3xl font-bold mb-4 text-white">Schedule Your Interview</h1>
          <p className="text-gray-400 mb-6">
            Please select a time slot for your interview.
          </p>

          <div className="mb-6">
            <h2 className="text-xl font-semibold mb-2 text-white">{campaign.jobTitle}</h2>
            <p className="text-gray-400">{campaign.description}</p>
          </div>

          {/* TODO: Add scheduling calendar component */}
          <div className="bg-dark-100 border border-white/10 p-6 rounded-2xl text-center">
            <p className="text-gray-400">
              Scheduling calendar will be available here
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Check if already completed or started (one-time use)
  if (invitation.status === "completed" || invitation.interviewStartedAt) {
    return (
      <div className="flex items-center justify-center min-h-screen dark-gradient">
        <div className="max-w-md w-full bg-dark-200 border border-white/10 p-8 rounded-2xl shadow-lg text-center">
          <div className="text-success-100 text-5xl mb-4">✓</div>
          <h1 className="text-2xl font-bold mb-4 text-white">
            {invitation.status === "completed" ? "Interview Completed" : "Interview In Progress"}
          </h1>
          <p className="text-gray-400 mb-6">
            {invitation.status === "completed" 
              ? "You have already completed this interview. Thank you for your participation!"
              : "This interview link has already been used. Each invitation can only be used once."}
          </p>
          {invitation.status === "completed" && invitation.feedbackId && (
            <Button
              onClick={() => router.push(`/interview/${invitation.interviewId}/feedback`)}
              className="btn-primary"
            >
              View Feedback
            </Button>
          )}
        </div>
      </div>
    );
  }

  // Show Terms & Conditions first
  if (showTerms) {
    return (
      <div className="flex items-center justify-center min-h-screen dark-gradient p-4">
        <div className="max-w-3xl w-full bg-dark-200 border border-white/10 p-8 rounded-2xl shadow-lg">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold mb-2 text-white">Terms & Conditions</h1>
            <p className="text-gray-400">Please read and accept before proceeding</p>
          </div>

          <div className="bg-dark-100 border border-white/10 p-6 rounded-2xl mb-6 max-h-96 overflow-y-auto">
            <h2 className="text-xl font-semibold mb-4 text-white">Interview Terms & Conditions</h2>
            
            <div className="space-y-4 text-gray-300 text-sm">
              <section>
                <h3 className="font-semibold text-white mb-2">1. Interview Recording & Analysis</h3>
                <p>By proceeding with this interview, you consent to:</p>
                <ul className="list-disc ml-6 mt-2 space-y-1">
                  <li>Recording of your voice responses during the interview</li>
                  <li>AI-powered analysis of your answers for evaluation purposes</li>
                  <li>Storage of interview data for hiring process review</li>
                </ul>
              </section>

              <section>
                <h3 className="font-semibold text-white mb-2">2. One-Time Use</h3>
                <p>This interview link is for single use only. Once you start the interview, the link cannot be reused. Please ensure you are ready before clicking "Start Interview".</p>
              </section>

              <section>
                <h3 className="font-semibold text-white mb-2">3. Proctoring & Monitoring</h3>
                <p>Your interview may be monitored for integrity purposes. This includes:</p>
                <ul className="list-disc ml-6 mt-2 space-y-1">
                  <li>Detection of multiple faces or voices</li>
                  <li>Tab switching or window focus changes</li>
                  <li>Browser activity monitoring</li>
                </ul>
              </section>

              <section>
                <h3 className="font-semibold text-white mb-2">4. Data Privacy</h3>
                <p>Your personal information and interview responses will be:</p>
                <ul className="list-disc ml-6 mt-2 space-y-1">
                  <li>Used solely for evaluation in this hiring process</li>
                  <li>Shared only with authorized hiring team members</li>
                  <li>Stored securely in compliance with data protection regulations</li>
                  <li>Deleted upon your request after the hiring process concludes</li>
                </ul>
              </section>

              <section>
                <h3 className="font-semibold text-white mb-2">5. Interview Environment</h3>
                <p>You are required to:</p>
                <ul className="list-disc ml-6 mt-2 space-y-1">
                  <li>Be in a quiet, private location</li>
                  <li>Complete the interview without assistance</li>
                  <li>Use your own device and microphone</li>
                  <li>Not record or share interview questions</li>
                </ul>
              </section>

              <section>
                <h3 className="font-semibold text-white mb-2">6. Technical Requirements</h3>
                <p>Ensure you have a stable internet connection and functioning microphone. Technical issues may affect your interview performance.</p>
              </section>

              <section>
                <h3 className="font-semibold text-white mb-2">7. Acknowledgment</h3>
                <p>By accepting these terms, you confirm that:</p>
                <ul className="list-disc ml-6 mt-2 space-y-1">
                  <li>You are the person named in the invitation</li>
                  <li>All information provided is truthful and accurate</li>
                  <li>You understand the consequences of violating these terms</li>
                </ul>
              </section>
            </div>
          </div>

          <div className="flex items-start gap-3 mb-6">
            <input
              type="checkbox"
              id="terms-checkbox"
              checked={termsAccepted}
              onChange={(e) => setTermsAccepted(e.target.checked)}
              className="mt-1 w-5 h-5 rounded border-white/30 bg-dark-100 text-primary-200 focus:ring-primary-200"
            />
            <label htmlFor="terms-checkbox" className="text-gray-300 text-sm cursor-pointer">
              I have read and agree to the Terms & Conditions. I understand that this interview link can only be used once and that my responses will be recorded and analyzed.
            </label>
          </div>

          <div className="flex gap-4">
            <Button
              onClick={() => router.push("/")}
              variant="outline"
              className="flex-1 border-white/10 text-white hover:bg-dark-100"
            >
              Decline & Exit
            </Button>
            <Button
              onClick={() => setShowTerms(false)}
              disabled={!termsAccepted}
              className="flex-1 btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Accept & Continue
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // If interview has started, show the interview component
  if (interviewStarted && interviewData) {
    return (
      <InterviewWithProctoring
        interviewId={interviewData.id}
        userName={invitation.candidateName || invitation.candidateEmail}
        userId={invitation.candidateEmail} // Use email as userId for candidates
        questions={interviewData.questions}
        coverImage={interviewData.coverImage || "/covers/amazon.png"}
        role={interviewData.role}
        type={interviewData.type}
        techStack={interviewData.techstack}
        candidateEmail={invitation.candidateEmail}
      />
    );
  }

  return (
    <div className="flex items-center justify-center min-h-screen dark-gradient p-4">
      <div className="max-w-2xl w-full bg-dark-200 border border-white/10 p-8 rounded-2xl shadow-lg">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2 text-white">Welcome to Your Interview</h1>
          <p className="text-primary-200">
            {invitation.candidateName || invitation.candidateEmail}
          </p>
        </div>

        <div className="space-y-6 mb-8">
          <div>
            <h2 className="text-xl font-semibold mb-2 text-white">{campaign.jobTitle}</h2>
            <p className="text-gray-400">{campaign.description}</p>
          </div>

          <div className="border-t border-white/10 pt-6">
            <h3 className="font-semibold mb-3 text-white">Interview Details:</h3>
            <ul className="space-y-2 text-gray-400">
              <li>• <strong className="text-white">Duration:</strong> Approximately {campaign.interviewDuration} minutes</li>
              <li>• <strong className="text-white">Questions:</strong> {campaign.interviewQuestions?.length || 0} questions</li>
              <li>• <strong className="text-white">Type:</strong> AI-powered voice interview</li>
              {campaign.requiredSkills && campaign.requiredSkills.length > 0 && (
                <li>
                  • <strong className="text-white">Skills Assessed:</strong> {campaign.requiredSkills.join(", ")}
                </li>
              )}
            </ul>
          </div>

          <div className="bg-primary-200/10 border border-primary-200/30 p-4 rounded-2xl">
            <h3 className="font-semibold mb-2 text-primary-200">Before You Start:</h3>
            <ul className="space-y-1 text-sm text-gray-300">
              <li>✓ Ensure you're in a quiet environment</li>
              <li>✓ Check your microphone is working</li>
              <li>✓ Have a stable internet connection</li>
              <li>✓ Set aside uninterrupted time</li>
            </ul>
          </div>

          {invitation.scheduledStartTime && (
            <div className="bg-success-100/10 border border-success-100/30 p-4 rounded-2xl">
              <p className="text-sm text-gray-300">
                <strong className="text-success-100">Scheduled Time:</strong>{" "}
                {new Date(invitation.scheduledStartTime).toLocaleString()}
              </p>
            </div>
          )}
        </div>

        <div className="flex gap-4">
          <Button
            onClick={startInterview}
            className="flex-1 py-6 text-lg btn-primary"
          >
            Start Interview
          </Button>
        </div>

        <p className="text-xs text-gray-500 text-center mt-4">
          By starting the interview, you consent to the recording and analysis of your responses.
        </p>
      </div>
    </div>
  );
}
