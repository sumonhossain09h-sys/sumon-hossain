export type VoiceProfileId = "warm" | "professional" | "energetic" | "calm";

export interface VoiceProfile {
  id: VoiceProfileId;
  nameBn: string;
  nameEn: string;
  taglineBn: string;
  descriptionBn: string;
  icon: string;
  rate: number;
  pitch: number;
  geminiVoice: "Aoede" | "Kore" | "Fenrir" | "Puck";
  sampleText: string;
  toneInstruction: string;
}

export const VOICE_PROFILES: Record<VoiceProfileId, VoiceProfile> = {
  warm: {
    id: "warm",
    nameBn: "স্নেহময়ী ও আন্তরিক",
    nameEn: "Warm & Caring",
    taglineBn: "মিষ্টি ও ঘরোয়া আন্তরিক বাচনভঙ্গি",
    descriptionBn: "লাইসা কথা বলবে একদম আপন মানুষের মতো—ধীরস্থির, মার্জিত ও মিষ্টি বাঙালি সুরে, যা কোনোভাবেই রোবোটিক মনে হবে না।",
    icon: "💖",
    rate: 0.92,
    pitch: 1.08,
    geminiVoice: "Aoede",
    sampleText: "আসসালামু আলাইকুম! স্বপ্ন কুঠিরে আপনাকে পেয়ে খুব আনন্দ লাগছে। আপনার জন্য সেরা পোশাকটি বেছে দিতে আমি লাইসা সাথে আছি।",
    toneInstruction: "Speak in a very warm, affectionate, natural Bangladeshi Bengali tone. Use friendly, caring words (e.g., 'প্রিয় গ্রাহক', 'আপনার জন্য এটা অসম্ভব সুন্দর মানাবে', 'একদম দ্বিধা করবেন না'). Avoid stiff or robotic phrases."
  },
  professional: {
    id: "professional",
    nameBn: "স্মার্ট ও প্রফেশনাল",
    nameEn: "Professional & Polished",
    taglineBn: "কর্পোরেট, পরিশীলিত ও স্পষ্ট কণ্ঠ",
    descriptionBn: "অফিসিয়াল, আত্মবিশ্বাসী ও আধুনিক স্টাইলিস্ট ভঙ্গি। ফেব্রিক কোয়ালিটি, সাইজিং স্পেসিফিকেশন ও তথ্যনিষ্ঠ তথ্যের জন্য উপযুক্ত।",
    icon: "👔",
    rate: 1.0,
    pitch: 1.05,
    geminiVoice: "Kore",
    sampleText: "শুভদিন! স্বপ্ন কুঠিরে আপনাকে শুভেচ্ছা। আপনার পছন্দসই আউটফিট, সাইজিং ও ডেলিভারি সংক্রান্ত যেকোনো তথ্য আমি নিমেষেই দিচ্ছি।",
    toneInstruction: "Speak in a crisp, highly articulate, polite and professional Bangladeshi standard Bengali. Be direct, knowledgeable, and elegant like a luxury boutique consultant."
  },
  energetic: {
    id: "energetic",
    nameBn: "প্রাণবন্ত ও উৎসবমুখর",
    nameEn: "Energetic & Joyful",
    taglineBn: "উচ্ছ্বসিত, চটপটে ও ফ্যাশন-ফরওয়ার্ড",
    descriptionBn: "উৎসব, ঈদ, পার্টি লুক ও ট্রেন্ডি ড্রেসআপের জন্য দারুণ চনমনে কণ্ঠ। শপিংয়ের অনুভূতিকে করে তোলে রোমাঞ্চকর।",
    icon: "✨",
    rate: 1.05,
    pitch: 1.22,
    geminiVoice: "Puck",
    sampleText: "দারুণ! স্বপ্ন কুঠিরে নতুন সব কালারফুল এক্সপোর্ট কালেকশন এখন লাইভ! চলুন দেখে নিই কোন লুকটি আপনাকে সবচেয়ে গ্ল্যামারাস করে তুলবে!",
    toneInstruction: "Speak with high enthusiasm, joyful cadence, and energetic expression in natural conversational Bengali. Use lively encouraging words (e.g., 'ওয়াও!', 'একদম চমৎকার!', 'সুপার ট্রেন্ডি!')."
  },
  calm: {
    id: "calm",
    nameBn: "শান্ত ও স্নিগ্ধ",
    nameEn: "Calm & Mindful",
    taglineBn: "ধীরলয়, প্রশান্তিদায়ক ও চিন্তাশীল পরামর্শ",
    descriptionBn: "ক্লান্তিহীন, মৃদু ও প্রশান্তময় কণ্ঠস্বর। আরামদায়ক ফেব্রিক, সুতি পোশাক ও রিল্যাক্সড পরিধানের জন্য নিখুঁত সঙ্গী।",
    icon: "🌿",
    rate: 0.88,
    pitch: 0.98,
    geminiVoice: "Aoede",
    sampleText: "স্বাগতম। আপনার সারাদিনের স্বস্তি ও আভিজাত্যের কথা মাথায় রেখে ১০০% সুতি ও আরামদায়ক ফ্যাশন পরামর্শ দিচ্ছি।",
    toneInstruction: "Speak in a serene, gentle, unhurried, peaceful tone. Emphasize comfort, softness, and elegant simplicity in natural Bengali."
  }
};

export const DEFAULT_VOICE_PROFILE: VoiceProfileId = "warm";

export function getSavedVoiceProfile(): VoiceProfile {
  if (typeof window === "undefined") return VOICE_PROFILES[DEFAULT_VOICE_PROFILE];
  const savedId = localStorage.getItem("swapno_laisa_voice_profile") as VoiceProfileId;
  return VOICE_PROFILES[savedId] || VOICE_PROFILES[DEFAULT_VOICE_PROFILE];
}

export function saveVoiceProfile(id: VoiceProfileId): void {
  if (typeof window !== "undefined") {
    localStorage.setItem("swapno_laisa_voice_profile", id);
    window.dispatchEvent(new CustomEvent("swapno:voice_profile_changed", { detail: { profileId: id } }));
  }
}

// Find best natural female voice matching Bengali
export function findBestVoiceForProfile(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  if (!voices || voices.length === 0) return null;

  // 1. Explicit Bangladesh Bengali female
  const bnBdFemale = voices.find(v => 
    (v.lang === "bn-BD" || v.lang === "bn_BD") && 
    /female|woman|girl|susan|maya|zira|swara|bangla/i.test(v.name)
  );
  if (bnBdFemale) return bnBdFemale;

  // 2. Any Bengali voice with female priority
  const bnAny = voices.find(v => v.lang.startsWith("bn") && /female|woman|girl/i.test(v.name)) ||
                voices.find(v => v.lang.startsWith("bn"));
  if (bnAny) return bnAny;

  // 3. Indian English / South Asian female voice (much more natural rhythm for Bangla transliteration)
  const southAsianFemale = voices.find(v => 
    (v.lang === "en-IN" || v.lang.includes("IN")) && 
    /female|woman|veena|priya|neerja|heera|sangeeta/i.test(v.name)
  );
  if (southAsianFemale) return southAsianFemale;

  // 4. Natural female voices (Samantha, Victoria, Karen, Zira, Google UK Female)
  const naturalFemale = voices.find(v => 
    /google.*female|natural|samantha|victoria|karen|zira|jenny/i.test(v.name)
  );
  return naturalFemale || voices.find(v => /female/i.test(v.name)) || null;
}
