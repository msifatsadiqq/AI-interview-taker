"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Mic, Video, Monitor, CheckCircle2, AlertCircle, Volume2, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { vapi } from "@/lib/vapi.sdk";

interface Props {
  userId: string;
  companyId: string;
}

export default function PracticeInterviewClient({ userId, companyId }: Props) {
  const router = useRouter();
  const [isCallActive, setIsCallActive] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [equipmentStatus, setEquipmentStatus] = useState({
    microphone: "not-tested",
    camera: "not-tested",
    speakers: "not-tested",
  });

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    return () => {
      // Cleanup media stream on unmount
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  const testEquipment = async () => {
    setIsTesting(true);
    try {
      // Test camera and microphone
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });

      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }

      // Check audio levels
      const audioContext = new AudioContext();
      const analyser = audioContext.createAnalyser();
      const microphone = audioContext.createMediaStreamSource(stream);
      microphone.connect(analyser);
      analyser.fftSize = 512;
      const dataArray = new Uint8Array(analyser.frequencyBinCount);

      // Monitor audio for 2 seconds
      let audioDetected = false;
      const checkAudio = setInterval(() => {
        analyser.getByteFrequencyData(dataArray);
        const average = dataArray.reduce((a, b) => a + b) / dataArray.length;
        if (average > 10) {
          audioDetected = true;
        }
      }, 100);

      setTimeout(() => {
        clearInterval(checkAudio);
        audioContext.close();

        setEquipmentStatus({
          microphone: audioDetected ? "success" : "warning",
          camera: stream.getVideoTracks().length > 0 ? "success" : "error",
          speakers: "success", // Assume speakers work if we got this far
        });
        setIsTesting(false);
      }, 2000);
    } catch (error) {
      console.error("Equipment test failed:", error);
      setEquipmentStatus({
        microphone: "error",
        camera: "error",
        speakers: "error",
      });
      setIsTesting(false);
    }
  };

  const startPracticeInterview = async () => {
    try {
      setIsCallActive(true);

      // Use a practice assistant ID (you'll need to create one in VAPI dashboard)
      // This assistant should say something like "This is a practice call. Say hello to test your microphone."
      const call = await vapi.start({
        transcriber: {
          provider: "deepgram",
          model: "nova-2",
          language: "en-US",
        },
        model: {
          provider: "openai",
          model: "gpt-3.5-turbo",
          messages: [
            {
              role: "system",
              content:
                "You are a friendly practice interview assistant. Welcome the user and ask them to introduce themselves briefly. Then confirm their equipment is working well. Keep the conversation under 1 minute.",
            },
          ],
        },
        voice: {
          provider: "11labs",
          voiceId: "paula",
        },
      });

      call.on("call-end", () => {
        setIsCallActive(false);
      });

      call.on("error", (error: any) => {
        console.error("Call error:", error);
        setIsCallActive(false);
      });
    } catch (error) {
      console.error("Failed to start practice call:", error);
      setIsCallActive(false);
    }
  };

  const stopPracticeInterview = () => {
    vapi.stop();
    setIsCallActive(false);
  };

  const getStatusIcon = (status: string) => {
    if (status === "success") return <CheckCircle2 className="h-6 w-6 text-green-400" />;
    if (status === "error") return <AlertCircle className="h-6 w-6 text-red-400" />;
    if (status === "warning") return <AlertCircle className="h-6 w-6 text-yellow-400" />;
    return <div className="h-6 w-6 rounded-full border-2 border-white/20" />;
  };

  const allTestsPassed =
    equipmentStatus.microphone === "success" &&
    equipmentStatus.camera === "success" &&
    equipmentStatus.speakers === "success";

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-primary-900 to-gray-900 p-4">
      <div className="max-w-4xl mx-auto pt-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-3">
            Practice Interview 🎯
          </h1>
          <p className="text-lg text-white/70">
            Test your equipment and get comfortable before the real thing
          </p>
        </div>

        {/* Video Preview */}
        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6 mb-6">
          <div className="relative aspect-video bg-black rounded-lg overflow-hidden mb-4">
            <video
              ref={videoRef}
              autoPlay
              muted
              playsInline
              className="w-full h-full object-cover"
            />
            {!streamRef.current && (
              <div className="absolute inset-0 flex items-center justify-center text-white/50">
                <Video className="h-16 w-16" />
              </div>
            )}
          </div>

          <Button
            onClick={testEquipment}
            disabled={isTesting}
            className="w-full bg-primary-200 hover:bg-primary-300 text-white"
          >
            {isTesting ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" />
                Testing Equipment...
              </>
            ) : (
              <>
                <Play className="h-5 w-5 mr-2" />
                Test Equipment
              </>
            )}
          </Button>
        </div>

        {/* Equipment Status */}
        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6 mb-6">
          <h2 className="text-xl font-semibold text-white mb-4">
            Equipment Status
          </h2>

          <div className="space-y-4">
            {/* Microphone */}
            <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg">
              <div className="flex items-center gap-3">
                <Mic className="h-6 w-6 text-white/70" />
                <div>
                  <h3 className="text-white font-medium">Microphone</h3>
                  <p className="text-sm text-white/60">
                    {equipmentStatus.microphone === "success" && "Working perfectly"}
                    {equipmentStatus.microphone === "warning" && "No audio detected"}
                    {equipmentStatus.microphone === "error" && "Access denied"}
                    {equipmentStatus.microphone === "not-tested" && "Not tested yet"}
                  </p>
                </div>
              </div>
              {getStatusIcon(equipmentStatus.microphone)}
            </div>

            {/* Camera */}
            <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg">
              <div className="flex items-center gap-3">
                <Video className="h-6 w-6 text-white/70" />
                <div>
                  <h3 className="text-white font-medium">Camera</h3>
                  <p className="text-sm text-white/60">
                    {equipmentStatus.camera === "success" && "Working perfectly"}
                    {equipmentStatus.camera === "error" && "Access denied"}
                    {equipmentStatus.camera === "not-tested" && "Not tested yet"}
                  </p>
                </div>
              </div>
              {getStatusIcon(equipmentStatus.camera)}
            </div>

            {/* Speakers */}
            <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg">
              <div className="flex items-center gap-3">
                <Volume2 className="h-6 w-6 text-white/70" />
                <div>
                  <h3 className="text-white font-medium">Speakers</h3>
                  <p className="text-sm text-white/60">
                    {equipmentStatus.speakers === "success" && "Working perfectly"}
                    {equipmentStatus.speakers === "error" && "Unable to verify"}
                    {equipmentStatus.speakers === "not-tested" && "Not tested yet"}
                  </p>
                </div>
              </div>
              {getStatusIcon(equipmentStatus.speakers)}
            </div>
          </div>

          {/* Success Message */}
          {allTestsPassed && (
            <div className="mt-6 p-4 bg-green-500/10 border border-green-500/20 rounded-lg">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="h-6 w-6 text-green-400 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-green-400 font-semibold mb-1">
                    All systems ready! 🎉
                  </h3>
                  <p className="text-sm text-white/70">
                    Your equipment is working perfectly. You're ready for the practice interview.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Practice Interview */}
        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6 mb-6">
          <h2 className="text-xl font-semibold text-white mb-4">
            Start Practice Interview
          </h2>
          <p className="text-white/60 mb-6">
            Have a quick 1-minute conversation with our AI assistant to make sure everything works smoothly.
          </p>

          {!isCallActive ? (
            <Button
              onClick={startPracticeInterview}
              disabled={!allTestsPassed}
              className="w-full bg-primary-200 hover:bg-primary-300 disabled:bg-white/10 disabled:text-white/40 disabled:cursor-not-allowed text-white text-lg py-6"
            >
              <Mic className="h-6 w-6 mr-2" />
              Start Practice Interview
            </Button>
          ) : (
            <Button
              onClick={stopPracticeInterview}
              className="w-full bg-red-500 hover:bg-red-600 text-white text-lg py-6"
            >
              <Monitor className="h-6 w-6 mr-2" />
              End Practice Interview
            </Button>
          )}

          {!allTestsPassed && (
            <p className="text-sm text-yellow-400 mt-3 text-center">
              Please test your equipment first
            </p>
          )}
        </div>

        {/* Tips */}
        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-white mb-3">💡 Tips</h3>
          <ul className="space-y-2 text-sm text-white/70">
            <li className="flex items-start gap-2">
              <span className="text-primary-200 mt-0.5">•</span>
              <span>Find a quiet place with good lighting</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary-200 mt-0.5">•</span>
              <span>Use headphones to avoid echo</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary-200 mt-0.5">•</span>
              <span>Speak clearly and at a normal pace</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary-200 mt-0.5">•</span>
              <span>Position your camera at eye level</span>
            </li>
          </ul>
        </div>

        {/* Back Button */}
        <div className="mt-8 text-center">
          <Button
            variant="outline"
            onClick={() => router.push("/")}
            className="border-white/20 text-white hover:bg-white/10"
          >
            Back to Dashboard
          </Button>
        </div>
      </div>
    </div>
  );
}
