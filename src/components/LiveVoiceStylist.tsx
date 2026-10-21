import React, { useState, useEffect, useRef } from "react";
import { 
  Mic, MicOff, Sparkles, Volume2, VolumeX, ArrowRight, ShoppingBag, 
  Shirt, RefreshCw, Check, Flame, Star, Palette, Lightbulb, Compass, Loader2
} from "lucide-react";
import { INITIAL_PRODUCTS } from "../data/products";
import { Product } from "../types";
import { useShop } from "../context/ShopContext";
import { Link } from "react-router-dom";
import VoiceProfileSelector from "./VoiceProfileSelector";
import { VoiceProfile, getSavedVoiceProfile, findBestVoiceForProfile } from "../lib/voiceProfiles";
import LaisaVisualizer, { LaisaVisualizerState } from "./LaisaVisualizer";
import { useSpeechRecognition } from "../hooks/useSpeechRecognition";

interface StylistResponse {
  lookTitle: string;
  advice: string;
  tips: string[];
  colorPalette: string[];
  productIds: number[];
}

const VOICE_PROMPT_SUGGESTIONS = [
  { text: "অফিসের মিটিং ও সেমি-ফরমাল লুক সাজিয়ে দাও", icon: "👔", tag: "Office" },
  { text: "এই গরমে সুতির আরামদায়ক ক্যাজুয়াল আউটফিট কি?", icon: "☀️", tag: "Summer" },
  { text: "মেয়েদের মার্জিত ও ট্রেন্ডি ডেনিম লুক দেখাও", icon: "🌸", tag: "Women" },
  { text: "সান্ধ্যকালীন পার্টি বা আড্ডার স্টাইলিশ কম্বিনেশন", icon: "✨", tag: "Party" },
  { text: "বাচ্চাদের উৎসবের নরম সুতি পোশাকের পরামর্শ", icon: "🎈", tag: "Kids" },
  { text: "চিনো প্যান্টের সাথে কোন রঙের টি-শার্ট মানাবে?", icon: "🎨", tag: "Matching" },
];

export default function LiveVoiceStylist() {
  const { addToCart, setSelectedProduct } = useShop();
  
  // Text Input & AI Styling State
  const [manualQuery, setManualQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [stylistResult, setStylistResult] = useState<StylistResponse | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [activeOccasion, setActiveOccasion] = useState("all");
  const [voiceProfile, setVoiceProfile] = useState<VoiceProfile>(getSavedVoiceProfile);

  // Sync with global voice profile selection
  useEffect(() => {
    const handleVoiceChange = () => {
      setVoiceProfile(getSavedVoiceProfile());
    };
    window.addEventListener("swapno:voice_profile_changed", handleVoiceChange);
    return () => window.removeEventListener("swapno:voice_profile_changed", handleVoiceChange);
  }, []);

  // Browser SpeechRecognition Integration via custom hook
  const {
    isListening,
    transcript,
    interimTranscript,
    fullTranscript,
    volumeLevels,
    errorMessage: speechError,
    startListening,
    stopListening,
    resetTranscript,
    triggerHaptic,
  } = useSpeechRecognition({
    lang: "bn-BD",
    continuous: false,
    interimResults: true,
    onResult: (finalText, interimText) => {
      const activeText = finalText || interimText;
      if (activeText) {
        setManualQuery(activeText);
      }
    },
    onEnd: (captured) => {
      const queryToSubmit = captured || manualQuery;
      if (queryToSubmit && queryToSubmit.trim()) {
        askStylist(queryToSubmit.trim());
      }
    },
  });

  // Setup initial default recommendation
  useEffect(() => {
    setStylistResult({
      lookTitle: "সিগনেচার এক্সপোর্ট ক্যাজুয়াল লুক",
      advice: "স্বপ্ন কুঠিরে স্বাগতম! আমি লাইসা—আপনার লাইভ ভয়েস ফ্যাশন স্টাইলিস্ট। উপরের মাইক্রোফোনে ট্যাপ করে আপনার প্রশ্ন করুন, আমি আপনার পছন্দ ও অকেশন অনুযায়ী সেরা পোশাক সাজিয়ে দেব।",
      tips: [
        "১০০% কম্বড সুতির টি-শার্ট ও স্ট্রেচ টুইল চিনোর কম্বিনেশন সারাদিন স্বস্তি দেয়।",
        "হালকা শেডের টি-শার্টের সাথে নেভি বা অলিভ চিনো পরিপাটি কনট্রাস্ট তৈরি করে।",
        "সাইজ নিয়ে বিন্দুমাত্র সংশয় থাকলে আমাদের ৭ দিনের সম্পূর্ণ ফ্রি সাইজ এক্সচেঞ্জ সুবিধা আছে।"
      ],
      colorPalette: ["Navy Blue", "Pure White", "Khaki Beige"],
      productIds: [1, 2, 6]
    });

    return () => {
      stopListening();
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Voice synthesis speaker configured with chosen Voice Profile
  const speakAdvice = (text: string) => {
    if (isMuted || !('speechSynthesis' in window)) return;
    
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "bn-BD";
    utterance.rate = voiceProfile.rate;
    utterance.pitch = voiceProfile.pitch;

    const voices = window.speechSynthesis.getVoices();
    const bestVoice = findBestVoiceForProfile(voices);

    if (bestVoice) {
      utterance.voice = bestVoice;
    }

    utterance.onstart = () => {
      setIsSpeaking(true);
      triggerHaptic([15, 30, 15]);
    };
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  // Submit Query to AI Stylist Backend
  const askStylist = async (userQuery: string, customOccasion?: string) => {
    if (!userQuery.trim()) return;

    stopListening();
    setIsLoading(true);
    setManualQuery(userQuery);
    triggerHaptic([20, 35, 20]);

    try {
      const res = await fetch("/api/stylist/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: userQuery,
          occasion: customOccasion || activeOccasion,
          voiceTone: voiceProfile.toneInstruction,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setStylistResult(data);
        if (!isMuted && data.advice) {
          speakAdvice(data.advice);
        }
      }
    } catch (err) {
      console.error("Error asking stylist:", err);
      // Friendly fallback
      setStylistResult({
        lookTitle: "সিগনেচার ক্যাজুয়াল কম্বিনেশন",
        advice: "আপনার পছন্দের জন্য আমাদের প্রিমিয়াম চিনো প্যান্ট ও কম্বড কটন টি-শার্ট চমৎকার মানাবে। শতভাগ এক্সপোর্ট ফেব্রিক আপনাকে সারাদিন আরামদায়ক রাখবে।",
        tips: [
          "হালকা স্নিকার্সের সাথে ক্লাসিক চিনো রোল-আপ করে পরুন।",
          "১০০% কম্বড সুতি গরমে ঘাম শুষে নেয় সহজে।",
          "ফ্রি সাইজ এক্সচেঞ্জের সুযোগ থাকায় সাইজ নিয়ে কোনো ভয় নেই।"
        ],
        colorPalette: ["Navy Blue", "White", "Khaki"],
        productIds: [1, 2]
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleMicToggle = () => {
    if (isSpeaking) {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      setIsSpeaking(false);
      return;
    }

    if (isListening) {
      stopListening();
    } else {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      setIsSpeaking(false);
      resetTranscript();
      startListening();
    }
  };

  // Compute active visualizer status
  const visualizerStatus: LaisaVisualizerState = isListening
    ? "listening"
    : isLoading
    ? "thinking"
    : isSpeaking
    ? "speaking"
    : speechError
    ? "error"
    : "idle";

  // Resolve recommended products from state productIds
  const recommendedProducts: Product[] = (stylistResult?.productIds || [1, 2])
    .map(id => INITIAL_PRODUCTS.find(p => p.id === id))
    .filter(Boolean) as Product[];

  return (
    <section id="voice-stylist" className="scroll-mt-28 relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-neutral-950 via-neutral-900 to-stone-950 text-white border border-neutral-800 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.6)] p-6 sm:p-10 md:p-14 my-10">
      
      {/* Ambient Lighting Spots */}
      <div className="absolute top-0 right-1/4 w-[450px] h-[450px] bg-rose-600/15 rounded-full blur-[130px] pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-[450px] h-[450px] bg-amber-500/15 rounded-full blur-[140px] pointer-events-none" />

      <div className="relative z-10 max-w-6xl mx-auto space-y-10">
        
        {/* Header Title & Badges */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-white/10">
          <div>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-white/15 backdrop-blur-md text-xs font-bold text-amber-300 mb-3">
              <Sparkles className="w-3.5 h-3.5 text-rose-400" />
              <span>AI Fashion Concierge • লাইভ ভয়েস স্টাইলিস্ট</span>
            </div>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-white tracking-tight">
              কথা বলুন আপনার ব্যক্তিগত <br className="hidden sm:inline" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-300 via-amber-200 to-indigo-200 italic">
                এআই ফ্যাশন স্টাইলিস্ট 'লাইসা'র সাথে
              </span>
            </h2>
            <p className="text-sm sm:text-base text-neutral-300 max-w-2xl mt-2 font-normal">
              ব্রাউজারের মাইক্রোফোন চালু করে যেকোনো অনুষ্ঠানের পোশাক, সাইজ বা কালার কম্বিনেশন নিয়ে প্রশ্ন করুন। লাইসা আপনাকে মিষ্টি বাংলায় পরামর্শ ও নিখুঁত পোশাক সাজিয়ে দেবে।
            </p>
          </div>

          {/* Voice State Controls */}
          <div className="flex flex-wrap items-center gap-3">
            <VoiceProfileSelector compact={true} onProfileChanged={(p) => setVoiceProfile(p)} />

            <button
              onClick={() => {
                if (isSpeaking) {
                  window.speechSynthesis.cancel();
                  setIsSpeaking(false);
                } else if (stylistResult?.advice) {
                  speakAdvice(stylistResult.advice);
                }
              }}
              className={`px-3.5 py-2 rounded-xl border text-xs font-semibold flex items-center gap-2 transition-all backdrop-blur-md ${
                isSpeaking 
                  ? "bg-rose-500/20 border-rose-500/40 text-rose-300 animate-pulse" 
                  : "bg-white/10 border-white/15 text-neutral-300 hover:text-white"
              }`}
            >
              {isSpeaking ? <Volume2 className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4" />}
              <span>{isSpeaking ? "লাইসা কথা বলছেন..." : "ভয়েস শুনুন"}</span>
            </button>

            <button
              onClick={() => {
                setIsMuted(!isMuted);
                if (!isMuted && 'speechSynthesis' in window) {
                  window.speechSynthesis.cancel();
                  setIsSpeaking(false);
                }
              }}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-neutral-300 transition-colors"
              title={isMuted ? "Unmute Voice" : "Mute Voice"}
            >
              {isMuted ? <VolumeX className="w-4 h-4 text-neutral-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
            </button>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* INTERACTIVE LAISA VOICE VISUALIZER & SPEECH RECOGNITION                   */}
        {/* ========================================================================= */}
        <div className="space-y-6">
          <LaisaVisualizer
            status={visualizerStatus}
            volumeLevels={volumeLevels}
            transcript={transcript}
            interimTranscript={interimTranscript}
            subtitle={stylistResult?.advice ? stylistResult.advice : ""}
            onMicClick={handleMicToggle}
            onStopSpeaking={() => {
              if ('speechSynthesis' in window) {
                window.speechSynthesis.cancel();
              }
              setIsSpeaking(false);
            }}
            isMuted={isMuted}
            onToggleMute={() => {
              const nextMuted = !isMuted;
              setIsMuted(nextMuted);
              if (nextMuted && 'speechSynthesis' in window) {
                window.speechSynthesis.cancel();
                setIsSpeaking(false);
              }
            }}
          />

          {/* Controls Bar: Manual Text Search & Voice Profile Selector */}
          <div className="bg-white/[0.04] backdrop-blur-xl rounded-3xl p-6 sm:p-8 border border-white/10 shadow-2xl space-y-6">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-xs text-neutral-300">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span>লাইসার সাথে সরাসরি বাংলায় কথা বলুন অথবা পছন্দের প্রশ্নটি লিখে বা সিলেক্ট করে পরামর্শ নিন:</span>
              </div>

              {/* Manual Text Query Input Fallback */}
              <form 
                onSubmit={(e) => {
                  e.preventDefault();
                  if (manualQuery.trim() && !isListening) {
                    askStylist(manualQuery.trim());
                  }
                }}
                className="w-full md:w-80 flex items-center gap-2"
              >
                <input
                  type="text"
                  value={manualQuery}
                  onChange={(e) => setManualQuery(e.target.value)}
                  placeholder="যেমন: চিনো প্যান্টের সাথে কি মানাবে?..."
                  className="w-full px-4 py-2.5 rounded-xl bg-neutral-900/90 border border-neutral-700 text-xs text-white placeholder:text-neutral-500 focus:outline-none focus:border-amber-400"
                />
                <button
                  type="submit"
                  disabled={isLoading || !manualQuery.trim()}
                  className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white text-xs font-bold shrink-0 transition-all disabled:opacity-40 shadow-sm"
                  title="প্রশ্ন পাঠান"
                >
                  {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
                </button>
              </form>
            </div>

            {/* Voice Assistant Persona & Natural Voice Profile Menu */}
            <div className="pt-4 border-t border-white/10">
              <VoiceProfileSelector onProfileChanged={(p) => setVoiceProfile(p)} />
            </div>

            {/* Quick 1-Tap Voice Prompt Suggestions */}
            <div className="pt-4 border-t border-white/10">
              <span className="block text-[11px] font-bold text-neutral-400 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5 text-amber-400" /> ১-ক্লিক স্টাইল সাজেশন (ট্যাপ করে শুনুন):
              </span>
              <div className="flex flex-wrap gap-2">
                {VOICE_PROMPT_SUGGESTIONS.map((item, idx) => (
                  <button
                    key={idx}
                    onClick={() => askStylist(item.text, item.tag.toLowerCase())}
                    disabled={isLoading}
                    className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs text-neutral-200 hover:text-white transition-all flex items-center gap-1.5 hover:scale-105 active:scale-95 shadow-sm"
                  >
                    <span>{item.icon}</span>
                    <span>{item.text}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* AI-GENERATED STYLING RECOMMENDATIONS & CURATED LOOKBOOK                   */}
        {/* ========================================================================= */}
        {isLoading ? (
          <div className="py-20 flex flex-col items-center justify-center text-center space-y-4">
            <div className="w-16 h-16 rounded-full border-4 border-rose-500 border-t-transparent animate-spin flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-amber-300" />
            </div>
            <div>
              <p className="text-lg font-serif font-bold text-white">লাইসা স্টাইল অ্যানালাইসিস করছেন...</p>
              <p className="text-xs text-neutral-400 mt-1">এক্সপোর্ট কালেকশন থেকে পারফেক্ট কম্বিনেশন তৈরি করা হচ্ছে</p>
            </div>
          </div>
        ) : stylistResult ? (
          <div className="space-y-8 animate-in fade-in duration-500">
            
            {/* Stylist Look Card */}
            <div className="bg-gradient-to-r from-neutral-900 via-neutral-900/90 to-stone-900 rounded-3xl p-6 sm:p-8 border border-white/10 shadow-xl">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                
                {/* Advice & Persona */}
                <div className="lg:col-span-8 space-y-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-3 py-1 rounded-full bg-rose-600/20 text-rose-400 border border-rose-500/30 text-xs font-bold uppercase">
                      Curated Look
                    </span>
                    <h3 className="text-2xl sm:text-3xl font-serif font-bold text-white">
                      {stylistResult.lookTitle}
                    </h3>
                  </div>

                  <div className="p-4 rounded-2xl bg-white/[0.05] border border-white/10 flex items-start gap-3.5">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-rose-500 to-amber-500 flex items-center justify-center shrink-0 shadow-md">
                      <Sparkles className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <span className="text-[11px] font-bold uppercase text-amber-300 tracking-wider block">
                        লাইসার ব্যক্তিগত স্টাইলিং পরামর্শ:
                      </span>
                      <p className="text-sm sm:text-base text-neutral-200 leading-relaxed font-medium mt-1">
                        "{stylistResult.advice}"
                      </p>
                    </div>
                  </div>

                  {/* 3 Styling Tips */}
                  <div className="space-y-2 pt-2">
                    <span className="text-xs font-bold uppercase text-neutral-400 tracking-wider flex items-center gap-1.5">
                      <Lightbulb className="w-3.5 h-3.5 text-amber-400" /> স্টাইলিং সিক্রেটস ও ট্রিপস:
                    </span>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-neutral-300">
                      {stylistResult.tips.map((tip, idx) => (
                        <li key={idx} className="flex items-start gap-2 bg-neutral-950/40 p-2.5 rounded-xl border border-white/5">
                          <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Color Palette & Accolades */}
                <div className="lg:col-span-4 bg-neutral-950/70 p-5 rounded-2xl border border-white/10 space-y-4">
                  <div>
                    <span className="text-xs font-bold uppercase text-neutral-400 tracking-wider flex items-center gap-1.5 mb-2">
                      <Palette className="w-3.5 h-3.5 text-rose-400" /> মানানসই কালার প্যালেট:
                    </span>
                    <div className="flex items-center gap-2">
                      {stylistResult.colorPalette.map((color, idx) => (
                        <div key={idx} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 border border-white/10 text-xs font-medium">
                          <span className="w-2.5 h-2.5 rounded-full bg-amber-300" />
                          <span>{color}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-2 border-t border-white/10 space-y-2 text-xs text-neutral-400">
                    <div className="flex items-center gap-2 text-neutral-300">
                      <Flame className="w-3.5 h-3.5 text-rose-500" />
                      <span>১০০% অথেনটিক এক্সপোর্ট কোয়ালিটি</span>
                    </div>
                    <div className="flex items-center gap-2 text-neutral-300">
                      <RefreshCw className="w-3.5 h-3.5 text-amber-400" />
                      <span>৭ দিনের ফ্রি সাইজ এক্সচেঞ্জ গ্যারান্টি</span>
                    </div>
                  </div>
                </div>

              </div>
            </div>

            {/* Recommended Products Grid */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-lg font-serif font-bold text-white flex items-center gap-2">
                  <ShoppingBag className="w-4 h-4 text-rose-400" />
                  <span>এই লুকের জন্য নির্বাচিত পোশাক ({recommendedProducts.length}টি)</span>
                </h4>
                <a href="#products-section" className="text-xs text-amber-300 hover:underline flex items-center gap-1">
                  <span>সব কালেকশন দেখুন</span>
                  <ArrowRight className="w-3 h-3" />
                </a>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {recommendedProducts.map((product) => (
                  <div 
                    key={product.id}
                    className="bg-neutral-900 rounded-2xl border border-neutral-800 overflow-hidden hover:border-neutral-700 transition-all group flex flex-col justify-between shadow-lg"
                  >
                    <div>
                      {/* Product Image */}
                      <div className="relative aspect-[4/3] overflow-hidden bg-neutral-950">
                        <img 
                          src={product.image} 
                          alt={product.title} 
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full bg-neutral-950/80 backdrop-blur-md text-[10px] font-bold text-white border border-white/10">
                          {product.category}
                        </span>
                        <div className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full bg-amber-400 text-neutral-950 text-[10px] font-black flex items-center gap-1">
                          <Star className="w-3 h-3 fill-current" />
                          <span>{product.rating}</span>
                        </div>
                      </div>

                      {/* Info */}
                      <div className="p-4 space-y-2">
                        <h5 className="font-bold text-sm text-white line-clamp-1">{product.title}</h5>
                        <p className="text-xs text-neutral-400 line-clamp-2">{product.description}</p>
                        
                        <div className="flex items-center justify-between pt-1">
                          <span className="text-base font-black text-amber-300">{product.price}</span>
                          <span className="text-[11px] text-emerald-400 font-semibold">ইন-স্টক</span>
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="p-4 pt-0 grid grid-cols-2 gap-2">
                      <button
                        onClick={() => addToCart(product)}
                        className="py-2 px-3 rounded-xl bg-white text-neutral-950 font-bold text-xs hover:bg-neutral-200 transition-colors flex items-center justify-center gap-1.5 shadow-sm active:scale-95"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>ব্যাগে নিন</span>
                      </button>

                      <Link
                        to="/trial"
                        className="py-2 px-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white font-semibold text-xs transition-colors flex items-center justify-center gap-1.5"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                        <span>ভার্চুয়াল ট্রাই</span>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        ) : null}

      </div>
    </section>
  );
}
