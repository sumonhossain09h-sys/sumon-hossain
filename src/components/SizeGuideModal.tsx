import { useState, useEffect, useMemo } from "react";
import { 
  X, Ruler, Sparkles, Check, ArrowRight, ShieldCheck, 
  ChevronRight, Sliders, RefreshCw, MessageCircle, Info, Award,
  HelpCircle, UserCheck, CheckCircle2, RotateCcw
} from "lucide-react";
import { useShop } from "../context/ShopContext";
import { 
  SIZE_CATEGORIES, 
  SizeCategoryConfig, 
  findMatchingCategoryConfig, 
  calculateRecommendedSize,
  estimateBodyChestInches,
  RecommendedFitResult
} from "../data/sizeGuideData";

const STORAGE_KEY = "swapno_saved_fit_profile";

interface SavedFitProfile {
  heightFeet: number;
  heightInches: number;
  weightKg: number;
  chestInches: number;
  waistInches?: number;
  fitPreference: "Slim Fit" | "Regular Fit" | "Relaxed Fit";
  unitSystem: "imperial" | "metric";
}

export default function SizeGuideModal() {
  const { 
    isSizeGuideOpen, 
    closeSizeGuide, 
    sizeGuideCategory, 
    sizeGuideSelectCallback,
    selectedProduct 
  } = useShop();

  // Active Category configuration
  const [selectedCatId, setSelectedCatId] = useState<string>("pants");
  const [unitSystem, setUnitSystem] = useState<"imperial" | "metric">("imperial");
  const [unitDisplay, setUnitDisplay] = useState<"in" | "cm">("in");
  const [activeSubTab, setActiveSubTab] = useState<"calculator" | "chart" | "howToMeasure">("calculator");
  const [highlightedSize, setHighlightedSize] = useState<string | null>(null);

  // Smart Size Calculator State (Height, Weight, Chest, Waist, Fit Preference)
  const [heightFeet, setHeightFeet] = useState<number>(5);
  const [heightInches, setHeightInches] = useState<number>(7);
  const [weightKg, setWeightKg] = useState<number>(68);
  const [chestInches, setChestInches] = useState<number>(38);
  const [waistInches, setWaistInches] = useState<number>(32);
  const [fitPreference, setFitPreference] = useState<"Slim Fit" | "Regular Fit" | "Relaxed Fit">("Regular Fit");
  const [saveProfile, setSaveProfile] = useState<boolean>(true);
  const [appliedNotification, setAppliedNotification] = useState<string | null>(null);
  const [showChestHelp, setShowChestHelp] = useState<boolean>(false);

  // Load saved fit profile if available
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const profile: SavedFitProfile = JSON.parse(saved);
        if (profile.heightFeet) setHeightFeet(profile.heightFeet);
        if (profile.heightInches !== undefined) setHeightInches(profile.heightInches);
        if (profile.weightKg) setWeightKg(profile.weightKg);
        if (profile.chestInches) setChestInches(profile.chestInches);
        if (profile.waistInches) setWaistInches(profile.waistInches);
        if (profile.fitPreference) setFitPreference(profile.fitPreference);
        if (profile.unitSystem) setUnitSystem(profile.unitSystem);
      }
    } catch (e) {
      // fallback to defaults
    }
  }, []);

  // Preselect category when opened based on product or context
  useEffect(() => {
    if (isSizeGuideOpen) {
      const match = findMatchingCategoryConfig(sizeGuideCategory || selectedProduct?.category || selectedProduct?.title);
      setSelectedCatId(match.id);
      setHighlightedSize(null);
    }
  }, [isSizeGuideOpen, sizeGuideCategory, selectedProduct]);

  // Handle ESC key press
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isSizeGuideOpen) {
        closeSizeGuide();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isSizeGuideOpen, closeSizeGuide]);

  // Save profile to localStorage when changed if saveProfile is enabled
  useEffect(() => {
    if (saveProfile) {
      const profile: SavedFitProfile = {
        heightFeet,
        heightInches,
        weightKg,
        chestInches,
        waistInches,
        fitPreference,
        unitSystem,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    }
  }, [heightFeet, heightInches, weightKg, chestInches, waistInches, fitPreference, unitSystem, saveProfile]);

  const activeCategory: SizeCategoryConfig = useMemo(() => {
    return SIZE_CATEGORIES.find(c => c.id === selectedCatId) || SIZE_CATEGORIES[0];
  }, [selectedCatId]);

  // Real-time calculation based on height, weight, and chest!
  const recommendation: RecommendedFitResult = useMemo(() => {
    return calculateRecommendedSize(
      activeCategory,
      heightFeet,
      heightInches,
      weightKg,
      fitPreference,
      chestInches,
      waistInches
    );
  }, [activeCategory, heightFeet, heightInches, weightKg, fitPreference, chestInches, waistInches]);

  // Auto-estimate chest based on height & weight
  const handleAutoEstimateChest = () => {
    const est = estimateBodyChestInches(heightFeet, heightInches, weightKg);
    setChestInches(est);
  };

  const handleApplySize = (size: string) => {
    if (sizeGuideSelectCallback) {
      sizeGuideSelectCallback(size);
    }
    setAppliedNotification(`সাইজ '${size}' সফলভাবে নির্বাচন করা হয়েছে!`);
    setTimeout(() => {
      setAppliedNotification(null);
      closeSizeGuide();
    }, 1200);
  };

  if (!isSizeGuideOpen) return null;

  // Conversions for Metric/Imperial display
  const totalHeightCm = Math.round((heightFeet * 12 + heightInches) * 2.54);
  const weightLbs = Math.round(weightKg * 2.20462);
  const chestCm = Math.round(chestInches * 2.54);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/80 backdrop-blur-md animate-fadeIn"
      onClick={closeSizeGuide}
      role="dialog"
      aria-modal="true"
      aria-labelledby="size-guide-title"
    >
      <div
        className="bg-[#0D0F16] text-zinc-100 rounded-[2rem] w-full max-w-4xl max-h-[92vh] flex flex-col shadow-2xl border border-white/10 overflow-hidden relative animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Toast alert when size is selected */}
        {appliedNotification && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-50 bg-emerald-600 text-white px-5 py-2.5 rounded-full shadow-2xl flex items-center gap-2 text-xs font-bold animate-bounce border border-emerald-400/50">
            <Check className="w-4 h-4" />
            <span>{appliedNotification}</span>
          </div>
        )}

        {/* Modal Header */}
        <div className="px-6 py-4.5 border-b border-white/[0.08] flex items-center justify-between bg-[#090B11]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-rose-500/20 to-amber-500/20 border border-amber-500/30 text-amber-400 flex items-center justify-center shadow-md shrink-0">
              <Ruler className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 id="size-guide-title" className="text-lg sm:text-xl font-serif font-bold text-white leading-tight">
                  ইন্টারঅ্যাক্টিভ সাইজ গাইড ও ফিট ফাইন্ডার
                </h3>
              </div>
              <p className="text-xs text-zinc-400 mt-0.5">
                উচ্চতা, ওজন ও বুকের মাপ দিয়ে নিখুঁত সাইজ জেনে নিন · ৭ দিনের ফ্রি সাইজ এক্সচেঞ্জ
              </p>
            </div>
          </div>

          <button
            onClick={closeSizeGuide}
            className="w-9 h-9 rounded-full bg-white/[0.06] hover:bg-white/[0.14] border border-white/10 text-zinc-300 hover:text-white flex items-center justify-center transition-all hover:scale-105 shrink-0 ml-2 cursor-pointer"
            title="বন্ধ করুন (Esc)"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Category Horizontal Segmented Filter Bar */}
        <div className="px-6 py-2.5 bg-[#10121A] border-b border-white/[0.08] overflow-x-auto custom-scrollbar flex items-center gap-1.5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 shrink-0 mr-1 hidden sm:inline">
            পোশাকের ধরন:
          </span>
          {SIZE_CATEGORIES.map((cat) => {
            const isSelected = cat.id === selectedCatId;
            return (
              <button
                key={cat.id}
                onClick={() => {
                  setSelectedCatId(cat.id);
                  setHighlightedSize(null);
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all shrink-0 cursor-pointer border ${
                  isSelected
                    ? "bg-gradient-to-r from-rose-600 to-amber-500 text-white border-transparent shadow-md font-bold"
                    : "bg-[#090B11] text-zinc-300 border-white/10 hover:bg-white/[0.06] hover:text-white"
                }`}
              >
                <span>{cat.icon}</span>
                <span>{cat.nameBn}</span>
              </button>
            );
          })}
        </div>

        {/* Sub-view Navigation Bar (Smart Recommender vs Chart vs Instructions) */}
        <div className="px-6 py-2.5 bg-[#0D0F16] border-b border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1 bg-[#141722] border border-white/10 p-1 rounded-xl">
            <button
              onClick={() => setActiveSubTab("calculator")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                activeSubTab === "calculator"
                  ? "bg-white text-zinc-950 shadow-xs"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>🎯 স্মার্ট ফিট ফাইন্ডার</span>
            </button>
            <button
              onClick={() => setActiveSubTab("chart")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                activeSubTab === "chart"
                  ? "bg-white text-zinc-950 shadow-xs"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              <span>📊 পরিমাপের সম্পূর্ণ চার্ট</span>
            </button>
            <button
              onClick={() => setActiveSubTab("howToMeasure")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                activeSubTab === "howToMeasure"
                  ? "bg-white text-zinc-950 shadow-xs"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              <span>📐 মাপ নেওয়ার নিয়ম</span>
            </button>
          </div>

          {/* Unit Toggle */}
          <div className="flex items-center gap-1 text-xs">
            <span className="text-[11px] text-zinc-500 mr-1 hidden xs:inline">পরিমাপ একক:</span>
            <div className="inline-flex bg-[#141722] p-0.5 rounded-lg border border-white/10">
              <button
                onClick={() => {
                  setUnitSystem("imperial");
                  setUnitDisplay("in");
                }}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                  unitSystem === "imperial"
                    ? "bg-white text-zinc-950 shadow-xs font-bold"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                ইঞ্চি (Inches)
              </button>
              <button
                onClick={() => {
                  setUnitSystem("metric");
                  setUnitDisplay("cm");
                }}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                  unitSystem === "metric"
                    ? "bg-white text-zinc-950 shadow-xs font-bold"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                সেমি (CM)
              </button>
            </div>
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-6 overflow-y-auto flex-1 custom-scrollbar space-y-6">
          {/* VIEW 1: SMART FIT FINDER (HEIGHT / WEIGHT / CHEST) */}
          {activeSubTab === "calculator" && (
            <div className="space-y-6">
              {/* Context Header banner */}
              <div className="bg-gradient-to-r from-[#161925] via-[#121520] to-[#1D1219] text-white p-5 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border border-white/10 shadow-lg">
                <div>
                  <div className="flex items-center gap-2 text-xs font-bold text-amber-400 mb-1">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>ব্যক্তিগত শারীরিক পরিমাপ ক্যালকুলেটর</span>
                  </div>
                  <h4 className="text-base sm:text-lg font-bold font-serif text-white">
                    আপনার উচ্চতা, ওজন এবং বুকের মাপ লিখুন
                  </h4>
                  <p className="text-xs text-zinc-400 mt-1 max-w-xl">
                    নিচের পরিমাপগুলো পরিবর্তন করলেই ডানপাশের লাইভ কার্ডে আপনার জন্য নিখুঁত সাইজ ও ইজ (Ease) অ্যানালাইসিস দেখতে পাবেন।
                  </p>
                </div>

                <div className="flex items-center gap-2 text-xs text-emerald-300 bg-emerald-500/15 px-3 py-1.5 rounded-xl border border-emerald-500/30 shrink-0">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>৯৮% গ্রাহক সঠিক সাইজ পেয়েছেন</span>
                </div>
              </div>

              {/* Two Column Layout: Inputs on Left, Output Card on Right */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                {/* LEFT: INTERACTIVE MEASUREMENT INPUTS */}
                <div className="md:col-span-7 bg-[#121520] p-5 rounded-2xl border border-white/[0.08] space-y-5">
                  {/* 1. HEIGHT INPUT */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-zinc-200 flex items-center gap-1.5">
                        <span>১. আপনার উচ্চতা (Height)</span>
                      </label>
                      <span className="text-xs font-bold text-amber-300 bg-[#090B11] px-2.5 py-1 rounded-lg border border-white/10 font-mono tabular-nums">
                        {heightFeet} ফুট {heightInches} ইঞ্চি ({totalHeightCm} সেমি)
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <span className="text-[11px] text-zinc-400 block mb-1">ফিট (Feet):</span>
                        <select
                          value={heightFeet}
                          onChange={(e) => setHeightFeet(Number(e.target.value))}
                          className="w-full bg-[#090B11] border border-white/15 rounded-xl px-3 py-2 text-xs font-bold text-white focus:outline-none focus:ring-2 focus:ring-rose-500/50"
                        >
                          <option value={4}>৪ ফুট (4 ft)</option>
                          <option value={5}>৫ ফুট (5 ft)</option>
                          <option value={6}>৬ ফুট (6 ft)</option>
                        </select>
                      </div>

                      <div>
                        <span className="text-[11px] text-zinc-400 block mb-1">ইঞ্চি (Inches):</span>
                        <select
                          value={heightInches}
                          onChange={(e) => setHeightInches(Number(e.target.value))}
                          className="w-full bg-[#090B11] border border-white/15 rounded-xl px-3 py-2 text-xs font-bold text-white focus:outline-none focus:ring-2 focus:ring-rose-500/50"
                        >
                          {Array.from({ length: 12 }).map((_, i) => (
                            <option key={i} value={i}>
                              {i} ইঞ্চি ({i}″)
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Quick Height Presets */}
                    <div className="flex items-center gap-1.5 pt-1 overflow-x-auto no-scrollbar">
                      <span className="text-[10px] text-zinc-500 shrink-0">কুইক:</span>
                      {[
                        { ft: 5, in: 4, label: "5'4\"" },
                        { ft: 5, in: 6, label: "5'6\"" },
                        { ft: 5, in: 8, label: "5'8\"" },
                        { ft: 5, in: 10, label: "5'10\"" },
                        { ft: 6, in: 0, label: "6'0\"" }
                      ].map((preset) => (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => {
                            setHeightFeet(preset.ft);
                            setHeightInches(preset.in);
                          }}
                          className={`text-[10px] px-2.5 py-0.5 rounded-md border transition-all cursor-pointer font-mono ${
                            heightFeet === preset.ft && heightInches === preset.in
                              ? "bg-white text-zinc-950 border-white font-bold"
                              : "bg-[#090B11] text-zinc-400 border-white/10 hover:text-white hover:border-white/25"
                          }`}
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 2. WEIGHT INPUT */}
                  <div className="space-y-2 pt-3 border-t border-white/[0.08]">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-zinc-200">
                        ২. আপনার ওজন (Weight)
                      </label>
                      <span className="text-xs font-bold text-amber-300 bg-[#090B11] px-2.5 py-1 rounded-lg border border-white/10 font-mono tabular-nums">
                        {weightKg} কেজি ({weightLbs} পাউন্ড)
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setWeightKg(Math.max(40, weightKg - 1))}
                        className="w-8 h-8 rounded-lg bg-[#090B11] border border-white/15 hover:bg-white/10 text-zinc-200 font-bold text-sm flex items-center justify-center shrink-0 cursor-pointer"
                        title="১ কেজি কমান"
                      >
                        -
                      </button>
                      <input
                        type="range"
                        min={40}
                        max={115}
                        step={1}
                        value={weightKg}
                        onChange={(e) => setWeightKg(Number(e.target.value))}
                        className="flex-1 accent-rose-500 cursor-pointer h-2 bg-white/10 rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={() => setWeightKg(Math.min(115, weightKg + 1))}
                        className="w-8 h-8 rounded-lg bg-[#090B11] border border-white/15 hover:bg-white/10 text-zinc-200 font-bold text-sm flex items-center justify-center shrink-0 cursor-pointer"
                        title="১ কেজি বাড়ান"
                      >
                        +
                      </button>
                    </div>

                    <div className="flex justify-between text-[10px] text-zinc-500 tabular-nums">
                      <span>৪০ কেজি</span>
                      <span>৬৫ কেজি</span>
                      <span>৯০ কেজি</span>
                      <span>১১৫ কেজি</span>
                    </div>
                  </div>

                  {/* 3. CHEST / BUST MEASUREMENT INPUT */}
                  <div className="space-y-2 pt-3 border-t border-white/[0.08]">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <label className="text-xs font-bold text-zinc-200">
                          ৩. বুকের মাপ (Chest / Bust)
                        </label>
                        <button
                          type="button"
                          onClick={() => setShowChestHelp(!showChestHelp)}
                          className="text-zinc-400 hover:text-amber-300 cursor-pointer"
                          title="বুকের মাপ কীভাবে নিবেন?"
                        >
                          <HelpCircle className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        <div className="flex items-center bg-[#090B11] border border-white/15 rounded-lg px-2.5 py-1">
                          <input
                            type="number"
                            min={30}
                            max={54}
                            step={0.5}
                            value={chestInches}
                            onChange={(e) => setChestInches(Number(e.target.value))}
                            className="w-12 text-xs font-bold text-white bg-transparent outline-none text-right mr-1 font-mono"
                          />
                          <span className="text-[11px] font-semibold text-zinc-400">ইঞ্চি</span>
                        </div>
                        <span className="text-[11px] text-zinc-500 tabular-nums">({chestCm} সেমি)</span>
                      </div>
                    </div>

                    {showChestHelp && (
                      <div className="p-3 bg-amber-500/10 rounded-xl border border-amber-500/30 text-xs text-amber-200 space-y-1 animate-fadeIn">
                        <div className="font-bold flex items-center gap-1">
                          <Ruler className="w-3.5 h-3.5 text-amber-400" />
                          <span>বুকের মাপ নেওয়ার সঠিক নিয়ম:</span>
                        </div>
                        <p className="text-[11px] text-amber-200/80 leading-relaxed">
                          হাত দুটি স্বাভাবিকভাবে দুই পাশে রেখে ফিতাটি বগলের নিচ দিয়ে পিঠের ওপর দিয়ে বুকের সবচেয়ে স্ফীত অংশ বরাবর ধরে মাপ নিন। ফিতা বেশি শক্ত বা বেশি ঢিলে করবেন না।
                        </p>
                      </div>
                    )}

                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setChestInches(Math.max(30, Math.round((chestInches - 0.5) * 10) / 10))}
                        className="w-8 h-8 rounded-lg bg-[#090B11] border border-white/15 hover:bg-white/10 text-zinc-200 font-bold text-sm flex items-center justify-center shrink-0 cursor-pointer"
                        title="আধা ইঞ্চি কমান"
                      >
                        -
                      </button>
                      <input
                        type="range"
                        min={30}
                        max={54}
                        step={0.5}
                        value={chestInches}
                        onChange={(e) => setChestInches(Number(e.target.value))}
                        className="flex-1 accent-rose-500 cursor-pointer h-2 bg-white/10 rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={() => setChestInches(Math.min(54, Math.round((chestInches + 0.5) * 10) / 10))}
                        className="w-8 h-8 rounded-lg bg-[#090B11] border border-white/15 hover:bg-white/10 text-zinc-200 font-bold text-sm flex items-center justify-center shrink-0 cursor-pointer"
                        title="আধা ইঞ্চি বাড়ান"
                      >
                        +
                      </button>
                    </div>

                    <div className="flex items-center justify-between text-[10px] text-zinc-500">
                      <span>৩০ ইঞ্চি (S)</span>
                      <span>৩৮ ইঞ্চি (M)</span>
                      <span>৪৬ ইঞ্চি (XL)</span>
                      <button
                        type="button"
                        onClick={handleAutoEstimateChest}
                        className="text-amber-300 hover:text-amber-200 font-semibold underline cursor-pointer ml-auto"
                        title="উচ্চতা ও ওজনের অনুপাতে অটো পরিমাপ"
                      >
                        স্বয়ংক্রিয় গড় অনুমান
                      </button>
                    </div>
                  </div>

                  {/* 4. WAIST INPUT (SPECIFICALLY FOR PANTS / CHINOS) */}
                  {selectedCatId === "pants" && (
                    <div className="space-y-2 pt-3 border-t border-white/[0.08] animate-fadeIn">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-bold text-zinc-200">
                          ৪. প্যান্টের কোমর (Waist)
                        </label>
                        <span className="text-xs font-bold text-amber-300 bg-[#090B11] px-2.5 py-1 rounded-lg border border-white/10 font-mono tabular-nums">
                          {waistInches} ইঞ্চি ({Math.round(waistInches * 2.54)} সেমি)
                        </span>
                      </div>
                      <div className="grid grid-cols-6 gap-1.5">
                        {[28, 30, 32, 34, 36, 38].map((w) => (
                          <button
                            key={w}
                            type="button"
                            onClick={() => setWaistInches(w)}
                            className={`py-1.5 rounded-lg text-xs font-bold font-mono transition-all border cursor-pointer ${
                              waistInches === w
                                ? "bg-white text-zinc-950 border-white shadow-xs"
                                : "bg-[#090B11] text-zinc-300 border-white/10 hover:border-white/30"
                            }`}
                          >
                            {w}″
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* 5. FIT PREFERENCE */}
                  <div className="space-y-2 pt-3 border-t border-white/[0.08]">
                    <label className="block text-xs font-bold text-zinc-200">
                      {selectedCatId === "pants" ? "৫. কেমন ফিটিং পছন্দ করেন?" : "৪. কেমন ফিটিং পছন্দ করেন?"}
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {(["Slim Fit", "Regular Fit", "Relaxed Fit"] as const).map((pref) => {
                        const isPrefSelected = fitPreference === pref;
                        const labelBn =
                          pref === "Slim Fit"
                            ? "স্লিম ফিট"
                            : pref === "Regular Fit"
                            ? "রেগুলার ফিট"
                            : "ঢিলেঢালা / রিল্যাক্সড";
                        const easeTip = pref === "Slim Fit" ? "১″ ইজ" : pref === "Regular Fit" ? "২″ ইজ" : "৩.৫″ ইজ";
                        return (
                          <button
                            key={pref}
                            type="button"
                            onClick={() => setFitPreference(pref)}
                            className={`py-2 px-2 rounded-xl text-xs font-bold transition-all text-center cursor-pointer border ${
                              isPrefSelected
                                ? "bg-gradient-to-r from-rose-600 to-amber-500 text-white border-transparent shadow-md"
                                : "bg-[#090B11] text-zinc-300 border-white/10 hover:border-white/25 hover:text-white"
                            }`}
                          >
                            <div>{labelBn}</div>
                            <div className="text-[10px] font-normal opacity-80">{easeTip}</div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Save profile preference checkbox */}
                  <div className="pt-2 flex items-center justify-between text-xs text-zinc-400">
                    <label className="flex items-center gap-2 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={saveProfile}
                        onChange={(e) => setSaveProfile(e.target.checked)}
                        className="rounded accent-rose-500 w-3.5 h-3.5"
                      />
                      <span className="text-[11px]">আমার এই মাপগুলো ব্রাউজারে সংরক্ষণ করুন</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setHeightFeet(5);
                        setHeightInches(7);
                        setWeightKg(68);
                        setChestInches(38);
                        setWaistInches(32);
                        setFitPreference("Regular Fit");
                      }}
                      className="text-[11px] text-zinc-400 hover:text-amber-300 flex items-center gap-1 cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>রিসেট</span>
                    </button>
                  </div>
                </div>

                {/* RIGHT: LIVE RESULT & FIT ANALYSIS CARD */}
                <div className="md:col-span-5 bg-gradient-to-br from-[#161925] via-[#121520] to-[#1D1219] text-white p-6 rounded-2xl shadow-xl flex flex-col justify-between relative overflow-hidden border border-white/10">
                  <div className="absolute top-0 right-0 w-44 h-44 bg-amber-500/15 rounded-full blur-3xl pointer-events-none" />

                  <div className="space-y-4 relative z-10">
                    {/* Header Badge */}
                    <div className="flex items-center justify-between pb-3 border-b border-white/10">
                      <span className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5" /> ফিট ফাইন্ডার রেজাল্ট
                      </span>
                      <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[11px] font-bold px-2.5 py-0.5 rounded-full tabular-nums">
                        {recommendation.confidence}% একুরেট ম্যাচ
                      </span>
                    </div>

                    {/* Big Size Display */}
                    <div className="bg-white/[0.06] rounded-2xl p-5 backdrop-blur-md border border-white/15 text-center my-2 shadow-inner">
                      <p className="text-xs text-zinc-300">আপনার জন্য সবচেয়ে নিখুঁত সাইজ</p>
                      <div className="text-5xl font-black font-serif text-amber-300 my-2 tracking-tight">
                        {recommendation.recommendedSize}
                      </div>
                      <div className="inline-block bg-white/10 text-zinc-100 text-[11px] font-bold px-3 py-1 rounded-full border border-white/15">
                        {recommendation.fitNoteBn}
                      </div>
                    </div>

                    {/* Detailed Measurement Analysis Points */}
                    <div className="space-y-2 text-xs">
                      {recommendation.chestEaseNote && (
                        <div className="p-2.5 bg-white/[0.04] rounded-xl border border-white/10 flex items-start gap-2.5">
                          <span className="text-sm">🎽</span>
                          <div>
                            <span className="font-bold text-amber-200 block text-[11px]">বুকের ফিটিং (Chest Ease):</span>
                            <span className="text-zinc-300 leading-relaxed text-[11px]">
                              {recommendation.chestEaseNote}
                            </span>
                          </div>
                        </div>
                      )}

                      {recommendation.lengthNote && (
                        <div className="p-2.5 bg-white/[0.04] rounded-xl border border-white/10 flex items-start gap-2.5">
                          <span className="text-sm">📏</span>
                          <div>
                            <span className="font-bold text-amber-200 block text-[11px]">ঝুল ও লেন্থ (Length Fit):</span>
                            <span className="text-zinc-300 leading-relaxed text-[11px]">
                              {recommendation.lengthNote}
                            </span>
                          </div>
                        </div>
                      )}

                      {recommendation.alternateSize && (
                        <div className="p-2.5 bg-white/[0.04] rounded-xl border border-white/10 flex items-start gap-2.5 text-[11px] text-zinc-300">
                          <span className="text-sm">💡</span>
                          <div>
                            <span className="font-bold text-zinc-200 block">বিকল্প সাইজ পরামর্শ:</span>
                            <span>{recommendation.alternateNoteBn}</span>
                          </div>
                        </div>
                      )}
                    </div>

                    <p className="text-[11px] text-zinc-400 leading-relaxed bg-white/[0.04] p-3 rounded-xl border border-white/10">
                      {recommendation.explanationBn}
                    </p>
                  </div>

                  {/* Bottom Apply Action */}
                  <div className="pt-6 space-y-3 relative z-10">
                    <button
                      onClick={() => handleApplySize(recommendation.recommendedSize)}
                      className="w-full py-3.5 rounded-xl bg-gradient-to-r from-rose-600 via-red-600 to-amber-500 hover:brightness-110 text-white font-bold text-sm shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Check className="w-4 h-4" />
                      <span>এই সাইজটি পছন্দ করুন ({recommendation.recommendedSize})</span>
                    </button>

                    <div className="flex items-center justify-center gap-2 text-[11px] text-zinc-400">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>সাইজ না মিললে ৭ দিনের মধ্যে সম্পূর্ণ ফ্রি হোম রিপ্লেসমেন্ট</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* VIEW 2: COMPREHENSIVE SIZE MEASUREMENT CHART */}
          {activeSubTab === "chart" && (
            <div className="space-y-6 animate-fadeIn">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#121520] p-4 rounded-2xl border border-white/[0.08]">
                <div>
                  <h4 className="font-bold text-sm text-white">
                    {activeCategory.nameBn} - সম্পূর্ণ পরিমাপ চার্ট
                  </h4>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    প্রতিটি মাপ {unitDisplay === "in" ? "ইঞ্চিতে (Inches)" : "সেন্টিমিটারে (CM)"} দেওয়া হয়েছে।
                  </p>
                </div>

                <div className="text-xs text-zinc-200 font-semibold bg-[#090B11] px-3.5 py-2 rounded-xl border border-white/10 shrink-0 flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span>
                    প্রস্তাবিত সাইজ: <strong className="text-amber-300 font-mono">{recommendation.recommendedSize}</strong>
                  </span>
                </div>
              </div>

              {/* Table */}
              <div className="overflow-x-auto rounded-2xl border border-white/10 shadow-xl bg-[#121520] custom-scrollbar">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-[#090B11] text-zinc-200 text-[11px] uppercase tracking-wider font-semibold border-b border-white/10">
                      <th className="py-3.5 px-4 sticky left-0 bg-[#090B11] z-10 whitespace-nowrap">
                        সাইজ (Size)
                      </th>
                      {activeCategory.measurementColumns.map((col) => (
                        <th key={col.key} className="py-3.5 px-4 whitespace-nowrap">
                          {col.labelBn}
                        </th>
                      ))}
                      <th className="py-3.5 px-4 whitespace-nowrap text-amber-300">উপযুক্ত ওজন</th>
                      <th className="py-3.5 px-4 whitespace-nowrap text-amber-300">উপযুক্ত উচ্চতা</th>
                      <th className="py-3.5 px-4 text-right whitespace-nowrap">অ্যাকশন</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06] font-medium text-zinc-300">
                    {activeCategory.sizes.map((row) => {
                      const isHighlighted = (highlightedSize || recommendation.recommendedSize) === row.size;
                      return (
                        <tr
                          key={row.size}
                          onClick={() => setHighlightedSize(row.size)}
                          className={`transition-colors cursor-pointer ${
                            isHighlighted
                              ? "bg-amber-500/15 font-bold text-white"
                              : "hover:bg-white/[0.03]"
                          }`}
                        >
                          <td className="py-3.5 px-4 font-bold sticky left-0 bg-inherit z-10 whitespace-nowrap font-mono">
                            <div className="flex items-center gap-2">
                              <span>{row.label || row.size}</span>
                              {isHighlighted && (
                                <span className="text-[10px] bg-amber-400 text-zinc-950 px-1.5 py-0.2 rounded font-extrabold">
                                  সেরা ফিট
                                </span>
                              )}
                            </div>
                          </td>

                          {activeCategory.measurementColumns.map((col) => {
                            const valObj = row.measurements[col.key];
                            const displayVal = valObj ? valObj[unitDisplay] : "-";
                            return (
                              <td key={col.key} className="py-3.5 px-4 whitespace-nowrap font-mono tabular-nums">
                                <span>{displayVal}</span>
                                <span className="text-[10px] text-zinc-500 ml-0.5">{unitDisplay}</span>
                              </td>
                            );
                          })}

                          <td className="py-3.5 px-4 text-zinc-400 whitespace-nowrap">
                            {row.bestForWeightKg || "-"}
                          </td>

                          <td className="py-3.5 px-4 text-zinc-400 whitespace-nowrap">
                            {row.bestForHeightFt || "-"}
                          </td>

                          <td className="py-3.5 px-4 text-right whitespace-nowrap">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleApplySize(row.size);
                              }}
                              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                                isHighlighted
                                  ? "bg-gradient-to-r from-rose-600 to-amber-500 text-white shadow-sm"
                                  : "bg-white/10 hover:bg-white hover:text-zinc-950 text-zinc-200"
                              }`}
                            >
                              বাছাই করুন
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Explanatory notes below table */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
                <div className="p-3.5 bg-[#121520] rounded-xl border border-white/[0.08] text-xs">
                  <div className="font-bold text-white mb-1 flex items-center gap-1.5">
                    <Info className="w-3.5 h-3.5 text-sky-400" />
                    <span>প্রাক-ধৌত সুতি ফ্যাব্রিক</span>
                  </div>
                  <p className="text-zinc-400 leading-relaxed">
                    স্বপ্ন কুঠিরের প্রতিটি পোশাক প্রি-শ্রাঙ্ক, ধোয়ার পরেও সাইজ ছোট হয় না।
                  </p>
                </div>

                <div className="p-3.5 bg-[#121520] rounded-xl border border-white/[0.08] text-xs">
                  <div className="font-bold text-white mb-1 flex items-center gap-1.5">
                    <Sliders className="w-3.5 h-3.5 text-amber-400" />
                    <span>সাইজের মধ্যবর্তী অবস্থা?</span>
                  </div>
                  <p className="text-zinc-400 leading-relaxed">
                    আপনার মাপ যদি দুটি সাইজের মাঝে পড়ে, তবে কমফোর্ট বা ঢিলেঢালা পরতে বড় সাইজ বেছে নিন।
                  </p>
                </div>

                <div className="p-3.5 bg-[#121520] rounded-xl border border-white/[0.08] text-xs">
                  <div className="font-bold text-white mb-1 flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                    <span>৭ দিনের ফ্রি সাইজ রিপ্লেসমেন্ট</span>
                  </div>
                  <p className="text-zinc-400 leading-relaxed">
                    পণ্য হাতে পেয়ে সাইজ না মিললে আমরা সম্পূর্ণ বিনামূল্যে হোম এক্সচেঞ্জ করি।
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* VIEW 3: HOW TO MEASURE GUIDE */}
          {activeSubTab === "howToMeasure" && (
            <div className="space-y-6 animate-fadeIn">
              {/* Top Banner */}
              <div className="bg-gradient-to-r from-[#161925] to-[#1D1219] border border-white/10 text-white p-5 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <h4 className="font-serif font-bold text-lg text-amber-300">
                    কীভাবে শরীরের সঠিক মাপ নিবেন?
                  </h4>
                  <p className="text-xs text-zinc-300 mt-1 max-w-xl leading-relaxed">
                    সঠিকভাবে পরিমাপ নিলে ৯৯% ক্ষেত্রে পোশাক এক চান্সেই নিখুঁত ফিট হয়। নিচে উল্লেখিত সহজ টিপসগুলো অনুসরণ করুন।
                  </p>
                </div>
                <div className="text-3xl">📐</div>
              </div>

              {/* Step by step cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {activeCategory.measuringTipsBn.map((tip, idx) => (
                  <div key={idx} className="p-4 bg-[#121520] rounded-2xl border border-white/[0.08] space-y-2">
                    <h5 className="font-bold text-white text-xs flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-gradient-to-br from-rose-600 to-amber-500 text-white flex items-center justify-center text-[10px] font-bold">
                        {idx + 1}
                      </span>
                      <span>{tip.title}</span>
                    </h5>
                    <p className="text-xs text-zinc-400 leading-relaxed pl-7">{tip.instruction}</p>
                  </div>
                ))}

                {/* Flat measurement trick */}
                <div className="p-4 bg-emerald-500/10 rounded-2xl border border-emerald-500/30 space-y-2 sm:col-span-2">
                  <h5 className="font-bold text-emerald-300 text-xs flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-emerald-400" />
                    <span>প্রো টিপ: ফ্ল্যাট গার্মেন্ট মেজারমেন্ট টেকনিক (সবচেয়ে সহজ উপায়)</span>
                  </h5>
                  <p className="text-xs text-zinc-300 leading-relaxed">
                    নিজের শরীরের মাপ নেওয়া যদি কঠিন মনে হয়, তবে আপনার আলমারির সবচেয়ে পছন্দের এবং আরামদায়ক ফিটিং পোশাকটি একটি সমতল টেবিল বা বিছানায় মেলে দিন। ফিতা দিয়ে তার কোমর বা বুকের মাপ নিয়ে আমাদের সাইজ চার্টের সাথে মিলিয়ে সাইজ নির্বাচন করুন। এটি ৯৯% ক্ষেত্রে নির্ভুল ফল দেয়!
                  </p>
                </div>
              </div>

              {/* Visual Body Diagram Reference */}
              <div className="p-5 bg-[#121520] rounded-2xl border border-white/[0.08] space-y-4">
                <h5 className="font-bold text-xs uppercase tracking-wider text-zinc-300">
                  শরীরের বিভিন্ন অংশের পরিমাপের স্ট্যান্ডার্ড পয়েন্ট
                </h5>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                  <div className="p-3 bg-[#090B11] rounded-xl border border-white/[0.08]">
                    <span className="text-2xl block mb-1">👔</span>
                    <span className="text-xs font-bold text-white block">বুকের মাপ (Chest/Bust)</span>
                    <span className="text-[11px] text-zinc-400">বগলের ঠিক নিচ বরাবর সম্পূর্ণ পরিধি</span>
                  </div>
                  <div className="p-3 bg-[#090B11] rounded-xl border border-white/[0.08]">
                    <span className="text-2xl block mb-1">👖</span>
                    <span className="text-xs font-bold text-white block">কোমরের মাপ (Waist)</span>
                    <span className="text-[11px] text-zinc-400">নাভির কাছে স্বাভাবিক শ্বাস রেখে পরিধি</span>
                  </div>
                  <div className="p-3 bg-[#090B11] rounded-xl border border-white/[0.08]">
                    <span className="text-2xl block mb-1">📏</span>
                    <span className="text-xs font-bold text-white block">হিপের মাপ (Hip)</span>
                    <span className="text-[11px] text-zinc-400">নিতম্বের সবচেয়ে স্ফীত অংশের পরিধি</span>
                  </div>
                  <div className="p-3 bg-[#090B11] rounded-xl border border-white/[0.08]">
                    <span className="text-2xl block mb-1">📐</span>
                    <span className="text-xs font-bold text-white block">ঝুল বা লেন্থ (Length)</span>
                    <span className="text-[11px] text-zinc-400">কাঁধ/কোমর থেকে পোশাকের শেষ প্রান্ত</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer / Reassurance Hotline Bar */}
        <div className="px-6 py-3.5 bg-[#090B11] border-t border-white/[0.08] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-zinc-400">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>
              <strong className="text-zinc-200">স্বপ্ন কুঠির গ্যারান্টি:</strong> সাইজ না মিললে পণ্য পাওয়ার ৭ দিনের মধ্যে সম্পূর্ণ ফ্রি হোম রিপ্লেসমেন্ট।
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <a
              href="https://wa.me/8801700000000?text=Hello%20Swapno%20Kutheir%2C%20I%20need%20help%20with%20sizing"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-bold text-emerald-300 hover:text-emerald-200 flex items-center gap-1.5 bg-emerald-500/15 hover:bg-emerald-500/25 px-3 py-1.5 rounded-xl border border-emerald-500/30 transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5 text-emerald-400" />
              <span>হোয়াটসঅ্যাপে সাইজ পরামর্শ</span>
            </a>

            <button
              onClick={closeSizeGuide}
              className="px-4 py-1.5 bg-white/10 hover:bg-white/20 text-white font-bold rounded-xl transition-all cursor-pointer"
            >
              বন্ধ করুন
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
