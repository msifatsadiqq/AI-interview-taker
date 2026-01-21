'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Shield, Camera, Monitor, Mic, AlertTriangle } from 'lucide-react';

interface SecurityGuidelinesProps {
  onAccept: (consentData: ConsentData) => void;
  requireWebcam: boolean;
  requireRecording: boolean;
}

export interface ConsentData {
  consentGiven: boolean;
  consentTimestamp: string;
  consentIpAddress?: string;
  consentUserAgent: string;
  acknowledgedGuidelines: string[];
}

export default function SecurityGuidelines({
  onAccept,
  requireWebcam,
  requireRecording,
}: SecurityGuidelinesProps) {
  const [acknowledged, setAcknowledged] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const guidelines = [
    {
      icon: <Monitor className="w-6 h-6" />,
      title: 'Stay in Full Screen',
      description: 'You must remain in fullscreen mode. Exiting will be flagged as a violation.',
      severity: 'high',
      id: 'fullscreen',
    },
    {
      icon: <AlertTriangle className="w-6 h-6" />,
      title: 'No Tab Switching',
      description: 'Do not switch tabs or windows during the interview. All switches are tracked.',
      severity: 'high',
      id: 'no-tab-switch',
    },
    {
      icon: <Camera className="w-6 h-6" />,
      title: 'Face the Camera',
      description: requireWebcam 
        ? 'Keep your face visible and centered. Multiple people will be detected.'
        : 'Webcam monitoring is optional but recommended.',
      severity: requireWebcam ? 'high' : 'medium',
      id: 'webcam',
    },
    {
      icon: <Mic className="w-6 h-6" />,
      title: 'Use Same Hardware',
      description: 'Do not change your microphone or camera during the interview.',
      severity: 'medium',
      id: 'hardware-consistency',
    },
    {
      icon: <Shield className="w-6 h-6" />,
      title: 'No External Help',
      description: 'Do not use phones, notes, or get help from others. This is a solo assessment.',
      severity: 'critical',
      id: 'no-external-help',
    },
  ];

  if (requireRecording) {
    guidelines.push({
      icon: <Monitor className="w-6 h-6" />,
      title: 'Interview Recording',
      description: 'This interview will be recorded (screen + audio) for review by HR.',
      severity: 'high' as const,
      id: 'recording',
    });
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'text-red-500';
      case 'high': return 'text-orange-500';
      case 'medium': return 'text-yellow-500';
      default: return 'text-gray-400';
    }
  };

  const handleAcceptGuidelines = async () => {
    if (!acknowledged || isSubmitting) return;

    setIsSubmitting(true);

    try {
      // Get user's IP address for consent record
      let ipAddress: string | undefined;
      try {
        const ipResponse = await fetch('https://api.ipify.org?format=json');
        const ipData = await ipResponse.json();
        ipAddress = ipData.ip;
      } catch (error) {
        console.warn('Failed to get IP address:', error);
        // Continue without IP - not critical
      }

      // Prepare consent data
      const consentData: ConsentData = {
        consentGiven: true,
        consentTimestamp: new Date().toISOString(),
        consentIpAddress: ipAddress,
        consentUserAgent: navigator.userAgent,
        acknowledgedGuidelines: guidelines.map(g => g.id),
      };

      // Call parent handler with consent data
      onAccept(consentData);
    } catch (error) {
      console.error('Error handling consent:', error);
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#1A1C20] to-[#08090D] text-white p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-primary/10 rounded-full mb-6">
            <Shield className="w-10 h-10 text-primary" />
          </div>
          <h1 className="text-4xl font-bold mb-4">Security Guidelines</h1>
          <p className="text-gray-400 text-lg">
            Please read carefully before starting your interview
          </p>
        </div>

        {/* Guidelines Grid */}
        <div className="grid gap-6 mb-8">
          {guidelines.map((guideline, index) => (
            <div
              key={index}
              className="bg-white/5 border border-white/10 rounded-lg p-6 hover:bg-white/10 transition-colors"
            >
              <div className="flex items-start gap-4">
                <div className={`${getSeverityColor(guideline.severity)}`}>
                  {guideline.icon}
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold mb-2">
                    {guideline.title}
                  </h3>
                  <p className="text-gray-400">{guideline.description}</p>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-medium ${
                    getSeverityColor(guideline.severity)
                  } bg-white/5`}
                >
                  {guideline.severity.toUpperCase()}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Warning Box */}
        <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-6 mb-8">
          <div className="flex items-start gap-4">
            <AlertTriangle className="w-6 h-6 text-red-500 flex-shrink-0" />
            <div>
              <h3 className="text-lg font-semibold text-red-400 mb-2">
                Important Warning
              </h3>
              <p className="text-gray-300">
                Violations will be logged and reviewed by HR. Multiple violations may result in
                automatic termination of the interview and disqualification from the hiring process.
              </p>
            </div>
          </div>
        </div>

        {/* Acknowledgment Checkbox */}
        <div className="bg-white/5 border border-white/10 rounded-lg p-6 mb-8">
          <label className="flex items-start gap-4 cursor-pointer">
            <input
              type="checkbox"
              checked={acknowledged}
              onChange={(e) => setAcknowledged(e.target.checked)}
              className="mt-1 w-5 h-5 rounded border-gray-600 text-primary focus:ring-primary"
            />
            <span className="text-gray-300">
              I have read and understood all security guidelines. I acknowledge that this interview
              will be monitored and any suspicious behavior will be reported. I agree to follow all
              rules and understand that violations may lead to disqualification.
            </span>
          </label>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4 justify-center">
          <Button
            onClick={handleAcceptGuidelines}
            disabled={!acknowledged || isSubmitting}
            className="px-8 py-6 text-lg"
            size="lg"
          >
            {isSubmitting ? 'Processing...' : 'I Agree - Start Interview'}
          </Button>
        </div>

        <p className="text-center text-gray-500 text-sm mt-8">
          By proceeding, you consent to monitoring and recording of this interview session.
          Your consent, including timestamp and IP address, will be recorded for legal compliance.
        </p>
      </div>
    </div>
  );
}
