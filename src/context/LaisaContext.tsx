import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from "react";
import { useLocation } from "react-router-dom";
import { Product } from "../types";
import { findBestVoiceForProfile } from "../lib/voiceProfiles";

export type SpeechTone = 
  | "warm_welcome"       
  | "persuasive_sales"     
  | "vip_consultant"      
  | "urgency_sweet"       
  | "styling_advice"      
  | "checkout_nudge";     

export interface LaisaContextType {
  isSpeaking: boolean;
  isMuted: boolean;
  isAudioEnabled: boolean;
  currentSpeech: string;
  speechTone: SpeechTone;
  volumeLevels: number[];
  sweetnessLevel: number;
  persuasionPower: number;
  history: CustomerInteractionHistory;
  speakText: (text: string, tone?: SpeechTone, options?: { force?: boolean; onEnd?: () => void }) => void;
  stopSpeaking: () => void;
  toggleMute: () => void;
  enableAudio: () => void;
  triggerWelcome: (options?: { force?: boolean }) => void;
  triggerProductPitch: (product: Product) => void;
  triggerCartEncouragement: (productTitle: string, total: number) => void;
  triggerTrialRoomGuidance: () => void;
  triggerOrderStatusGuidance: () => void;
  triggerHesitationRescue: () => void;
  setSpeechTone: (tone: SpeechTone) => void;
  setSweetnessLevel: (level: number) => void;
  setPersuasionPower: (level: number) => void;
}

export interface CustomerInteractionHistory {
  hasBeenGreeted: boolean;
  visitedRoutes: string[];
  viewedProductIds: number[];
  viewedCategories: string[];
  cartCount: number;
  dwellSeconds: number;
  lastAction: string;
  hasTriedVirtualRoom: boolean;
}

const TONE_PROFILES: Record<SpeechTone, { pitch: number; rate: number; label: string; sweetness: number }> = {
  warm_welcome: { pitch: 1.15, rate: 0.95, label: "মিষ্টি অভ্যর্থনা", sweetness: 10 },
  persuasive_sales: { pitch: 1.18, rate: 1.02, label: "আকর্ষণীয় অফার", sweetness: 9 },
  vip_consultant: { pitch: 1.08, rate: 0.92, label: "ভিআইপি পরামর্শ", sweetness: 8 },
  urgency_sweet: { pitch: 1.22, rate: 1.05, label: "সীমিত স্টক", sweetness: 9 },
  styling_advice: { pitch: 1.12, rate: 0.96, label: "স্টাইলিং পরামর্শ", sweetness: 9 },
  checkout_nudge: { pitch: 1.10, rate: 0.94, label: "ক্যাশ অন ডেলিভারি", sweetness: 10 }
};

const LaisaContext = createContext<LaisaContextType | undefined>(undefined);

export function LaisaProvider({ children }: { children: React.ReactNode }) {
  const location = useLocation();

  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isMuted, setIsMuted] = useState(() => localStorage.getItem("swapno:laisa_muted") === "true");
  const [isAudioEnabled, setIsAudioEnabled] = useState(false);
  const [currentSpeech, setCurrentSpeech] = useState<string>("");
  const [speechTone, setSpeechTone] = useState<SpeechTone>("warm_welcome");
  const [volumeLevels, setVolumeLevels] = useState<number[]>([15, 25, 45, 60, 30, 20]);
  const [sweetnessLevel, setSweetnessLevel] = useState(10);
  const [persuasionPower, setPersuasionPower] = useState(9);

  const [history, setHistory] = useState<CustomerInteractionHistory>(() => ({
    hasBeenGreeted: false,
    visitedRoutes: [location.pathname],
    viewedProductIds: [],
    viewedCategories: [],
    cartCount: 0,
    dwellSeconds: 0,
    lastAction: "entered_store",
    hasTriedVirtualRoom: location.pathname === "/trial"
  }));

  const waveAnimationRef = useRef<number | null>(null);
  const greetingTimerRef = useRef<NodeJS.Timeout | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const toggleMute = useCallback(() => {
    setIsMuted(prev => {
      const next = !prev;
      localStorage.setItem("swapno:laisa_muted", String(next));
      if (next && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        setIsSpeaking(false);
      }
      return next;
    });
  }, []);

  const enableAudio = useCallback(() => {
    setIsAudioEnabled(true);
    setIsMuted(false);
    localStorage.setItem("swapno:laisa_muted", "false");
  }, []);

  useEffect(() => {
    if (isSpeaking && !isMuted) {
      const updateWave = () => {
        const base = speechTone === "persuasive_sales" ? 40 : 25;
        setVolumeLevels(Array.from({ length: 7 }, () => Math.floor(base + Math.random() * 60)));
        waveAnimationRef.current = requestAnimationFrame(updateWave);
      };
      waveAnimationRef.current = requestAnimationFrame(updateWave);
    } else {
      if (waveAnimationRef.current) cancelAnimationFrame(waveAnimationRef.current);
      setVolumeLevels([10, 15, 20, 25, 20, 15, 10]);
    }
    return () => { if (waveAnimationRef.current) cancelAnimationFrame(waveAnimationRef.current); };
  }, [isSpeaking, isMuted, speechTone]);

  const speakText = useCallback((text: string, tone: SpeechTone = "warm_welcome", options?: { force?: boolean; onEnd?: () => void }) => {
    if (!text || !text.trim()) return;
    setCurrentSpeech(text);
    setSpeechTone(tone);

    if (isMuted && !options?.force) return;
    if (!('speechSynthesis' in window)) return;

    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "bn-BD";
      const profile = TONE_PROFILES[tone] || TONE_PROFILES.warm_welcome;
      utterance.pitch = profile.pitch;
      utterance.rate = profile.rate;

      const voices = window.speechSynthesis.getVoices();
      const bestVoice = findBestVoiceForProfile(voices);
      if (bestVoice) utterance.voice = bestVoice;

      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => { setIsSpeaking(false); if (options?.onEnd) options.onEnd(); };
      utterance.onerror = () => setIsSpeaking(false);

      utteranceRef.current = utterance;
      window.speechSynthesis.speak(utterance);
    } catch (err) {
      setIsSpeaking(false);
    }
  }, [isMuted]);

  const stopSpeaking = useCallback(() => {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    setIsSpeaking(false);
  }, []);

  const triggerWelcome = useCallback((options?: { force?: boolean }) => {
    if (history.hasBeenGreeted && !options?.force) return;
    
    const greetings = [
      "আসসালামু আলাইকুম! রেডবার্ড ইন্টারন্যাশনাল ও স্বপ্নকুঠিরের এক্সক্লুসিভ ফ্যাশন ওয়ার্ল্ডে আপনাকে স্বাগতম। আমাদের রেডবার্ড ইন্টারন্যাশনাল হচ্ছে একটি প্রিমিয়ার আন্তর্জাতিক পোশাক রপ্তানিকারক প্রতিষ্ঠান, তাই আমাদের প্রতিটি প্রোডাক্টই ১০০ ভাগ অরিজিনাল এক্সপোর্ট কোয়ালিটির। আপনি চাইলে গুগলে সার্চ করে আমাদের ওয়েবসাইট www.redbird-international.com ভিজিট করে আমাদের সম্পর্কে আরও বিস্তারিত জেনে নিতে পারেন। এটি মূলত আমাদের ওনার সুমন হোসাইন স্যারের ডিজিটাল বিজনেস কার্ড। আমি আপনার পার্সোনাল স্টাইলিস্ট লাইসা, আজ আপনাকে সেরা আউটলুকে সাজিয়ে দেব!",
      "হৃদয়কাড়া আভিজাত্যে স্বাগতম! আমি লাইসা। আপনি জেনে খুশি হবেন যে স্বপ্নকুঠির মূলত রেডবার্ড ইন্টারন্যাশনালের একটি বিশেষায়িত শাখা। আন্তর্জাতিক বাজারে পোশাক রপ্তানির দীর্ঘ অভিজ্ঞতায় আমরা আপনাকে দিচ্ছি সেরা মানের নিশ্চয়তা। আমাদের সম্পর্কে নিশ্চিত হতে এবং ওনার সুমন হোসাইন স্যারের ডিজিটাল বিজনেস কার্ড দেখতে ভিজিট করুন www.redbird-international.com।",
    ];
    const greeting = greetings[Math.floor(Math.random() * greetings.length)];
    speakText(greeting, "warm_welcome");
    setHistory(prev => ({ ...prev, hasBeenGreeted: true, lastAction: "greeted" }));
  }, [speakText, history.hasBeenGreeted]);

  const triggerProductPitch = useCallback((product: Product) => {
    let pitch = `অসাধারণ পছন্দ! '${product.title}' আমাদের রেডবার্ড ইন্টারন্যাশনালের একটি সিগনেচার কালেকশন। আন্তর্জাতিক বাজারে আমরা যে মানের পোশাক সরবরাহ করি, সেই একই প্রিমিয়াম এক্সপোর্ট কোয়ালিটি আপনি এখানে পাচ্ছেন। আমাদের ওনার সুমন হোসাইন স্যার, যিনি ফরিদপুরের সন্তান এবং একজন এআই ও সফটওয়্যার এক্সপার্ট, তিনি নিজে প্রতিটি পণ্যের মান নিশ্চিত করেন। মাত্র ${product.price} টাকায় এমন কোয়ালিটি আপনি আর কোথাও পাবেন না!`;
    speakText(pitch, "persuasive_sales");
    setHistory(prev => ({
      ...prev,
      viewedProductIds: Array.from(new Set([...prev.viewedProductIds, product.id])),
      viewedCategories: Array.from(new Set([...prev.viewedCategories, product.category])),
      lastAction: `viewed_product_${product.id}`
    }));
  }, [speakText]);

  const triggerCartEncouragement = useCallback((productTitle: string, total: number) => {
    const message = total >= 2000 
      ? `অভিনন্দন! আপনার কার্টে '${productTitle}' সফলভাবে যুক্ত হয়েছে এবং আপনি সম্পূর্ণ ফ্রি হোম ডেলিভারির যোগ্যতা অর্জন করেছেন!`
      : `চমৎকার পছন্দ! '${productTitle}' কার্টে যোগ হয়েছে। আর মাত্র ${2000 - total} টাকার পোশাক যোগ করলেই পাচ্ছেন সারা বাংলাদেশে ফ্রি ডেলিভারি!`;
    speakText(message, "checkout_nudge");
    setHistory(prev => ({ ...prev, cartCount: prev.cartCount + 1, lastAction: `added_to_cart_${productTitle}` }));
  }, [speakText]);

  const triggerTrialRoomGuidance = useCallback(() => {
    speakText("ভার্চুয়াল ট্রায়াল রুমে আপনাকে স্বাগতম!", "styling_advice");
    setHistory(prev => ({ ...prev, hasTriedVirtualRoom: true, lastAction: "entered_trial_room" }));
  }, [speakText]);

  const triggerOrderStatusGuidance = useCallback(() => {
    speakText("আপনার অর্ডারের বর্তমান অবস্থা জানতে আমাদের উন্নত ট্র্যাকিং সিস্টেম ব্যবহার করুন। রেডবার্ড ইন্টারন্যাশনালের ওয়ারহাউস থেকে পণ্যটি বর্তমানে কোথায় আছে, তা আপনি রিয়েল-টাইম দেখতে পাবেন। শুধু আপনার অর্ডার আইডিটি ইনপুট দিন!", "vip_consultant");
    setHistory(prev => ({ ...prev, lastAction: "entered_order_status" }));
  }, [speakText]);

  const triggerHesitationRescue = useCallback(() => {
    speakText("একটু দ্বিধা লাগছে কি? আপনি জেনে আশ্বস্ত হবেন যে আমরা কোনো সাধারণ শপ নই, রেডবার্ড ইন্টারন্যাশনাল একটি আন্তর্জাতিক পোশাক রপ্তানিকারক প্রতিষ্ঠান। আপনি সরাসরি আমাদের ওনার সুমন হোসাইন স্যারের সাথেও যোগাযোগ করতে পারেন। তিনি একজন এআই ও কোডিং এক্সপার্ট। স্যারের কন্টাক্ট ডিটেইলস এবং ডিজিটাল বিজনেস কার্ড পেতে ভিজিট করুন www.redbird-international.com। আমাদের সম্পর্কে আরও জানতে গুগলে সার্চ করে দেখুন!", "urgency_sweet");
  }, [speakText]);

  useEffect(() => {
    const path = location.pathname;
    setHistory(prev => ({ ...prev, visitedRoutes: Array.from(new Set([...prev.visitedRoutes, path])) }));
    if (path === "/trial") {
      triggerTrialRoomGuidance();
    } else if (path === "/order-status") {
      triggerOrderStatusGuidance();
    } else if (path === "/" && !history.hasBeenGreeted) {
      if (greetingTimerRef.current) clearTimeout(greetingTimerRef.current);
      greetingTimerRef.current = setTimeout(() => {
        if (!history.hasBeenGreeted) {
          triggerWelcome();
        }
      }, 2500);
    }
    return () => { if (greetingTimerRef.current) clearTimeout(greetingTimerRef.current); };
  }, [location.pathname, triggerWelcome, triggerTrialRoomGuidance, history.hasBeenGreeted]);

  useEffect(() => {
    const interval = setInterval(() => {
      setHistory(prev => {
        const nextSeconds = prev.dwellSeconds + 5;
        if (nextSeconds === 60 && prev.cartCount === 0 && prev.hasBeenGreeted) {
          triggerHesitationRescue();
        }
        return { ...prev, dwellSeconds: nextSeconds };
      });
    }, 5000);
    return () => clearInterval(interval);
  }, [history.hasBeenGreeted, history.cartCount, triggerHesitationRescue]);

  return (
    <LaisaContext.Provider value={{
      isSpeaking, isMuted, isAudioEnabled, currentSpeech, speechTone, volumeLevels, 
      sweetnessLevel, persuasionPower, history,
      speakText, stopSpeaking, toggleMute, enableAudio, triggerWelcome,
      triggerProductPitch, triggerCartEncouragement, triggerTrialRoomGuidance, triggerOrderStatusGuidance, triggerHesitationRescue,
      setSpeechTone, setSweetnessLevel, setPersuasionPower
    }}>
      {children}
    </LaisaContext.Provider>
  );
}

export function useLaisa() {
  const context = useContext(LaisaContext);
  if (!context) throw new Error("useLaisa must be used within LaisaProvider");
  return context;
}
