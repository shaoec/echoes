"use client";

import { useState, useEffect, useRef, useCallback, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import type { Relationship, Language, ThemeId } from "@/types/echo";
import { LANGUAGES } from "@/config/languages";
import { THEMES } from "@/config/themes";

export default function CreatePage() {
  return (
    <Suspense fallback={<div className="h-screen bg-[#080510]" />}>
      <CreateInner />
    </Suspense>
  );
}

/** Compress an image to max dimension and JPEG quality to speed up Stork processing */
async function compressImage(file: File, maxDim: number, quality: number): Promise<File> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      let { width, height } = img;
      if (width <= maxDim && height <= maxDim && file.size < 500_000) {
        // Already small enough
        resolve(file);
        return;
      }
      // Scale down
      if (width > height) {
        if (width > maxDim) { height = Math.round(height * maxDim / width); width = maxDim; }
      } else {
        if (height > maxDim) { width = Math.round(width * maxDim / height); height = maxDim; }
      }
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      canvas.getContext("2d")!.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          if (blob) resolve(new File([blob], "photo.jpg", { type: "image/jpeg" }));
          else resolve(file); // fallback to original
        },
        "image/jpeg",
        quality
      );
    };
    img.onerror = () => resolve(file); // fallback to original
    img.src = URL.createObjectURL(file);
  });
}

/* ═══════════════ CAMERA MODAL ═══════════════ */
function CameraModal({ onCapture, onClose }: { onCapture: (file: File) => void; onClose: () => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: "environment", width: 1280, height: 960 } })
      .then((stream) => {
        if (cancelled) { stream.getTracks().forEach((t) => t.stop()); return; }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play();
        }
        setReady(true);
      })
      .catch(() => setError("Camera access denied. Please allow camera permissions."));
    return () => {
      cancelled = true;
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const capture = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement("canvas");
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    canvas.getContext("2d")!.drawImage(videoRef.current, 0, 0);
    canvas.toBlob((blob) => {
      if (blob) {
        const file = new File([blob], "camera-photo.jpg", { type: "image/jpeg" });
        onCapture(file);
      }
    }, "image/jpeg", 0.9);
    streamRef.current?.getTracks().forEach((t) => t.stop());
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-6"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="bg-[#0e0a18] rounded-2xl border border-[#2a1f3d] overflow-hidden max-w-md w-full"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-4 border-b border-[#2a1f3d] flex items-center justify-between">
          <span className="text-sm font-semibold text-gray-200">📷 Capture Photo</span>
          <button onClick={onClose} className="text-gray-600 hover:text-gray-400 text-lg">✕</button>
        </div>
        <div className="relative aspect-[4/3] bg-black">
          {error ? (
            <div className="absolute inset-0 flex items-center justify-center text-sm text-red-400 px-6 text-center">{error}</div>
          ) : (
            <video ref={videoRef} className="w-full h-full object-cover" muted playsInline />
          )}
        </div>
        <div className="p-4 flex justify-center">
          <button
            onClick={capture}
            disabled={!ready}
            className="w-16 h-16 rounded-full bg-white hover:bg-gray-200 disabled:bg-gray-700 transition-colors flex items-center justify-center"
          >
            <div className="w-14 h-14 rounded-full border-4 border-[#0e0a18]" />
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ═══════════════ VOICE RECORDER MODAL ═══════════════ */
const MAX_RECORD_SECONDS = 15;

function RecorderModal({ onRecorded, onClose }: { onRecorded: (blob: Blob, name: string) => void; onClose: () => void }) {
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const stopRecording = useCallback(() => {
    mediaRecorderRef.current?.stop();
    if (timerRef.current) clearInterval(timerRef.current);
    setRecording(false);
  }, []);

  const startRecording = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];
      const mr = new MediaRecorder(stream, { mimeType: "audio/webm" });
      mediaRecorderRef.current = mr;
      mr.ondataavailable = (e) => { if (e.data.size > 0) chunksRef.current.push(e.data); };
      mr.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        onRecorded(blob, `recording-${Date.now()}.webm`);
        stream.getTracks().forEach((t) => t.stop());
      };
      mr.start(100);
      setRecording(true);
      setSeconds(0);
      timerRef.current = setInterval(() => setSeconds((s) => s + 1), 1000);
    } catch {
      setError("Microphone access denied. Please allow microphone permissions.");
    }
  }, [onRecorded]);

  // Auto-stop at 15 seconds
  useEffect(() => {
    if (recording && seconds >= MAX_RECORD_SECONDS) {
      stopRecording();
    }
  }, [recording, seconds, stopRecording]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const fmtTime = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-6"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="bg-[#0e0a18] rounded-2xl border border-[#2a1f3d] overflow-hidden max-w-sm w-full"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-4 border-b border-[#2a1f3d] flex items-center justify-between">
          <span className="text-sm font-semibold text-gray-200">🎤 Record Voice</span>
          <button onClick={onClose} className="text-gray-600 hover:text-gray-400 text-lg">✕</button>
        </div>
        <div className="p-8 text-center">
          {error ? (
            <p className="text-sm text-red-400">{error}</p>
          ) : (
            <>
              {/* Timer */}
              <div className="text-4xl font-mono text-gray-200 mb-1">{fmtTime(seconds)}</div>
              <div className="w-48 h-1.5 bg-[#2a1f3d] rounded-full mx-auto mb-1 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-1000 ease-linear"
                  style={{
                    width: `${Math.min((seconds / MAX_RECORD_SECONDS) * 100, 100)}%`,
                    backgroundColor: seconds >= MAX_RECORD_SECONDS - 3 ? "#ef4444" : "#a855f7",
                  }}
                />
              </div>
              <p className="text-xs text-gray-600 mb-6">
                {recording
                  ? seconds >= MAX_RECORD_SECONDS - 3
                    ? `Stopping in ${MAX_RECORD_SECONDS - seconds}s...`
                    : `Recording... ${MAX_RECORD_SECONDS - seconds}s left`
                  : `Tap to start (max ${MAX_RECORD_SECONDS}s)`}
              </p>

              {/* Visualizer pulse */}
              {recording && (
                <div className="flex justify-center gap-1 mb-6">
                  {Array.from({ length: 12 }).map((_, i) => (
                    <div
                      key={i}
                      className="w-1 bg-purple-500 rounded-full"
                      style={{
                        height: `${12 + Math.random() * 24}px`,
                        animation: `pulse 0.5s ease-in-out ${i * 0.05}s infinite alternate`,
                      }}
                    />
                  ))}
                </div>
              )}

              {/* Record button */}
              <button
                onClick={recording ? stopRecording : startRecording}
                className={`w-20 h-20 rounded-full mx-auto flex items-center justify-center transition-all ${
                  recording
                    ? "bg-red-500 hover:bg-red-400 shadow-lg shadow-red-500/30"
                    : "bg-purple-600 hover:bg-purple-500 shadow-lg shadow-purple-500/30"
                }`}
              >
                {recording ? (
                  <div className="w-6 h-6 rounded-sm bg-white" />
                ) : (
                  <div className="w-6 h-6 rounded-full bg-white" />
                )}
              </button>
              <p className="text-[11px] text-gray-700 mt-4">
                {recording ? "Tap to stop" : "Tap to record"}
              </p>
            </>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ═══════════════ UPLOAD PICKER DROPDOWN ═══════════════ */
function UploadPicker({
  type,
  onCaptureClick,
  onFileSelected,
  hasFile,
  fileName,
  isOpen,
  onToggle,
}: {
  type: "photo" | "voice";
  onCaptureClick: () => void;
  onFileSelected: (file: File) => void;
  hasFile: boolean;
  fileName: string;
  isOpen: boolean;
  onToggle: () => void;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const icon = type === "photo" ? "📷" : "🎤";
  const labelText = type === "photo" ? "Photo" : "Voice (up to 15s)";
  const accept = type === "photo" ? "image/*" : "audio/*,video/*";

  // Close on outside click
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) onToggle();
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [isOpen, onToggle]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;

    // Size limits: photo 5MB, voice 5MB
    const maxSize = type === "photo" ? 5 * 1024 * 1024 : 5 * 1024 * 1024;
    if (f.size > maxSize) {
      alert(type === "photo"
        ? "Photo must be under 5MB. A clear portrait works best."
        : "Audio file must be under 5MB. A 10-15 second clip works best.");
      e.target.value = "";
      return;
    }

    onFileSelected(f);
    // Reset so the same file can be re-selected
    e.target.value = "";
  };

  const dropdown = (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          className="absolute top-full left-0 right-0 mt-1 z-20 bg-[#160f24] border border-[#2a1f3d] rounded-xl overflow-hidden shadow-xl"
        >
          {/* Upload option: invisible file input covers the entire row — user clicks it directly */}
          <div className="relative w-full px-3 py-2.5 text-xs text-gray-300 hover:bg-purple-500/10 text-left flex items-center gap-2 cursor-pointer">
            📁 Upload {type === "photo" ? "Photo" : "Audio File"}
            <input
              type="file"
              accept={accept}
              onChange={handleFileChange}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
          </div>
          <button
            type="button"
            onClick={() => { onCaptureClick(); onToggle(); }}
            className="w-full px-3 py-2.5 text-xs text-gray-300 hover:bg-purple-500/10 text-left flex items-center gap-2 border-t border-[#2a1f3d]"
          >
            {type === "photo" ? "📸 Take Photo" : "⏺️ Record Voice"}
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );

  if (hasFile) {
    return (
      <div ref={wrapRef} className="relative">
        <div
          role="button"
          tabIndex={0}
          onClick={onToggle}
          onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") onToggle(); }}
          className="rounded-xl border-2 border-dashed p-4 text-center transition-all border-green-500/30 bg-green-500/5 cursor-pointer hover:border-green-400/50"
        >
          <div className="text-2xl mb-1">✅</div>
          <p className="text-xs text-green-400">{fileName.slice(0, 20)}</p>
          <p className="text-[11px] text-gray-700 mt-1">tap to change</p>
        </div>
        {dropdown}
      </div>
    );
  }

  return (
    <div ref={wrapRef} className="relative">
      <div
        role="button"
        tabIndex={0}
        onClick={onToggle}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") onToggle(); }}
        className="w-full rounded-xl border-2 border-dashed p-4 text-center transition-all hover:border-purple-500/40 cursor-pointer border-[#2a1f3d] bg-[#0e0a18]"
      >
        <div className="text-2xl mb-1">{icon}</div>
        <p className="text-xs text-gray-500">{labelText}</p>
        <p className="text-[11px] text-gray-700 mt-0.5">upload or {type === "photo" ? "camera" : "record"}</p>
      </div>
      {dropdown}
    </div>
  );
}

/* ═══════════════ MAIN CREATE PAGE ═══════════════ */
function CreateInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [consent, setConsent] = useState(false);

  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [voiceBlob, setVoiceBlob] = useState<Blob | null>(null);
  const [voiceName, setVoiceName] = useState("");
  const [name, setName] = useState("");
  const [relationship, setRelationship] = useState<Relationship>("parent");
  const [language, setLanguage] = useState<Language>("en");
  const [memories, setMemories] = useState("");
  const [themeId, setThemeId] = useState<ThemeId>("wedding");

  // Modal states
  const [showCamera, setShowCamera] = useState(false);
  const [showRecorder, setShowRecorder] = useState(false);
  // Which picker dropdown is open: null, "photo", or "voice" — only one at a time
  const [openPicker, setOpenPicker] = useState<"photo" | "voice" | null>(null);

  useEffect(() => {
    const t = searchParams.get("theme");
    if (t) setThemeId(t as ThemeId);
  }, [searchParams]);

  const canCreate = photoFile && voiceBlob && name.trim().length > 0 && consent;
  const activeTheme = THEMES.find((t) => t.id === themeId);
  const ac = activeTheme?.accentColor || "#c084fc";

  const handlePhotoCapture = (file: File) => {
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
    setShowCamera(false);
  };

  const handleVoiceRecorded = useCallback((blob: Blob, recordingName: string) => {
    setVoiceBlob(blob);
    setVoiceName(recordingName);
    setShowRecorder(false);
  }, []);

  const handleCreate = async () => {
    if (!canCreate) return;
    setIsGenerating(true);
    setError(null);
    try {
      setProgress("Writing their message...");
      const msgRes = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, relationship, language, memories, themeId }),
      });
      if (!msgRes.ok)
        throw new Error((await msgRes.json().catch(() => ({}))).error || "We couldn't write the message. Please try again.");
      const msgData = await msgRes.json();

      setProgress("Cloning their voice...");
      const cloneForm = new FormData();
      cloneForm.append("voice", voiceBlob!);
      cloneForm.append("name", name);
      const cloneRes = await fetch("/api/voice/clone", { method: "POST", body: cloneForm });
      if (!cloneRes.ok)
        throw new Error((await cloneRes.json().catch(() => ({}))).error || "Voice cloning failed. The voice sample may be too short or unclear.");
      const cloneData = await cloneRes.json();

      setProgress("Making them speak...");
      const speakRes = await fetch("/api/voice/speak", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: msgData.text, voiceId: cloneData.voiceId }),
      });
      if (!speakRes.ok)
        throw new Error((await speakRes.json().catch(() => ({}))).error || "Speech generation failed. Voice credits may be exhausted.");
      const audioBlob = await speakRes.blob();

      // Compress photo before sending to Stork (max 1200px, JPEG 0.85 quality)
      setProgress("Bringing them to life...");
      const compressedPhoto = await compressImage(photoFile!, 1200, 0.85);

      // Rotate progress messages so user doesn't stare at the same text
      const videoMessages = [
        "Bringing them to life...",
        "Animating their face...",
        "Syncing lips to voice...",
        "Almost there — adding final touches...",
      ];
      let msgIndex = 0;
      const progressTimer = setInterval(() => {
        msgIndex = Math.min(msgIndex + 1, videoMessages.length - 1);
        setProgress(videoMessages[msgIndex]);
      }, 15000);

      let videoUrl: string | null = null;
      let videoFallback = false;
      try {
        const videoForm = new FormData();
        videoForm.append("photo", compressedPhoto);
        videoForm.append("audio", audioBlob);
        const videoRes = await fetch("/api/video/generate", { method: "POST", body: videoForm });
        if (videoRes.ok) {
          const videoData = await videoRes.json();
          if (videoData.videoUrl) videoUrl = videoData.videoUrl;
          else videoFallback = true;
        } else {
          videoFallback = true;
        }
      } catch {
        videoFallback = true;
        console.warn("Video generation failed, falling back to audio-only");
      }
      clearInterval(progressTimer);

      // Convert audio blob to base64 data URL so it survives page navigation
      const audioDataUrl = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.readAsDataURL(audioBlob);
      });

      sessionStorage.setItem(
        "echo-result",
        JSON.stringify({ name, message: msgData.text, themeId, photoUrl: photoPreview, videoUrl, videoFallback })
      );
      sessionStorage.setItem("echo-audio-url", audioDataUrl);
      router.push("/result");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setIsGenerating(false);
    }
  };

  return (
    <>
      {/* Modals */}
      <AnimatePresence>
        {showCamera && (
          <CameraModal onCapture={handlePhotoCapture} onClose={() => setShowCamera(false)} />
        )}
        {showRecorder && (
          <RecorderModal onRecorded={handleVoiceRecorded} onClose={() => setShowRecorder(false)} />
        )}
      </AnimatePresence>

      <div className="h-screen w-screen overflow-hidden bg-[#080510] flex">
        {/* LEFT PANEL — Atmospheric sidebar with preview */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="hidden lg:flex w-[340px] flex-shrink-0 flex-col items-center justify-center relative overflow-hidden"
          style={{
            background: `linear-gradient(180deg, ${ac}15 0%, #0c0818 35%, #080510 100%)`,
            borderRight: `1px solid ${ac}18`,
          }}
        >
          {/* Top glow */}
          <div className="absolute top-0 left-0 right-0 h-60" style={{
            background: `radial-gradient(ellipse at 50% 0%, ${ac}20 0%, transparent 70%)`,
          }} />
          {/* Bottom glow */}
          <div className="absolute bottom-0 left-0 right-0 h-40" style={{
            background: `radial-gradient(ellipse at 50% 100%, ${ac}08 0%, transparent 70%)`,
          }} />
          {/* Floating orbs */}
          <motion.div
            className="absolute w-32 h-32 rounded-full opacity-10"
            style={{ background: ac, filter: "blur(60px)", top: "15%", left: "10%" }}
            animate={{ y: [0, -20, 0], x: [0, 10, 0] }}
            transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.div
            className="absolute w-24 h-24 rounded-full opacity-10"
            style={{ background: ac, filter: "blur(50px)", bottom: "25%", right: "5%" }}
            animate={{ y: [0, 15, 0], x: [0, -8, 0] }}
            transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
          />

          {/* Photo frame */}
          <div className="relative z-10 mb-5">
            <motion.div
              className="absolute -inset-2 rounded-2xl"
              style={{ boxShadow: `0 0 40px ${ac}15` }}
              animate={{ boxShadow: [`0 0 30px ${ac}10`, `0 0 50px ${ac}20`, `0 0 30px ${ac}10`] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            />
            <div
              className="relative w-48 h-48 rounded-2xl overflow-hidden"
              style={{
                border: `2px solid ${ac}30`,
                boxShadow: `inset 0 0 30px rgba(0,0,0,0.5)`,
                background: "#0e0a18",
              }}
            >
              {photoPreview ? (
                <img src={photoPreview} alt="Portrait" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center">
                  <motion.div
                    className="text-5xl"
                    animate={{ opacity: [0.1, 0.2, 0.1] }}
                    transition={{ duration: 3, repeat: Infinity }}
                  >
                    📷
                  </motion.div>
                  <p className="text-[11px] text-gray-700 mt-2">Your photo here</p>
                </div>
              )}
            </div>
          </div>

          {/* Name + Theme */}
          <p
            className="relative z-10 text-xl font-bold eerie-text"
            style={{ color: ac, fontFamily: "Playfair Display, Georgia, serif" }}
          >
            {name || "Their Name"}
          </p>
          <p className="relative z-10 text-[11px] text-gray-500 uppercase tracking-[0.25em] mt-1.5">
            {activeTheme?.label}
          </p>

          {/* Voice status */}
          <div className="relative z-10 mt-6">
            {voiceBlob ? (
              <div className="flex items-center gap-1.5 text-xs text-green-400 bg-green-500/10 px-4 py-2 rounded-full border border-green-500/20">
                <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                Voice ready
              </div>
            ) : (
              <p className="text-[11px] text-gray-700 italic">Upload or record voice to continue</p>
            )}
          </div>

          {/* Error / Progress */}
          {error && (
            <div className="relative z-10 mt-4 text-xs text-red-400 bg-red-500/10 rounded-lg px-3 py-2 max-w-[260px] text-center border border-red-500/20">
              {error}
            </div>
          )}
          {isGenerating && progress && (
            <div className="relative z-10 mt-4 text-xs text-purple-300 bg-purple-500/10 rounded-lg px-4 py-2.5 flex items-center gap-2 border border-purple-500/20">
              <span className="w-3 h-3 border-2 border-purple-400 border-t-transparent rounded-full animate-spin" />
              {progress}
            </div>
          )}

          {/* Bottom branding */}
          <div className="absolute bottom-4 text-[11px] text-gray-700 flex items-center gap-1.5">
            🔒 <span>Files never stored</span>
          </div>
        </motion.div>

        {/* RIGHT PANEL — Form */}
        <div className="flex-1 flex flex-col relative">
          {/* Atmospheric background for right panel */}
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute top-0 right-0 w-96 h-96" style={{
              background: `radial-gradient(circle at 100% 0%, ${ac}06 0%, transparent 60%)`,
            }} />
          </div>
          {/* Top bar */}
          <div className="relative z-10 flex items-center justify-between px-6 py-3 border-b border-[#1a1428]">
            <button
              onClick={() => router.push("/")}
              className="flex items-center gap-2 hover:opacity-80"
            >
              <span className="candle-glow text-lg">🕯️</span>
              <span className="text-sm font-bold">
                <span className="text-purple-400">Echoes</span>{" "}
                <span className="text-gray-500">from Beyond</span>
              </span>
            </button>
            <div className="text-xs text-gray-500 italic" style={{ fontFamily: "Georgia, serif" }}>
              Let them speak again
            </div>
          </div>

          {/* Form content — vertically centered */}
          <div className="flex-1 relative z-10 flex items-center justify-center px-6 sm:px-10">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="w-full max-w-xl space-y-4"
            >
              {/* Upload row — with Upload/Camera and Upload/Record options */}
              <div className="grid grid-cols-2 gap-3">
                <UploadPicker
                  type="photo"
                  onCaptureClick={() => setShowCamera(true)}
                  onFileSelected={(f) => { setPhotoFile(f); setPhotoPreview(URL.createObjectURL(f)); }}
                  hasFile={!!photoFile}
                  fileName={photoFile?.name || ""}
                  isOpen={openPicker === "photo"}
                  onToggle={() => setOpenPicker(openPicker === "photo" ? null : "photo")}
                />
                <UploadPicker
                  type="voice"
                  onCaptureClick={() => setShowRecorder(true)}
                  onFileSelected={(f) => { setVoiceBlob(f); setVoiceName(f.name); }}
                  hasFile={!!voiceBlob}
                  fileName={voiceName}
                  isOpen={openPicker === "voice"}
                  onToggle={() => setOpenPicker(openPicker === "voice" ? null : "voice")}
                />
              </div>

              {/* Name + Relationship row */}
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Their Name *"
                  className="bg-[#0e0a18] border border-[#2a1f3d] rounded-xl px-4 py-3 text-sm text-gray-200 placeholder-gray-600 focus:border-purple-500 focus:outline-none"
                />
                <select
                  value={relationship}
                  onChange={(e) => setRelationship(e.target.value as Relationship)}
                  className="bg-[#0e0a18] border border-[#2a1f3d] rounded-xl px-3 py-3 text-sm text-gray-200 focus:border-purple-500 focus:outline-none"
                >
                  {[
                    ["parent", "Parent"],
                    ["grandparent", "Grandparent"],
                    ["child", "Child"],
                    ["sibling", "Sibling"],
                    ["spouse", "Spouse"],
                    ["partner", "Partner"],
                    ["friend", "Friend"],
                  ].map(([v, l]) => (
                    <option key={v} value={v}>
                      {l}
                    </option>
                  ))}
                </select>
              </div>

              {/* Language + Memory row */}
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as Language)}
                  className="bg-[#0e0a18] border border-[#2a1f3d] rounded-xl px-3 py-3 text-sm text-gray-200 focus:border-purple-500 focus:outline-none"
                >
                  {LANGUAGES.map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.nativeLabel} ({l.label})
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={memories}
                  onChange={(e) => setMemories(e.target.value)}
                  placeholder="Memory or what you want them to say..."
                  className="bg-[#0e0a18] border border-[#2a1f3d] rounded-xl px-4 py-3 text-sm text-gray-200 placeholder-gray-600 focus:border-purple-500 focus:outline-none"
                />
              </div>

              {/* Theme selector */}
              <div className="grid grid-cols-4 gap-3">
                {THEMES.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setThemeId(t.id)}
                    className="group py-3 px-2 rounded-xl text-center transition-all duration-300 relative overflow-hidden"
                    style={{
                      backgroundColor: themeId === t.id ? `${t.accentColor}15` : "#0e0a18",
                      border: `1.5px solid ${themeId === t.id ? t.accentColor + "50" : "#2a1f3d"}`,
                      color: themeId === t.id ? t.accentColor : "#6b6478",
                      boxShadow: themeId === t.id ? `0 0 20px ${t.accentColor}15` : "none",
                    }}
                  >
                    {themeId === t.id && (
                      <div className="absolute inset-0 rounded-xl" style={{
                        background: `radial-gradient(circle at 50% 0%, ${t.accentColor}15 0%, transparent 70%)`,
                      }} />
                    )}
                    <div className="relative text-xl">{t.icon}</div>
                    <div className="relative text-[11px] mt-1 font-semibold leading-tight">{t.label}</div>
                  </button>
                ))}
              </div>

              {/* Consent + Button row */}
              <div className="flex items-center gap-4 pt-1">
                <label className="flex items-center gap-2 cursor-pointer flex-shrink-0">
                  <input
                    type="checkbox"
                    checked={consent}
                    onChange={(e) => setConsent(e.target.checked)}
                    className="accent-purple-500 w-4 h-4"
                  />
                  <span className="text-[11px] text-gray-500">
                    I have the right to use this voice and image
                  </span>
                </label>
                <button
                  onClick={handleCreate}
                  disabled={!canCreate || isGenerating}
                  className="flex-1 py-3.5 bg-purple-600 hover:bg-purple-500 disabled:bg-[#1a1428] disabled:text-gray-700 text-white font-semibold rounded-xl transition-all text-sm relative overflow-hidden"
                  style={canCreate && !isGenerating ? { boxShadow: `0 0 30px ${ac}25` } : {}}
                >
                  {/* Button glow effect */}
                  {canCreate && !isGenerating && (
                    <motion.div
                      className="absolute inset-0 rounded-xl"
                      animate={{ opacity: [0.3, 0.6, 0.3] }}
                      transition={{ duration: 2, repeat: Infinity }}
                      style={{ background: `linear-gradient(90deg, transparent, ${ac}20, transparent)` }}
                    />
                  )}
                  <span className="relative">
                    {isGenerating ? (
                      <span className="flex items-center justify-center gap-2">
                        <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        {progress}
                      </span>
                    ) : (
                      "🕯️ Create Their Echo"
                    )}
                  </span>
                </button>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </>
  );
}
