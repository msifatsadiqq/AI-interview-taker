'use client';

import { useEffect, useRef, useState } from 'react';
import { ViolationType } from '@/types';

interface ProctoringHookProps {
  interviewId: string;
  candidateEmail: string;
  onViolation: (type: ViolationType, description: string) => void;
  config: {
    detectTabSwitch: boolean;
    requireFullscreen: boolean;
    blockCopyPaste: boolean;
  };
}

export default function useProctoring({
  interviewId,
  candidateEmail,
  onViolation,
  config,
}: ProctoringHookProps) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [violations, setViolations] = useState<ViolationType[]>([]);
  const tabSwitchStartTime = useRef<number | null>(null);

  // Tab Switching Detection
  useEffect(() => {
    if (!config.detectTabSwitch) return;

    const handleVisibilityChange = () => {
      if (document.hidden) {
        // User switched tab or minimized window
        tabSwitchStartTime.current = Date.now();
        onViolation('tab_switch', 'Candidate switched away from the interview tab');
        setViolations((prev) => [...prev, 'tab_switch']);
      } else if (tabSwitchStartTime.current) {
        // User returned
        const duration = Math.round((Date.now() - tabSwitchStartTime.current) / 1000);
        console.log(`Tab was inactive for ${duration} seconds`);
        tabSwitchStartTime.current = null;
      }
    };

    const handleBlur = () => {
      console.log('Window lost focus');
      onViolation('tab_switch', 'Browser window lost focus');
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleBlur);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleBlur);
    };
  }, [config.detectTabSwitch, onViolation]);

  // Fullscreen Enforcement
  useEffect(() => {
    if (!config.requireFullscreen) return;

    const handleFullscreenChange = () => {
      const isNowFullscreen = !!document.fullscreenElement;
      setIsFullscreen(isNowFullscreen);

      if (!isNowFullscreen && violations.length > 0) {
        // User exited fullscreen during interview
        onViolation('fullscreen_exit', 'Candidate exited fullscreen mode');
        setViolations((prev) => [...prev, 'fullscreen_exit']);
      }
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, [config.requireFullscreen, onViolation, violations.length]);

  // Copy-Paste Prevention
  useEffect(() => {
    if (!config.blockCopyPaste) return;

    const handleCopy = (e: ClipboardEvent) => {
      e.preventDefault();
      onViolation('copy_attempt', 'Candidate attempted to copy text');
      setViolations((prev) => [...prev, 'copy_attempt']);
    };

    const handlePaste = (e: ClipboardEvent) => {
      e.preventDefault();
      onViolation('paste_attempt', 'Candidate attempted to paste text');
      setViolations((prev) => [...prev, 'paste_attempt']);
    };

    const handleCut = (e: ClipboardEvent) => {
      e.preventDefault();
      onViolation('copy_attempt', 'Candidate attempted to cut text');
    };

    document.addEventListener('copy', handleCopy);
    document.addEventListener('paste', handlePaste);
    document.addEventListener('cut', handleCut);

    return () => {
      document.removeEventListener('copy', handleCopy);
      document.removeEventListener('paste', handlePaste);
      document.removeEventListener('cut', handleCut);
    };
  }, [config.blockCopyPaste, onViolation]);

  // Request Fullscreen
  const requestFullscreen = async () => {
    try {
      await document.documentElement.requestFullscreen();
      setIsFullscreen(true);
    } catch (error) {
      console.error('Failed to enter fullscreen:', error);
    }
  };

  // Exit Fullscreen
  const exitFullscreen = async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
      setIsFullscreen(false);
    } catch (error) {
      console.error('Failed to exit fullscreen:', error);
    }
  };

  return {
    isFullscreen,
    violations,
    requestFullscreen,
    exitFullscreen,
  };
}
