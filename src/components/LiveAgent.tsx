import React, { useState, useEffect, useRef } from "react";
import { Mic, MicOff, Bot, Sparkles, Loader2, Volume2, VolumeX, MessageSquare, RefreshCw, Settings } from "lucide-react";
import VoiceProfileSelector from "./VoiceProfileSelector";
import { VoiceProfile, getSavedVoiceProfile, findBestVoiceForProfile } from "../lib/voiceProfiles";

// Utility to convert Float32Array to Base64 PCM 16-bit
function pcmToBase64(pcmData: Float32Array): string {
  const buffer = new ArrayBuffer(pcmData.length * 2);
  const view = new DataView(buffer);
  for (let i = 0; i < pcmData.length; i++) {
    const s = Math.max(-1, Math.min(1, pcmData[i]));
    view.setInt16(i * 2, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
  }
  let binary = "";
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

// Utility to play Base64 audio PCM
function playAudioChunk(audioCtx: AudioContext, nextStartTimeRef: React.MutableRefObject<number>, base64Audio: string) {
  try {
    const binaryString = atob(base64Audio);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    const buffer = new Int16Array(bytes.buffer);
    
    const audioBuffer = audioCtx.createBuffer(1, buffer.length, 24000);
    const channelData = audioBuffer.getChannelData(0);
    for (let i = 0; i < buffer.length; i++) {
      channelData[i] = buffer[i] / 32768.0;
    }
    
    const source = audioCtx.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(audioCtx.destination);
    
    const currentTime = audioCtx.currentTime;
    if (nextStartTimeRef.current < currentTime) {
      nextStartTimeRef.current = currentTime + 0.08;
    }
    
    source.start(nextStartTimeRef.current);
    nextStartTimeRef.current += audioBuffer.duration;
  } catch (e) {
    console.error("Error playing audio chunk", e);
  }
}

interface LiveAgentProps {
  title?: string;
  subtitle?: string;
  description?: string;
  role?: "customer" | "admin";
}

export default function LiveAgent({ 
  title = "Laisa AI", 
  subtitle = "National Bengali • Women Voice", 
  description = "লাইসার সাথে জাতীয় প্রমিত বাংলায় মিষ্টি নারী কণ্ঠে সরাসরি কথা বলে আপনার পছন্দের পোশাক বা সাইজ বেছে নিন।",
  role = "customer"
}: LiveAgentProps) {
  const [isLive, setIsLive] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>("");
  const [connectionStatus, setConnectionStatus] = useState<"stable" | "lagging" | "offline">("stable");
  const [activeSubtitle, setActiveSubtitle] = useState<string>("");
  const [userSpeechText, setUserSpeechText] = useState<string>("");
  const [mode, setMode] = useState<"gemini_live" | "hybrid_voice">("hybrid_voice");
  const [voiceProfile, setVoiceProfile] = useState<VoiceProfile>(getSavedVoiceProfile);

  // Trigger visual and physical haptic feedback (tactile cue)
  const triggerHaptic = (pattern: number[] = [15, 25, 15]) => {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate(pattern);
      } catch {
        // Haptic not supported or blocked
      }
    }
  };

  useEffect(() => {
    const handleVoiceChange = (e: any) => {
      const p = getSavedVoiceProfile();
      setVoiceProfile(p);
    };
    window.addEventListener("swapno:voice_profile_changed", handleVoiceChange);
    return () => window.removeEventListener("swapno:voice_profile_changed", handleVoiceChange);
  }, []);

  const wsRef = useRef<WebSocket | null>(null);
  const inputAudioCtxRef = useRef<AudioContext | null>(null);
  const outputAudioCtxRef = useRef<AudioContext | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const recognitionRef = useRef<any>(null);

  // Conversational Human-like Quick Prompts
  const quickPrompts = role === "admin" ? [
    "📊 সেলস রিপোর্ট ও আজকের রেভিনিউ",
    "📦 চিনো প্যান্টের ইনভেন্টরি স্টক",
    "🎯 আসন্ন উৎসবের প্রমোশনাল অফার",
    "⭐ কাস্টমার রিভিউ ও ফিডব্যাক"
  ] : [
    "👗 অফিসের জন্য মানানসই লুক দেখান",
    "📏 আমার জন্য কোন সাইজটি পারফেক্ট হবে?",
    "🌿 ফেব্রিকটা কি গরমে সত্যিই আরামদায়ক?",
    "🚚 ডেলিভারি পেয়ে চেক করতে পারব?",
    "📸 ভার্চুয়াল ট্রায়াল কীভাবে করব?"
  ];

  // Helper to find the best Bangladeshi National Standard Bengali female voice
  const getFemaleBanglaVoice = () => {
    if (!('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices();
    if (!voices || !voices.length) return null;

    // 1. Check for Bengali female voice
    const bnFemale = voices.find(v => 
      (v.lang === 'bn-BD' || v.lang.startsWith('bn')) &&
      /female|woman|girl|susan|zira|swara|tanjila|maya|bangla/i.test(v.name)
    );
    if (bnFemale) return bnFemale;

    // 2. Check for Bangladeshi Bengali voice (bn-BD)
    const bnBD = voices.find(v => v.lang === 'bn-BD');
    if (bnBD) return bnBD;

    // 3. Check for any Bengali voice
    const bnAny = voices.find(v => v.lang.startsWith('bn') || /bangla|bengali/i.test(v.name));
    if (bnAny) return bnAny;

    // 4. Fallback to gentle female voice if browser has no Bengali TTS installed
    const genericFemale = voices.find(v => /female|woman|samantha|karen|victoria|zira/i.test(v.name));
    return genericFemale || null;
  };

  // Play pleasant human-like connection chime
  const playConnectTone = () => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
      osc.frequency.exponentialRampToValueAtTime(659.25, ctx.currentTime + 0.15); // E5
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.36);
    } catch (e) {
      // Audio context tone optional
    }
  };

  // Speech Synthesis with selected Voice Profile (Warm, Professional, Energetic, Calm)
  const speakVoice = (text: string) => {
    if (isMuted || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'bn-BD'; // Bangladesh National Standard Bengali
    utterance.rate = voiceProfile.rate;    // Profile-tuned human cadence
    utterance.pitch = voiceProfile.pitch;  // Profile-tuned pitch & warmth

    const voice = findBestVoiceForProfile(window.speechSynthesis.getVoices()) || getFemaleBanglaVoice();
    if (voice) utterance.voice = voice;

    utterance.onstart = () => {
      setIsThinking(false);
      setIsSpeaking(true);
      triggerHaptic([15, 30, 15]);
    };
    const statusByTone = voiceProfile.id === "warm" 
      ? "লাইসা স্নেহ ও আন্তরিকতার সাথে কথা বলছেন..."
      : voiceProfile.id === "professional" 
      ? "লাইসা প্রফেশনাল ভঙ্গিতে তথ্য দিচ্ছেন..." 
      : voiceProfile.id === "energetic" 
      ? "লাইসা প্রাণবন্ত ও উচ্ছ্বসিত সুরে কথা বলছেন..." 
      : "লাইসা স্নিগ্ধ ও শান্ত কণ্ঠে কথা বলছেন...";
    setStatusMessage(statusByTone);
    utterance.onend = () => {
      setIsSpeaking(false);
      setIsThinking(false);
      setStatusMessage("লাইসা আপনার কথা শুনছেন... বলুন!");
    };
    utterance.onerror = () => {
      setIsSpeaking(false);
      setIsThinking(false);
    };

    window.speechSynthesis.speak(utterance);
  };

  useEffect(() => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
      window.speechSynthesis.onvoiceschanged = () => {
        window.speechSynthesis.getVoices();
      };
    }
  }, []);

  // Connection Health Polling
  useEffect(() => {
    const checkHealth = async () => {
      const start = Date.now();
      try {
        const res = await fetch("/api/health");
        if (res.ok) {
          const latency = Date.now() - start;
          if (latency < 400) setConnectionStatus("stable");
          else setConnectionStatus("lagging");
        } else {
          setConnectionStatus("offline");
        }
      } catch (e) {
        setConnectionStatus("offline");
      }
    };

    checkHealth();
    const interval = setInterval(checkHealth, 8000);
    return () => clearInterval(interval);
  }, []);

  const toggleLive = async () => {
    if (isLive) {
      stopLive();
    } else {
      await startLive();
    }
  };

  const startLive = async () => {
    setIsConnecting(true);
    setError(null);
    setUserSpeechText("");
    setActiveSubtitle("");
    setStatusMessage("মাইক্রোফোন ও অডিও ইঞ্জিন প্রস্তুত করা হচ্ছে...");
    
    try {
      // 1. Audio context setup
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const inputCtx = new AudioCtx({ sampleRate: 16000 });
      const outputCtx = new AudioCtx({ sampleRate: 24000 });
      await inputCtx.resume();
      await outputCtx.resume();
      inputAudioCtxRef.current = inputCtx;
      outputAudioCtxRef.current = outputCtx;
      nextStartTimeRef.current = 0;

      // 2. Microphone access
      let stream: MediaStream | null = null;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaStreamRef.current = stream;

        const source = inputCtx.createMediaStreamSource(stream);
        const processor = inputCtx.createScriptProcessor(4096, 1, 1);
        processorRef.current = processor;
        source.connect(processor);
        processor.connect(inputCtx.destination);

        processor.onaudioprocess = (e) => {
          if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
            const base64 = pcmToBase64(e.inputBuffer.getChannelData(0));
            wsRef.current.send(JSON.stringify({ audio: base64 }));
          }
        };
      } catch (micErr) {
        console.warn("Direct microphone stream not permitted or unavailable, falling back to speech recognition UI:", micErr);
      }

      // 3. WebSocket connection to server
      const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      const wsUrl = `${protocol}//${window.location.host}/api/live?role=${role}`;
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        playConnectTone();
        setIsLive(true);
        setIsConnecting(false);
        setStatusMessage("লাইসা কথা বলছেন... শুনুন!");
        const greeting = role === "admin" 
          ? "আসসালামু আলাইকুম! আমি আপনার এডমিন সহকারী। আজকের সেলস আপডেট, রিস্টক অ্যালার্ট কিংবা অফার ক্যাম্পেইন নিয়ে যেকোনো পরামর্শ দিতে আমি প্রস্তুত।"
          : "আসসালামু আলাইকুম! স্বপ্ন কুঠিরে আপনাকে পেয়ে খুব আনন্দ লাগছে। আমি লাইসা। আপনার জন্য মানানসই পোশাক, সঠিক মাপ বা ডেলিভারির যেকোনো বিষয়ে আমাকে নিঃসঙ্কোচে বলুন।";
        setActiveSubtitle(greeting);
        speakVoice(greeting);
      };

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data);
          
          if (msg.type === "ready") {
            setMode(msg.mode);
            setStatusMessage(msg.message || "সংযুক্ত হয়েছে");
          }

          if (msg.audio) {
            setIsSpeaking(true);
            playAudioChunk(outputCtx, nextStartTimeRef, msg.audio);
            setTimeout(() => setIsSpeaking(false), 500);
          }

          if (msg.type === "agent_reply" && msg.text) {
            setActiveSubtitle(msg.text);
            speakVoice(msg.text);
          }

          if (msg.interrupted) {
            nextStartTimeRef.current = outputCtx.currentTime;
            window.speechSynthesis?.cancel();
            setIsSpeaking(false);
          }
        } catch (e) {
          console.error("Parse error on WS message", e);
        }
      };

      ws.onerror = (e) => {
        console.warn("WebSocket status note:", e);
      };

      ws.onclose = () => {
        stopLive();
      };

      // 4. Web Speech Recognition for instant Bengali transcription
      if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'bn-BD';

        recognition.onresult = (e: any) => {
          let interimTranscript = '';
          for (let i = e.resultIndex; i < e.results.length; ++i) {
            if (e.results[i].isFinal) {
              const text = e.results[i][0].transcript.trim();
              if (text) {
                setUserSpeechText(text);
                sendVoiceQuery(text);
              }
            } else {
              interimTranscript += e.results[i][0].transcript;
            }
          }
          if (interimTranscript) {
            setUserSpeechText(interimTranscript);
          }
        };

        recognition.onerror = (err: any) => {
          console.warn("Speech recognition warning:", err.error);
        };

        try {
          recognition.start();
          recognitionRef.current = recognition;
        } catch (recErr) {
          console.warn("Recognition start skipped:", recErr);
        }
      }
      
    } catch (err: any) {
      console.error("Live API Setup Error:", err);
      setError("লাইভ ভয়েস চালু করতে কিছুটা সমস্যা হয়েছে। দয়া করে আবার চেষ্টা করুন।");
      stopLive();
    }
  };

  const sendVoiceQuery = (text: string) => {
    if (!text.trim()) return;
    setIsThinking(true);
    setStatusMessage("লাইসা আপনার কথা বিশ্লেষণ ও উত্তর তৈরি করছে...");
    triggerHaptic([20, 30, 20]);
    
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ text }));
    } else {
      // Fallback via HTTP
      fetch(role === "admin" ? "/api/admin-chat" : "/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text }),
      })
      .then(res => res.json())
      .then(data => {
        setIsThinking(false);
        const reply = data.message || "ধন্যবাদ!";
        setActiveSubtitle(reply);
        speakVoice(reply);
      })
      .catch(e => {
        setIsThinking(false);
        console.error("Fallback chat error:", e);
      });
    }
  };

  const stopLive = () => {
    setIsLive(false);
    setIsConnecting(false);
    setIsThinking(false);
    setIsSpeaking(false);
    setStatusMessage("");

    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch (e) {}
      recognitionRef.current = null;
    }
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    if (processorRef.current) {
      processorRef.current.disconnect();
      processorRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach(t => t.stop());
      mediaStreamRef.current = null;
    }
    if (inputAudioCtxRef.current) {
      inputAudioCtxRef.current.close();
      inputAudioCtxRef.current = null;
    }
    if (outputAudioCtxRef.current) {
      outputAudioCtxRef.current.close();
      outputAudioCtxRef.current = null;
    }
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  };

  useEffect(() => {
    return () => {
      stopLive();
    };
  }, []);

  return (
    <div className="w-full flex flex-col items-center justify-center space-y-6 flex-1 py-8 px-4 relative max-w-xl mx-auto">
      {/* Top Header & Connection Health Indicator */}
      <div className="w-full flex items-center justify-between z-20 px-2 gap-2">
        <div className="flex items-center gap-2">
          <div className={`w-2.5 h-2.5 rounded-full animate-pulse ${
            connectionStatus === "stable" ? "bg-emerald-400 shadow-sm shadow-emerald-500/40" : 
            connectionStatus === "lagging" ? "bg-amber-400" : "bg-rose-500"
          }`} />
          <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-300">
            {connectionStatus === "stable" ? "সার্ভার অনলাইন" : "কানেকশন চেক হচ্ছে"}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <VoiceProfileSelector compact={true} onProfileChanged={(p) => setVoiceProfile(p)} />
          <button
            onClick={() => setIsMuted(!isMuted)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-[#151824] backdrop-blur rounded-full border border-white/15 text-xs text-zinc-200 hover:text-white hover:border-white/30 transition-all shadow-sm cursor-pointer"
            title={isMuted ? "সাউন্ড অন করুন" : "সাউন্ড মিউট করুন"}
          >
            {isMuted ? <VolumeX className="w-3.5 h-3.5 text-rose-400" /> : <Volume2 className="w-3.5 h-3.5 text-emerald-400" />}
            <span>{isMuted ? "Muted" : "Voice On"}</span>
          </button>
        </div>
      </div>
      
      {/* Pulsing humanoid aura rings */}
      <div className="relative my-4">
        {(isLive || isConnecting || isThinking) && !error && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            {isThinking ? (
              <>
                <div className="w-48 h-48 rounded-full border-4 border-amber-400/40 absolute animate-sonar" />
                <div className="w-40 h-40 rounded-full border-4 border-yellow-400/50 absolute animate-pulse" />
              </>
            ) : isSpeaking ? (
              <>
                <div className="w-48 h-48 rounded-full border-4 border-fuchsia-400/50 absolute animate-sonar" />
                <div className="w-40 h-40 rounded-full border-4 border-indigo-400/50 absolute animate-pulse scale-125" />
              </>
            ) : (
              <>
                <div className="w-44 h-44 rounded-full border-4 border-fuchsia-400/30 absolute animate-ping" />
                <div className="w-36 h-36 rounded-full border-4 border-indigo-400/40 absolute animate-pulse" />
              </>
            )}
          </div>
        )}

        <div className={`relative z-10 w-32 h-32 rounded-full flex flex-col items-center justify-center shadow-2xl transition-all duration-500
          ${isThinking
            ? 'bg-gradient-to-br from-amber-500 via-fuchsia-600 to-indigo-700 ring-8 ring-amber-400/40 shadow-amber-950/60 animate-thinking-glow'
            : isSpeaking
            ? 'bg-gradient-to-br from-fuchsia-600 via-rose-600 to-indigo-700 ring-8 ring-fuchsia-400/40 shadow-fuchsia-950/60 animate-haptic-glow'
            : isLive 
            ? 'bg-gradient-to-br from-fuchsia-600 via-purple-600 to-indigo-700 ring-8 ring-fuchsia-400/30 shadow-fuchsia-950/60' 
            : error 
            ? 'bg-rose-950/50 border-2 border-rose-500/40' 
            : 'bg-gradient-to-br from-[#191D2C] to-[#121420] border-2 border-fuchsia-500/35 shadow-fuchsia-950/40'}`}
        >
          {isLive || isThinking ? (
            isThinking ? (
              <div className="flex items-center gap-1.5">
                <div className="w-1.5 h-6 bg-amber-200 rounded-full animate-wave-bar-1" style={{ animationDelay: "0ms" }} />
                <div className="w-1.5 h-11 bg-white rounded-full animate-wave-bar-2" style={{ animationDelay: "150ms" }} />
                <div className="w-1.5 h-14 bg-amber-300 rounded-full animate-wave-bar-3" style={{ animationDelay: "300ms" }} />
                <div className="w-1.5 h-10 bg-white rounded-full animate-wave-bar-1" style={{ animationDelay: "450ms" }} />
                <div className="w-1.5 h-5 bg-amber-200 rounded-full animate-wave-bar-2" style={{ animationDelay: "600ms" }} />
              </div>
            ) : isSpeaking ? (
              <div className="flex items-center gap-1.5">
                <div className="w-1.5 h-6 bg-white rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                <div className="w-1.5 h-11 bg-amber-300 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                <div className="w-1.5 h-14 bg-white rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                <div className="w-1.5 h-10 bg-amber-300 rounded-full animate-bounce" style={{ animationDelay: "450ms" }} />
                <div className="w-1.5 h-5 bg-white rounded-full animate-bounce" style={{ animationDelay: "600ms" }} />
              </div>
            ) : (
              <Bot className="w-14 h-14 text-white animate-pulse" />
            )
          ) : error ? (
            <MicOff className="w-12 h-12 text-rose-400" />
          ) : (
            <Bot className="w-14 h-14 text-fuchsia-400" />
          )}
        </div>
      </div>

      <div className="text-center z-10 max-w-md px-4">
        <span className={`px-3 py-1 font-bold rounded-full text-[11px] uppercase tracking-wider inline-block mb-2 border
          ${error 
            ? 'bg-rose-500/15 text-rose-300 border-rose-500/30' 
            : isThinking
            ? 'bg-amber-500/15 text-amber-300 border-amber-500/30 animate-pulse'
            : isSpeaking
            ? 'bg-fuchsia-500/20 text-fuchsia-300 border-fuchsia-500/35 animate-pulse'
            : 'bg-fuchsia-500/15 text-fuchsia-300 border-fuchsia-500/30'}`}>
          {error ? "Notice" : isThinking ? "চিন্তা করছে..." : isSpeaking ? "কথা বলছে..." : subtitle}
        </span>
        <h3 className="font-serif font-bold text-2xl text-white flex items-center justify-center gap-2">
          {title} <Sparkles className={`w-5 h-5 ${isThinking ? 'text-amber-400 animate-spin' : isLive ? 'text-fuchsia-400 animate-spin' : 'text-amber-400'}`} />
        </h3>
        
        {error ? (
          <p className="text-rose-400 text-sm mt-2 leading-relaxed font-medium">
            {error}
          </p>
        ) : (
          <p className="text-zinc-300 text-sm mt-2 leading-relaxed">
            {isConnecting 
              ? statusMessage 
              : isThinking 
              ? "লাইসা আপনার অনুরোধটি গভীরভাবে বিশ্লেষণ করছে..." 
              : isLive 
              ? (isSpeaking ? "লাইসা কথা বলছে..." : "লাইসা আপনার কথা শুনছে... সরাসরি বলুন!") 
              : description}
          </p>
        )}
      </div>

      {/* Real-time Subtitles / Live Transcript Card */}
      {(userSpeechText || activeSubtitle || isThinking) && (
        <div className="w-full max-w-md bg-[#141724]/95 backdrop-blur-md rounded-2xl p-4 border border-fuchsia-500/25 shadow-xl space-y-2.5 text-left z-10">
          {userSpeechText && (
            <div className="flex items-start gap-2 text-xs text-zinc-200">
              <span className="font-bold text-fuchsia-400 shrink-0">আপনি:</span>
              <p className="italic bg-white/[0.04] border border-white/[0.06] px-2.5 py-1.5 rounded-lg w-full">{userSpeechText}</p>
            </div>
          )}
          {isThinking && (
            <div className="flex items-center gap-2 text-xs text-amber-300 bg-amber-500/10 px-2.5 py-1.5 rounded-lg border border-amber-500/30 animate-pulse">
              <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-spin" />
              <span className="font-semibold">লাইসা উত্তর প্রসেস করছে...</span>
            </div>
          )}
          {activeSubtitle && !isThinking && (
            <div className="flex items-start gap-2 text-xs text-zinc-100">
              <span className="font-bold text-indigo-400 shrink-0">{title}:</span>
              <p className="bg-fuchsia-500/10 border border-fuchsia-500/20 px-2.5 py-1.5 rounded-lg w-full leading-relaxed font-medium">{activeSubtitle}</p>
            </div>
          )}
        </div>
      )}

      {/* Main Action Button */}
      <div className="flex flex-col items-center gap-3 z-10 w-full">
        <button
          onClick={toggleLive}
          disabled={isConnecting}
          className={`relative px-8 py-3.5 rounded-full flex items-center gap-3 font-bold text-sm transition-all shadow-xl cursor-pointer
            ${isThinking
              ? 'bg-gradient-to-r from-amber-600 via-rose-600 to-indigo-600 text-white animate-thinking-glow shadow-amber-950/60 ring-4 ring-amber-400/30'
              : isSpeaking
              ? 'bg-gradient-to-r from-rose-600 via-fuchsia-600 to-purple-600 text-white animate-haptic-glow shadow-fuchsia-950/60 ring-4 ring-fuchsia-400/30'
              : isLive 
              ? 'bg-rose-600 text-white hover:bg-rose-500 shadow-rose-950/60' 
              : error 
                ? 'bg-white text-zinc-950 hover:bg-zinc-200' 
                : 'bg-gradient-to-r from-indigo-600 via-fuchsia-600 to-rose-600 text-white hover:brightness-110 shadow-fuchsia-950/50'}
            disabled:opacity-50`}
        >
          {isConnecting ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              কানেক্ট হচ্ছে...
            </>
          ) : isThinking ? (
            <>
              <Sparkles className="w-5 h-5 text-amber-200 animate-spin" />
              লাইসা চিন্তা করছে...
            </>
          ) : isSpeaking ? (
            <>
              <Volume2 className="w-5 h-5 animate-bounce" />
              লাইসা কথা বলছে...
            </>
          ) : isLive ? (
            <>
              <MicOff className="w-5 h-5" />
              কথা বলা বন্ধ করুন
            </>
          ) : error ? (
            <>
              <RefreshCw className="w-5 h-5" />
              পুনরায় চেষ্টা করুন
            </>
          ) : (
            <>
              <Mic className="w-5 h-5" />
              লাইভ ভয়েসে কথা বলুন
            </>
          )}
        </button>

        {isLive && (
          <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold animate-pulse">
            <div className="w-2 h-2 bg-emerald-400 rounded-full" />
            Live Voice Active • সরাসরি বলুন
          </div>
        )}
      </div>

      {/* Voice Assistant Persona & Cadence Profile Selector */}
      <div className="w-full max-w-md z-10">
        <VoiceProfileSelector onProfileChanged={(p) => setVoiceProfile(p)} />
      </div>

      {/* Quick Prompt Recommendation Chips */}
      <div className="w-full max-w-md pt-2 z-10">
        <p className="text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-2.5 text-center">
          ১-ট্যাপে সরাসরি জানতে পারেন
        </p>
        <div className="flex flex-wrap gap-2 justify-center">
          {quickPrompts.map((prompt, idx) => (
            <button
              key={idx}
              onClick={() => {
                if (!isLive) {
                  startLive().then(() => sendVoiceQuery(prompt));
                } else {
                  sendVoiceQuery(prompt);
                }
              }}
              className="text-xs px-3 py-1.5 rounded-full bg-[#151824] hover:bg-fuchsia-500/15 hover:text-fuchsia-300 border border-white/10 hover:border-fuchsia-500/40 text-zinc-300 transition-all font-medium flex items-center gap-1.5 cursor-pointer"
            >
              <MessageSquare className="w-3 h-3 text-fuchsia-400" />
              {prompt}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
