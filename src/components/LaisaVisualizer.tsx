import React from "react";
import { Mic, MicOff, Sparkles, Volume2, VolumeX, Pause, Play, AlertCircle } from "lucide-react";

export type LaisaVisualizerState = "idle" | "listening" | "thinking" | "speaking" | "error";

interface LaisaVisualizerProps {
  status: LaisaVisualizerState;
  volumeLevels?: number[];
  transcript?: string;
  interimTranscript?: string;
  subtitle?: string;
  onMicClick?: () => void;
  onStopSpeaking?: () => void;
  variant?: "full" | "compact" | "banner";
  isMuted?: boolean;
  onToggleMute?: () => void;
}

export default function LaisaVisualizer({
  status,
  volumeLevels = new Array(16).fill(12),
  transcript = "",
  interimTranscript = "",
  subtitle = "",
  onMicClick,
  onStopSpeaking,
  variant = "full",
  isMuted = false,
  onToggleMute,
}: LaisaVisualizerProps) {
  const isListening = status === "listening";
  const isThinking = status === "thinking";
  const isSpeaking = status === "speaking";

  // Compact variant for floating drawer or header
  if (variant === "compact") {
    return (
      <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-2xl bg-neutral-900/90 border border-white/10 backdrop-blur-md shadow-lg">
        {/* Animated Status Dot / Ripple */}
        <div className="relative flex items-center justify-center w-5 h-5">
          {isListening && (
            <span className="absolute -inset-1 rounded-full bg-red-500/40 animate-ping" />
          )}
          {isThinking && (
            <span className="absolute -inset-1 rounded-full bg-amber-400/40 animate-ping" />
          )}
          {isSpeaking && (
            <span className="absolute -inset-1 rounded-full bg-fuchsia-500/40 animate-ping" />
          )}
          <span
            className={`w-2.5 h-2.5 rounded-full transition-colors ${
              isListening
                ? "bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.8)]"
                : isThinking
                ? "bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.8)]"
                : isSpeaking
                ? "bg-fuchsia-400 shadow-[0_0_8px_rgba(232,121,249,0.8)]"
                : "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.6)]"
            }`}
          />
        </div>

        {/* Mini 6-bar Equalizer Animation */}
        <div className="flex items-end gap-1 h-3.5 px-1">
          {isListening ? (
            volumeLevels.slice(0, 6).map((val, i) => (
              <span
                key={i}
                className="w-1 bg-rose-500 rounded-full transition-all duration-75"
                style={{ height: `${Math.max(20, val)}%` }}
              />
            ))
          ) : isThinking ? (
            [1, 2, 3, 1, 2, 3].map((num, i) => (
              <span
                key={i}
                className={`w-1 rounded-full bg-amber-400 ${
                  num === 1 ? "animate-wave-bar-1" : num === 2 ? "animate-wave-bar-2" : "animate-wave-bar-3"
                }`}
                style={{ animationDelay: `${i * 120}ms` }}
              />
            ))
          ) : isSpeaking ? (
            [2, 1, 3, 2, 1, 3].map((num, i) => (
              <span
                key={i}
                className={`w-1 rounded-full bg-fuchsia-400 ${
                  num === 1 ? "animate-wave-bar-1" : num === 2 ? "animate-wave-bar-2" : "animate-wave-bar-3"
                }`}
                style={{ animationDelay: `${i * 100}ms` }}
              />
            ))
          ) : (
            [1, 1, 1, 1, 1, 1].map((_, i) => (
              <span key={i} className="w-1 h-1.5 bg-neutral-600 rounded-full" />
            ))
          )}
        </div>

        {/* State Label */}
        <span className="text-[11px] font-bold text-neutral-200 truncate max-w-[140px]">
          {isListening
            ? "শুনছি... বলুন"
            : isThinking
            ? "লাইসা ভাবছে..."
            : isSpeaking
            ? "লাইসা বলছে..."
            : "লাইসা সক্রিয়"}
        </span>

        {onStopSpeaking && isSpeaking && (
          <button
            onClick={onStopSpeaking}
            className="p-1 text-fuchsia-300 hover:text-white transition-colors"
            title="ভয়েস বন্ধ করুন"
          >
            <Pause className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    );
  }

  // Banner variant for active speaking / listening strip
  if (variant === "banner") {
    return (
      <div
        className={`w-full px-4 py-2.5 rounded-2xl flex items-center justify-between gap-3 border transition-all duration-300 ${
          isListening
            ? "bg-red-950/40 border-red-500/40 text-red-200"
            : isThinking
            ? "bg-amber-950/40 border-amber-500/40 text-amber-200"
            : isSpeaking
            ? "bg-fuchsia-950/40 border-fuchsia-500/40 text-fuchsia-200"
            : "bg-neutral-900/60 border-white/10 text-neutral-300"
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="relative">
            {isListening && (
              <span className="absolute -inset-1 rounded-full bg-red-500/50 animate-ping" />
            )}
            {isThinking && (
              <span className="absolute -inset-1 rounded-full bg-amber-400/50 animate-ping" />
            )}
            {isSpeaking && (
              <span className="absolute -inset-1 rounded-full bg-fuchsia-500/50 animate-ping" />
            )}
            <div
              className={`w-7 h-7 rounded-full flex items-center justify-center text-white ${
                isListening
                  ? "bg-red-600"
                  : isThinking
                  ? "bg-amber-500"
                  : isSpeaking
                  ? "bg-fuchsia-600"
                  : "bg-neutral-700"
              }`}
            >
              {isListening ? (
                <Mic className="w-3.5 h-3.5 animate-bounce" />
              ) : isThinking ? (
                <Sparkles className="w-3.5 h-3.5 animate-spin" />
              ) : isSpeaking ? (
                <Volume2 className="w-3.5 h-3.5" />
              ) : (
                <Mic className="w-3.5 h-3.5" />
              )}
            </div>
          </div>

          <div className="min-w-0">
            <p className="text-xs font-bold truncate">
              {isListening
                ? "মাইক্রোফোন চালু • আপনার স্টাইলিং প্রশ্ন বলুন..."
                : isThinking
                ? "লাইসা উত্তর বিশ্লেষণ করছে..."
                : isSpeaking
                ? "লাইসার ভয়েস চলছে • শুনুন"
                : "লাইসা প্রস্তুত"}
            </p>
            {(transcript || interimTranscript || subtitle) && (
              <p className="text-[11px] opacity-80 truncate italic">
                {subtitle || transcript || interimTranscript}
              </p>
            )}
          </div>
        </div>

        {/* Wave visualizer inside banner */}
        <div className="flex items-end gap-1 h-4 px-2 shrink-0">
          {(isListening || isThinking || isSpeaking ? [1, 2, 3, 2, 1, 3, 2, 1] : [1, 1, 1, 1]).map(
            (num, i) => (
              <span
                key={i}
                className={`w-1 rounded-full transition-all ${
                  isListening
                    ? "bg-red-400 animate-wave-bar-1"
                    : isThinking
                    ? "bg-amber-400 animate-wave-bar-2"
                    : isSpeaking
                    ? "bg-fuchsia-400 animate-wave-bar-3"
                    : "bg-neutral-600 h-1.5"
                }`}
                style={{ animationDelay: `${i * 90}ms` }}
              />
            )
          )}
        </div>
      </div>
    );
  }

  // Full Hero Visualizer Variant (used in LiveVoiceStylist and main views)
  return (
    <div className="relative w-full rounded-3xl bg-neutral-950/80 border border-white/10 p-6 sm:p-8 backdrop-blur-xl shadow-2xl overflow-hidden transition-all duration-500">
      {/* Dynamic ambient backdrop illumination based on state */}
      <div
        className={`absolute -top-20 -left-20 w-72 h-72 rounded-full blur-[100px] pointer-events-none transition-all duration-700 ${
          isListening
            ? "bg-red-600/30 scale-125"
            : isThinking
            ? "bg-amber-500/30 scale-125"
            : isSpeaking
            ? "bg-fuchsia-600/30 scale-125"
            : "bg-rose-600/10 scale-100"
        }`}
      />
      <div
        className={`absolute -bottom-20 -right-20 w-72 h-72 rounded-full blur-[100px] pointer-events-none transition-all duration-700 ${
          isListening
            ? "bg-rose-500/25 scale-125"
            : isThinking
            ? "bg-violet-600/25 scale-125"
            : isSpeaking
            ? "bg-indigo-600/30 scale-125"
            : "bg-amber-500/10 scale-100"
        }`}
      />

      <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6 sm:gap-8">
        
        {/* Left Section: Interactive Animated Central Orb Button */}
        <div className="flex flex-col sm:flex-row items-center gap-5 sm:gap-6 text-center sm:text-left w-full md:w-auto">
          <div className="relative group cursor-pointer" onClick={onMicClick}>
            
            {/* Concentric Sonic Sonar Rings */}
            {isListening && (
              <>
                <span className="absolute -inset-3.5 rounded-full bg-red-600/40 animate-ping pointer-events-none" />
                <span className="absolute -inset-7 rounded-full bg-rose-500/25 animate-pulse pointer-events-none" />
                <span className="absolute -inset-10 rounded-full border-2 border-red-400/20 animate-sonar pointer-events-none" />
              </>
            )}

            {isThinking && (
              <>
                <span className="absolute -inset-3.5 rounded-full bg-amber-500/40 animate-ping pointer-events-none" />
                <span className="absolute -inset-7 rounded-full bg-amber-400/25 animate-pulse pointer-events-none" />
                <span className="absolute -inset-10 rounded-full border-2 border-amber-300/30 animate-sonar pointer-events-none" />
              </>
            )}

            {isSpeaking && (
              <>
                <span className="absolute -inset-3.5 rounded-full bg-rose-500/40 animate-ping pointer-events-none" />
                <span className="absolute -inset-7 rounded-full bg-fuchsia-500/25 animate-pulse pointer-events-none" />
                <span className="absolute -inset-10 rounded-full border-2 border-fuchsia-400/30 animate-sonar pointer-events-none" />
              </>
            )}

            {/* Central High-Performance Animated Trigger Orb */}
            <button
              type="button"
              className={`relative w-20 h-20 sm:w-24 sm:h-24 rounded-full flex flex-col items-center justify-center transition-all duration-300 shadow-2xl active:scale-95 ${
                isThinking
                  ? "bg-gradient-to-tr from-amber-600 via-rose-600 to-indigo-600 scale-105 ring-4 ring-amber-400/70 shadow-amber-400/50 animate-thinking-glow"
                  : isSpeaking
                  ? "bg-gradient-to-tr from-rose-600 via-fuchsia-600 to-purple-700 scale-105 ring-4 ring-fuchsia-400/70 shadow-fuchsia-400/50 animate-haptic-glow"
                  : isListening
                  ? "bg-gradient-to-tr from-red-600 via-rose-500 to-amber-500 scale-105 ring-4 ring-rose-400/60 shadow-red-500/40"
                  : "bg-gradient-to-tr from-neutral-800 via-neutral-700 to-neutral-800 hover:from-neutral-700 hover:to-neutral-600 hover:scale-105 border border-white/20"
              }`}
              aria-label={isListening ? "Stop Listening" : "Speak to Laisa"}
            >
              {isThinking ? (
                <Sparkles className="w-8 h-8 text-amber-200 animate-spin" />
              ) : isSpeaking ? (
                <Volume2 className="w-8 h-8 text-white animate-bounce" />
              ) : isListening ? (
                <MicOff className="w-8 h-8 text-white animate-pulse" />
              ) : (
                <Mic className="w-8 h-8 text-rose-400 group-hover:scale-110 transition-transform" />
              )}

              <span className="text-[10px] font-bold uppercase tracking-wider text-white mt-1">
                {isThinking
                  ? "ভাবছি..."
                  : isSpeaking
                  ? "বলছি..."
                  : isListening
                  ? "থামুন"
                  : "কথা বলুন"}
              </span>
            </button>
          </div>

          {/* Status Text & Dynamic Transcription Feed */}
          <div className="space-y-1.5 max-w-md">
            <div className="flex items-center justify-center sm:justify-start gap-2">
              <span
                className={`w-2.5 h-2.5 rounded-full ${
                  isThinking
                    ? "bg-amber-400 animate-ping shadow-[0_0_10px_rgba(245,158,11,0.9)]"
                    : isSpeaking
                    ? "bg-fuchsia-400 animate-pulse shadow-[0_0_10px_rgba(232,121,249,0.9)]"
                    : isListening
                    ? "bg-red-500 animate-pulse shadow-[0_0_10px_rgba(239,68,68,0.9)]"
                    : "bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.8)]"
                }`}
              />
              <span className="text-xs font-bold uppercase tracking-wider text-neutral-300">
                {isThinking
                  ? "এআই প্রসেসিং হচ্ছে • চিন্তা করছে..."
                  : isSpeaking
                  ? "লাইসা কথা বলছেন • অডিও চলছে..."
                  : isListening
                  ? "মাইক্রোফোন সক্রিয় • কথা বলুন..."
                  : "স্পিচ রিকগনিশন রেডি • ট্যাপ করে কথা বলুন"}
              </span>
            </div>

            <div className="text-base sm:text-lg font-medium text-white transition-all">
              {isThinking ? (
                <span className="text-amber-200 flex items-center justify-center sm:justify-start gap-2">
                  <span className="inline-block w-2 h-2 rounded-full bg-amber-400 animate-ping" />
                  লাইসা আপনার ফ্যাশন প্রশ্নের সেরা সমাধান প্রস্তুত করছে...
                </span>
              ) : isSpeaking ? (
                <span className="text-fuchsia-200 italic">
                  "{subtitle || "পরামর্শ দিচ্ছেন..."}"
                </span>
              ) : isListening ? (
                <div className="space-y-1">
                  <span className="text-rose-200 font-semibold">
                    {transcript || interimTranscript ? (
                      `"${transcript} ${interimTranscript}"`
                    ) : (
                      "শুনছি... আপনার ফ্যাশন পছন্দের কথা বলুন"
                    )}
                  </span>
                  <p className="text-[11px] text-neutral-400 font-normal">
                    কথা শেষ হলে স্বয়ংক্রিয়ভাবে লাইসা উত্তর দেওয়া শুরু করবে
                  </p>
                </div>
              ) : (
                <span className="text-neutral-300">
                  যেমন: 'অফিসে পরার মতো ফরমাল চিনো ও পোলো দেখাও'
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Right Section: 16-Bar Dynamic Equalizer Soundwave */}
        <div className="flex flex-col items-center sm:items-end gap-3 w-full sm:w-auto">
          <div
            className={`flex items-end justify-center gap-1.5 h-16 px-6 py-2 bg-neutral-900/90 rounded-2xl border transition-all duration-300 w-full sm:w-auto shadow-inner ${
              isThinking
                ? "border-amber-400/50 shadow-[0_0_20px_rgba(245,158,11,0.25)]"
                : isSpeaking
                ? "border-fuchsia-400/50 shadow-[0_0_20px_rgba(232,121,249,0.25)]"
                : isListening
                ? "border-red-400/50 shadow-[0_0_20px_rgba(239,68,68,0.25)]"
                : "border-white/10"
            }`}
          >
            {/* Thinking / Scanning Wave */}
            {isThinking &&
              Array.from({ length: 16 }).map((_, i) => {
                const delay = (i % 6) * 110;
                const isPeak = i % 4 === 1 || i % 4 === 2;
                return (
                  <div
                    key={i}
                    className={`w-1.5 rounded-full bg-gradient-to-t from-amber-600 via-amber-400 to-yellow-200 ${
                      i % 3 === 0
                        ? "animate-wave-bar-1"
                        : i % 3 === 1
                        ? "animate-wave-bar-2"
                        : "animate-wave-bar-3"
                    }`}
                    style={{
                      animationDelay: `${delay}ms`,
                      minHeight: "15%",
                      boxShadow: isPeak ? "0 0 8px rgba(245, 158, 11, 0.7)" : "none",
                    }}
                  />
                );
              })}

            {/* Speaking / Speech Cadence Wave */}
            {isSpeaking &&
              Array.from({ length: 16 }).map((_, i) => {
                const delay = (i % 5) * 90;
                return (
                  <div
                    key={i}
                    className={`w-1.5 rounded-full bg-gradient-to-t from-rose-600 via-fuchsia-400 to-indigo-300 ${
                      i % 2 === 0 ? "animate-wave-bar-2" : "animate-wave-bar-1"
                    }`}
                    style={{
                      animationDelay: `${delay}ms`,
                      minHeight: "22%",
                      boxShadow: "0 0 10px rgba(244, 63, 94, 0.6)",
                    }}
                  />
                );
              })}

            {/* Listening / Microphone Audio Level Wave */}
            {isListening &&
              volumeLevels.map((height, i) => (
                <div
                  key={i}
                  className="w-1.5 rounded-full transition-all duration-75 bg-gradient-to-t from-red-500 via-rose-400 to-amber-300 shadow-[0_0_6px_rgba(239,68,68,0.6)]"
                  style={{ height: `${height}%`, minHeight: "14%" }}
                />
              ))}

            {/* Idle / Calm Breathing Baseline */}
            {!isListening &&
              !isThinking &&
              !isSpeaking &&
              Array.from({ length: 16 }).map((_, i) => {
                const centerDist = Math.abs(7.5 - i);
                const heightPercent = Math.max(12, 45 - centerDist * 4);
                return (
                  <div
                    key={i}
                    className="w-1.5 rounded-full bg-neutral-700/80 transition-all duration-500 group-hover:bg-neutral-600"
                    style={{ height: `${heightPercent}%` }}
                  />
                );
              })}
          </div>

          {/* Controls below visualizer */}
          <div className="flex items-center gap-2">
            {onToggleMute && (
              <button
                type="button"
                onClick={onToggleMute}
                className="px-2.5 py-1 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-neutral-300 flex items-center gap-1.5 transition-colors"
                title={isMuted ? "ভয়েস চালু করুন" : "ভয়েস মিউট করুন"}
              >
                {isMuted ? (
                  <>
                    <VolumeX className="w-3.5 h-3.5 text-neutral-400" />
                    <span>মিউট করা</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>ভয়েস সচল</span>
                  </>
                )}
              </button>
            )}

            {isSpeaking && onStopSpeaking && (
              <button
                type="button"
                onClick={onStopSpeaking}
                className="px-2.5 py-1 rounded-xl bg-fuchsia-500/20 hover:bg-fuchsia-500/30 border border-fuchsia-500/40 text-xs text-fuchsia-200 flex items-center gap-1.5 transition-colors"
              >
                <Pause className="w-3.5 h-3.5" />
                <span>থামান</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
