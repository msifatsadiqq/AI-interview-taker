'use client';

import { useState, useEffect } from 'react';
import Agent from '@/components/Agent';
import SecurityGuidelines, { ConsentData } from '@/components/SecurityGuidelines';
import WebcamProctor from '@/components/WebcamProctor';
import useProctoring from '@/hooks/useProctoring';
import useInterviewRecorder from '@/hooks/useInterviewRecorder';
import { logProctoringViolation, createProctoringSession, uploadRecording, endProctoringSession } from '@/lib/actions/proctoring.action';
import { ViolationType } from '@/types';
import { InterviewHeader } from '@/components/InterviewHeader';
import { db } from '@/firebase/admin';

interface InterviewWithProctoringProps {
  interviewId: string;
  userName: string;
  userId: string;
  questions: string[];
  coverImage: string;
  role: string;
  type: string;
  techStack: string[];
  candidateEmail: string;
}

export default function InterviewWithProctoring({
  interviewId,
  userName,
  userId,
  questions,
  coverImage,
  role,
  type,
  techStack,
  candidateEmail,
}: InterviewWithProctoringProps) {
  const [guidelinesAccepted, setGuidelinesAccepted] = useState(false);
  const [interviewStarted, setInterviewStarted] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);

  // Proctoring configuration
  const proctoringConfig = {
    enableWebcam: true,
    enableRecording: true,
    requireFullscreen: true,
    blockCopyPaste: true,
    detectTabSwitch: true,
    enableFaceDetection: false, // Set to true with TensorFlow.js
  };

  // Handle violations
  const handleViolation = async (type: ViolationType, description: string, evidenceUrl?: string) => {
    console.warn(`[VIOLATION] ${type}: ${description}`);
    
    await logProctoringViolation(
      interviewId,
      candidateEmail,
      type,
      description,
      evidenceUrl
    );
  };

  // Proctoring hook
  const { isFullscreen, violations, requestFullscreen } = useProctoring({
    interviewId,
    candidateEmail,
    onViolation: handleViolation,
    config: proctoringConfig,
  });

  // Recording hook
  const { isRecording, recordingDuration, startRecording, stopRecording } = useInterviewRecorder({
    interviewId,
    onRecordingComplete: async (blob) => {
      console.log('Recording complete:', blob.size, 'bytes');
      const result = await uploadRecording(interviewId, blob);
      if (result.success && result.url) {
        await endProctoringSession(interviewId, result.url);
      }
    },
  });

  // Start interview after guidelines with consent data
  const handleAcceptGuidelines = async (consentData: ConsentData) => {
    setGuidelinesAccepted(true);

    // Request fullscreen
    if (proctoringConfig.requireFullscreen) {
      await requestFullscreen();
    }

    // Start recording
    if (proctoringConfig.enableRecording) {
      await startRecording();
    }

    // Create proctoring session with consent data
    const result = await createProctoringSession(
      interviewId,
      candidateEmail,
      consentData.consentUserAgent,
      proctoringConfig.enableWebcam,
      consentData // Pass consent data to be saved
    );

    if (result.success) {
      setSessionId(result.sessionId!);
      setInterviewStarted(true);
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (isRecording) {
        stopRecording();
      }
    };
  }, [isRecording, stopRecording]);

  // Show security guidelines first
  if (!guidelinesAccepted) {
    return (
      <SecurityGuidelines
        onAccept={handleAcceptGuidelines}
        requireWebcam={proctoringConfig.enableWebcam}
        requireRecording={proctoringConfig.enableRecording}
      />
    );
  }

  // Show interview with proctoring
  return (
    <div className="relative min-h-screen">
      {/* Interview Header */}
      <InterviewHeader
        coverImage={coverImage}
        role={role}
        type={type}
        techStack={techStack}
      />

      {/* Main Interview Interface */}
      <Agent
        userName={userName}
        userId={userId}
        interviewId={interviewId}
        type="interview"
        questions={questions}
        isCandidateInterview={true}
      />

      {/* Webcam Monitor */}
      {proctoringConfig.enableWebcam && (
        <WebcamProctor
          interviewId={interviewId}
          onViolation={handleViolation}
          enableFaceDetection={proctoringConfig.enableFaceDetection}
        />
      )}

      {/* Recording Indicator */}
      {isRecording && (
        <div className="fixed top-4 right-4 bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-2 z-50">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse" />
            <span className="text-sm text-white">
              Recording: {Math.floor(recordingDuration / 60)}:{(recordingDuration % 60).toString().padStart(2, '0')}
            </span>
          </div>
        </div>
      )}

      {/* Fullscreen Warning */}
      {!isFullscreen && proctoringConfig.requireFullscreen && (
        <div className="fixed top-20 right-4 bg-yellow-500/10 border border-yellow-500/30 rounded-lg px-4 py-2 z-50">
          <p className="text-sm text-yellow-400">⚠️ Please return to fullscreen mode</p>
        </div>
      )}

      {/* Violation Count */}
      {violations.length > 0 && (
        <div className="fixed bottom-4 left-4 bg-orange-500/10 border border-orange-500/30 rounded-lg px-4 py-2 z-50">
          <p className="text-sm text-orange-400">
            Violations: {violations.length}
          </p>
        </div>
      )}
    </div>
  );
}
