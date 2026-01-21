'use client';

import { useEffect, useRef, useState } from 'react';
import { Camera, CameraOff, AlertTriangle } from 'lucide-react';
import { ViolationType } from '@/types';

interface WebcamProctorProps {
  interviewId: string;
  onViolation: (type: ViolationType, description: string, evidenceUrl?: string) => void;
  enableFaceDetection?: boolean;
}

export default function WebcamProctor({
  interviewId,
  onViolation,
  enableFaceDetection = false,
}: WebcamProctorProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [faceCount, setFaceCount] = useState<number>(0);
  const detectionInterval = useRef<NodeJS.Timeout | null>(null);
  const isInitialized = useRef(false);

  // Initialize Webcam - only runs once on mount
  useEffect(() => {
    // Prevent multiple initializations
    if (isInitialized.current) return;
    isInitialized.current = true;

    let mediaStream: MediaStream | null = null;

    async function initWebcam() {
      try {
        mediaStream = await navigator.mediaDevices.getUserMedia({
          video: { width: 640, height: 480, facingMode: 'user' },
          audio: false,
        });

        setStream(mediaStream);

        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
        }
      } catch (err) {
        console.error('Webcam error:', err);
        setError('Failed to access webcam. Please grant camera permissions.');
        onViolation('no_face_detected', 'Webcam access denied or unavailable');
      }
    }

    initWebcam();

    return () => {
      // Cleanup - stop all webcam tracks
      if (mediaStream) {
        mediaStream.getTracks().forEach((track) => {
          track.stop();
          console.log(`Stopped webcam track: ${track.kind}`);
        });
      }
      if (detectionInterval.current) {
        clearInterval(detectionInterval.current);
      }
    };
  }, []); // Empty dependency array - only run once on mount

  // Basic Face Detection (Placeholder - would use TensorFlow.js in production)
  useEffect(() => {
    if (!enableFaceDetection || !videoRef.current || !canvasRef.current) return;

    // In production, use @tensorflow/tfjs and @tensorflow-models/face-detection
    // For now, we'll do a simple brightness/motion detection

    detectionInterval.current = setInterval(() => {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      if (!video || !canvas) return;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

      // Simple detection: check if there's significant pixel data
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const brightness = calculateBrightness(imageData.data);

      if (brightness < 20) {
        // Too dark - no face visible
        onViolation('no_face_detected', 'No face detected in webcam feed');
        setFaceCount(0);
      } else {
        setFaceCount(1); // Assume one face present
      }
    }, 5000); // Check every 5 seconds

    return () => {
      if (detectionInterval.current) {
        clearInterval(detectionInterval.current);
      }
    };
  }, [enableFaceDetection, onViolation]);

  // Helper: Calculate average brightness
  const calculateBrightness = (data: Uint8ClampedArray): number => {
    let sum = 0;
    for (let i = 0; i < data.length; i += 4) {
      sum += (data[i] + data[i + 1] + data[i + 2]) / 3;
    }
    return sum / (data.length / 4);
  };

  if (error) {
    return (
      <div className="fixed bottom-4 right-4 bg-red-500/10 border border-red-500/30 rounded-lg p-4 max-w-sm">
        <div className="flex items-center gap-3">
          <CameraOff className="w-6 h-6 text-red-500" />
          <div>
            <p className="text-sm font-medium text-red-400">Webcam Error</p>
            <p className="text-xs text-gray-400 mt-1">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {/* Live Video Preview */}
      <div className="relative bg-black rounded-lg overflow-hidden shadow-2xl border border-white/10">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="w-48 h-36 object-cover"
        />
        <canvas ref={canvasRef} className="hidden" />
        
        {/* Status Overlay */}
        <div className="absolute top-2 right-2 flex items-center gap-2 bg-black/50 backdrop-blur-sm rounded-full px-3 py-1">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
          <span className="text-xs text-white">Live</span>
        </div>

        {/* Face Count Indicator */}
        {enableFaceDetection && (
          <div className="absolute bottom-2 left-2 bg-black/50 backdrop-blur-sm rounded-full px-3 py-1">
            <div className="flex items-center gap-2">
              <Camera className="w-3 h-3 text-white" />
              <span className="text-xs text-white">
                {faceCount === 0 ? 'No face' : faceCount === 1 ? '1 face' : `${faceCount} faces`}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Warning if multiple faces */}
      {faceCount > 1 && (
        <div className="mt-2 bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-2">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-yellow-500" />
            <p className="text-xs text-yellow-400">Multiple people detected</p>
          </div>
        </div>
      )}
    </div>
  );
}
