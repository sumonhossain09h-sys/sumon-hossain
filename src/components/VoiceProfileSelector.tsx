import React, { useState, useEffect } from "react";
import { 
  Volume2, Sparkles, Check, Play, Pause, Settings, 
  Sliders, X, Heart, Briefcase, Flame, Leaf, HelpCircle 
} from "lucide-react";
import { 
  VoiceProfile, 
  VoiceProfileId, 
  VOICE_PROFILES, 
  getSavedVoiceProfile, 
  saveVoiceProfile,
  findBestVoiceForProfile 
} from "../lib/voiceProfiles";

interface VoiceProfileSelectorProps {
  onProfileChanged?: (profile: VoiceProfile) => void;
  compact?: boolean;
}

export default function VoiceProfileSelector({ onProfileChanged, compact = false }: VoiceProfileSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeProfile, setActiveProfile] = useState<VoiceProfile>(getSavedVoiceProfile);
  const [isPlayingPreview, setIsPlayingPreview] = useState<string | null>(null);
  const [customRate, setCustomRate] = useState<number>(activeProfile.rate);
  const [customPitch, setCustomPitch] = useState<number>(activeProfile.pitch);
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    const handleVoiceChange = (e: any) => {
      const id = e.detail?.profileId;
      if (id && VOICE_PROFILES[id as VoiceProfileId]) {
        setActiveProfile(VOICE_PROFILES[id as VoiceProfileId]);
      }
    };

    window.addEventListener("swapno:voice_profile_changed", handleVoiceChange);
    return () => {
      window.removeEventListener("swapno:voice_profile_changed", handleVoiceChange);
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleSelect = (profile: VoiceProfile) => {
    setActiveProfile(profile);
    setCustomRate(profile.rate);
    setCustomPitch(profile.pitch);
    saveVoiceProfile(profile.id);
    if (onProfileChanged) {
      onProfileChanged(profile);
    }
  };

  const handlePreviewVoice = (profile: VoiceProfile, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();

    if (!("speechSynthesis" in window)) {
      console.warn("Speech synthesis is not supported in this browser.");
      return;
    }

    window.speechSynthesis.cancel();

    if (isPlayingPreview === profile.id) {
      setIsPlayingPreview(null);
      return;
    }

    setIsPlayingPreview(profile.id);

    const utterance = new SpeechSynthesisUtterance(profile.sampleText);
    utterance.lang = "bn-BD";
    utterance.rate = profile.id === activeProfile.id ? customRate : profile.rate;
    utterance.pitch = profile.id === activeProfile.id ? customPitch : profile.pitch;

    const voices = window.speechSynthesis.getVoices();
    const voice = findBestVoiceForProfile(voices);
    if (voice) {
      utterance.voice = voice;
    }

    utterance.onend = () => setIsPlayingPreview(null);
    utterance.onerror = () => setIsPlayingPreview(null);

    window.speechSynthesis.speak(utterance);
  };

  const handleApplyCustomSettings = () => {
    const updatedProfile = {
      ...activeProfile,
      rate: customRate,
      pitch: customPitch
    };
    setActiveProfile(updatedProfile);
    saveVoiceProfile(activeProfile.id);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2000);
    if (onProfileChanged) {
      onProfileChanged(updatedProfile);
    }
  };

  if (compact) {
    return (
      <div className="relative inline-block">
        <button
          onClick={() => setIsOpen(true)}
          className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-medium border border-white/20 backdrop-blur-md transition-all shadow-sm"
          title="লাইসার ভয়েস প্রোফাইল পরিবর্তন করুন"
        >
          <span>{activeProfile.icon}</span>
          <span className="font-bold">{activeProfile.nameBn}</span>
          <Settings className="w-3.5 h-3.5 text-neutral-300" />
        </button>

        {isOpen && (
          <VoiceModal 
            onClose={() => {
              setIsOpen(false);
              if ("speechSynthesis" in window) window.speechSynthesis.cancel();
              setIsPlayingPreview(null);
            }}
            activeProfile={activeProfile}
            onSelect={handleSelect}
            onPreview={handlePreviewVoice}
            isPlayingPreview={isPlayingPreview}
            customRate={customRate}
            setCustomRate={setCustomRate}
            customPitch={customPitch}
            setCustomPitch={setCustomPitch}
            onApplyCustom={handleApplyCustomSettings}
            savedSuccess={savedSuccess}
          />
        )}
      </div>
    );
  }

  return (
    <div className="bg-neutral-900/90 text-white rounded-2xl p-4 border border-white/10 shadow-lg backdrop-blur-md space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-rose-500 to-amber-500 flex items-center justify-center text-sm shadow-md">
            {activeProfile.icon}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-300">লাইসার ভয়েস পার্সোনা</h4>
              <span className="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 text-[10px] font-bold border border-rose-500/30">
                স্বাভাবিক কণ্ঠ
              </span>
            </div>
            <p className="text-sm font-bold text-white">{activeProfile.nameBn} ({activeProfile.nameEn})</p>
          </div>
        </div>

        <button
          onClick={() => setIsOpen(true)}
          className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-neutral-200 hover:text-white transition-colors flex items-center gap-1.5 border border-white/10"
        >
          <Sliders className="w-3.5 h-3.5" />
          <span>প্রোফাইল পরিবর্তন</span>
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {Object.values(VOICE_PROFILES).map((prof) => {
          const isSelected = prof.id === activeProfile.id;
          return (
            <button
              key={prof.id}
              onClick={() => handleSelect(prof)}
              className={`p-2.5 rounded-xl text-left border transition-all relative ${
                isSelected 
                  ? "bg-rose-950/60 border-rose-500 shadow-md ring-1 ring-rose-500" 
                  : "bg-white/5 border-white/10 hover:bg-white/10"
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-base">{prof.icon}</span>
                {isSelected && (
                  <span className="w-4 h-4 rounded-full bg-rose-500 flex items-center justify-center text-[10px] text-white font-bold">
                    ✓
                  </span>
                )}
              </div>
              <div className="text-xs font-bold text-white truncate">{prof.nameBn}</div>
              <div className="text-[10px] text-neutral-400 truncate">{prof.nameEn}</div>
            </button>
          );
        })}
      </div>

      {isOpen && (
        <VoiceModal 
          onClose={() => {
            setIsOpen(false);
            if ("speechSynthesis" in window) window.speechSynthesis.cancel();
            setIsPlayingPreview(null);
          }}
          activeProfile={activeProfile}
          onSelect={handleSelect}
          onPreview={handlePreviewVoice}
          isPlayingPreview={isPlayingPreview}
          customRate={customRate}
          setCustomRate={setCustomRate}
          customPitch={customPitch}
          setCustomPitch={setCustomPitch}
          onApplyCustom={handleApplyCustomSettings}
          savedSuccess={savedSuccess}
        />
      )}
    </div>
  );
}

// Full-featured Modal with Live Audio Previews and Slider Controls
function VoiceModal({
  onClose,
  activeProfile,
  onSelect,
  onPreview,
  isPlayingPreview,
  customRate,
  setCustomRate,
  customPitch,
  setCustomPitch,
  onApplyCustom,
  savedSuccess
}: {
  onClose: () => void;
  activeProfile: VoiceProfile;
  onSelect: (p: VoiceProfile) => void;
  onPreview: (p: VoiceProfile, e?: React.MouseEvent) => void;
  isPlayingPreview: string | null;
  customRate: number;
  setCustomRate: (val: number) => void;
  customPitch: number;
  setCustomPitch: (val: number) => void;
  onApplyCustom: () => void;
  savedSuccess: boolean;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        className="bg-neutral-900 border border-white/20 text-white rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl relative overflow-hidden max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Decorative Glow */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-rose-600/15 rounded-full blur-3xl pointer-events-none" />

        {/* Modal Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/10 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-rose-500 to-amber-500 flex items-center justify-center shadow-lg">
              <Sparkles className="w-5 h-5 text-amber-200" />
            </div>
            <div>
              <h3 className="text-lg font-serif font-bold text-white">লাইসার কণ্ঠস্বর ও বাচনভঙ্গি সেটিংস</h3>
              <p className="text-xs text-neutral-400">ন্যাচারাল ও কম রোবোটিক সাউন্ডের জন্য ভয়েস প্রোফাইল নির্বাচন করুন</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-full text-neutral-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Profiles List */}
        <div className="space-y-4 py-4 overflow-y-auto flex-1 pr-1">
          <div className="space-y-3">
            {Object.values(VOICE_PROFILES).map((profile) => {
              const isSelected = profile.id === activeProfile.id;
              const isPlaying = isPlayingPreview === profile.id;

              return (
                <div
                  key={profile.id}
                  onClick={() => onSelect(profile)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer relative ${
                    isSelected 
                      ? "bg-rose-950/40 border-rose-500/80 shadow-lg ring-1 ring-rose-500/50" 
                      : "bg-white/5 border-white/10 hover:bg-white/10"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3.5">
                      <span className="text-2xl mt-0.5">{profile.icon}</span>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-bold text-white">{profile.nameBn}</h4>
                          <span className="text-[11px] font-medium text-neutral-400">({profile.nameEn})</span>
                          {isSelected && (
                            <span className="px-2 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-bold">
                              সক্রিয় প্রোফাইল
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-amber-300/90 font-medium">{profile.taglineBn}</p>
                        <p className="text-xs text-neutral-300 leading-relaxed pt-0.5">{profile.descriptionBn}</p>
                      </div>
                    </div>

                    {/* Preview Button */}
                    <button
                      type="button"
                      onClick={(e) => onPreview(profile, e)}
                      className={`p-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shrink-0 ${
                        isPlaying 
                          ? "bg-rose-600 text-white shadow-md animate-pulse" 
                          : "bg-white/10 hover:bg-white/20 text-neutral-200 hover:text-white"
                      }`}
                      title="কণ্ঠস্বর প্রিভিউ শুনুন"
                    >
                      {isPlaying ? (
                        <>
                          <Pause className="w-4 h-4" />
                          <span className="hidden sm:inline">থামান</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-4 h-4" />
                          <span className="hidden sm:inline">শুনুন</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Precision Fine-Tuning Sliders */}
          <div className="bg-white/5 p-4 rounded-2xl border border-white/10 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-neutral-300 flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-rose-400" />
                <span>অ্যাডভান্সড স্পিচ টিউনিং (Fine-Tuning)</span>
              </span>
              <button
                onClick={() => {
                  setCustomRate(activeProfile.rate);
                  setCustomPitch(activeProfile.pitch);
                }}
                className="text-[11px] text-neutral-400 hover:text-rose-300 underline"
              >
                রিসেট
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Rate Slider */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs text-neutral-300">
                  <span>কথা বলার গতি (Speed):</span>
                  <span className="font-mono text-rose-400 font-bold">{customRate.toFixed(2)}x</span>
                </div>
                <input
                  type="range"
                  min="0.75"
                  max="1.3"
                  step="0.05"
                  value={customRate}
                  onChange={(e) => setCustomRate(parseFloat(e.target.value))}
                  className="w-full accent-rose-500 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-neutral-500">
                  <span>ধীরলয় (0.75x)</span>
                  <span>স্বাভাবিক (1.0x)</span>
                  <span>দ্রুত (1.3x)</span>
                </div>
              </div>

              {/* Pitch Slider */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs text-neutral-300">
                  <span>কণ্ঠের পিচ/উচ্চতা (Pitch):</span>
                  <span className="font-mono text-amber-400 font-bold">{customPitch.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min="0.8"
                  max="1.4"
                  step="0.05"
                  value={customPitch}
                  onChange={(e) => setCustomPitch(parseFloat(e.target.value))}
                  className="w-full accent-amber-500 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-neutral-500">
                  <span>গম্ভীর (0.8)</span>
                  <span>স্বাভাবিক (1.1)</span>
                  <span>উঁচু (1.4)</span>
                </div>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-between">
              <button
                type="button"
                onClick={() => onPreview(activeProfile)}
                className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-white flex items-center gap-1.5 transition-colors"
              >
                <Volume2 className="w-4 h-4 text-amber-300" />
                <span>টেস্ট সাউন্ড শুনুন</span>
              </button>

              <button
                type="button"
                onClick={onApplyCustom}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-xs font-bold text-white flex items-center gap-1.5 transition-colors shadow-md"
              >
                <Check className="w-4 h-4" />
                <span>{savedSuccess ? "সংরক্ষিত হয়েছে!" : "টিউনিং সংরক্ষণ করুন"}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="pt-4 border-t border-white/10 flex items-center justify-between shrink-0">
          <p className="text-[11px] text-neutral-400">
            নির্বাচিত প্রোফাইল ব্রাউজারে স্বয়ংক্রিয়ভাবে সংরক্ষিত থাকবে।
          </p>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-white text-neutral-900 hover:bg-neutral-100 text-xs font-bold transition-all shadow-md"
          >
            সম্পন্ন
          </button>
        </div>
      </div>
    </div>
  );
}
