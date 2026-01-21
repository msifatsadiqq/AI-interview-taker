'use client';

import { useRef, useState, useCallback } from 'react';

interface RecorderHookProps {
  interviewId: string;
  onRecordingComplete: (blob: Blob) => void;
}

export default function useInterviewRecorder({
  interviewId,
  onRecordingComplete,
}: RecorderHookProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const durationInterval = useRef<NodeJS.Timeout | null>(null);
  const streamsRef = useRef<MediaStream[]>([]);

  const startRecording = useCallback(async () => {
    try {
      // Request screen + audio capture
      const displayStream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: true,
      });

      // Optionally, also capture microphone
      const audioStream = await navigator.mediaDevices.getUserMedia({
        audio: true,
      });

      // Store streams for cleanup
      streamsRef.current = [displayStream, audioStream];

      // Combine streams
      const combinedStream = new MediaStream([
        ...displayStream.getVideoTracks(),
        ...audioStream.getAudioTracks(),
      ]);

      const mediaRecorder = new MediaRecorder(combinedStream, {
        mimeType: 'video/webm;codecs=vp9',
      });

      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'video/webm' });
        onRecordingComplete(blob);
        
        // Stop all tracks
        combinedStream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorder.start(1000); // Capture every 1 second
      setIsRecording(true);

      // Track duration
      durationInterval.current = setInterval(() => {
        setRecordingDuration((prev) => prev + 1);
      }, 1000);
    } catch (error) {
      console.error('Failed to start recording:', error);
      alert('Screen recording is required for this interview. Please grant permissions.');
    }
  }, [onRecordingComplete]);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);

      if (durationInterval.current) {
        clearInterval(durationInterval.current);
      }

      // Stop all media streams
      streamsRef.current.forEach(stream => {
        stream.getTracks().forEach(track => {
          track.stop();
          console.log(`Stopped track: ${track.kind}`);
        });
      });
      streamsRef.current = [];
    }
  }, [isRecording]);

  return {
    isRecording,
    recordingDuration,
    startRecording,
    stopRecording,
  };
}
