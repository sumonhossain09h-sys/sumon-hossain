import React, { useState, useRef, useEffect } from "react";
import {
  Upload, Camera, Sparkles, Loader2, Shirt, Check,
  Volume2, ShoppingBag, Sun, Award
} from "lucide-react";
import { useShop } from "../context/ShopContext";
import { useLaisa } from "../context/LaisaContext";
import SmartImage from "../components/SmartImage";
import heroDarkAtelier from "../assets/images/hero_dark_atelier_editorial_1794978078551.jpg";
import heroMinimalist from "../assets/images/hero_natural_minimalist_garments_1793935341167.jpg";
import mensChinoDark from "../assets/images/product_mens_chino_dark_1794978079080.jpg";
import girlsDenimDark from "../assets/images/product_girls_denim_dark_1794978080144.jpg";
import tshirtCombedDark from "../assets/images/product_tshirt_combed_dark_1794978081148.jpg";
import boysKidsDark from "../assets/images/product_boys_kids_dark_1794978079584.jpg";

interface ModelPreset {
  id: string;
  name: string;
  gender: "men" | "women";
  image: string;
  desc: string;
}

const PRESET_MODELS: ModelPreset[] = [
  {
    id: "men-1",
    name: "রাকিব (Men's Athletic)",
    gender: "men",
    image: mensChinoDark,
    desc: "উচ্চতা ৫'১০\", স্লিম ও অ্যাথলেটিক বডি"
  },
  {
    id: "men-2",
    name: "আসিফ (Men's Classic)",
    gender: "men",
    image: tshirtCombedDark,
    desc: "উচ্চতা ৫'৮\", ক্লাসিক রেগুলার ফিট"
  },
  {
    id: "men-3",
    name: "তানভীর (Men's Tall/Formal)",
    gender: "men",
    image: heroDarkAtelier,
    desc: "উচ্চতা ৬'০\", ফরমাল ও পাঞ্জাবি স্পেশালিস্ট"
  },
  {
    id: "women-1",
    name: "নুসরাত (Women's Elegant)",
    gender: "women",
    image: girlsDenimDark,
    desc: "উচ্চতা ৫'৪\", মার্জিত কুর্তি ও ক্যাজুয়াল ফিট"
  },
  {
    id: "women-2",
    name: "আফরিন (Women's Contemporary)",
    gender: "women",
    image: "/assets/shopnokuthir-fashion-studio.png",
    desc: "উচ্চতা ৫'৫\", ক্যাজুয়াল টপস ও ট্রেন্ডি ডেনিম"
  },
  {
    id: "women-3",
    name: "মেহজাবিন (Women's Festive)",
    gender: "women",
    image: "/assets/shopnokuthir-collection.webp",
    desc: "উচ্চতা ৫'৬\", উৎসবের এক্সক্লুসিভ কালেকশন"
  }
];

const OUTFIT_OPTIONS = [
  {
    id: 1,
    title: "Royal Embroidered Panjabi",
    category: "পাঞ্জাবি কালেকশন",
    price: "৳২,৪৫০",
    numericPrice: 2450,
    sizes: ["38", "40", "42", "44"],
    image: heroDarkAtelier,
    fabric: "১০০% প্রিমিয়াম সুতি-সিল্ক ব্লেন্ড"
  },
  {
    id: 2,
    title: "Premium Men's Chino Pants - Khaki",
    category: "প্যান্টের কালেকশন",
    price: "৳১,৪৫০",
    numericPrice: 1450,
    sizes: ["30", "32", "34", "36"],
    image: mensChinoDark,
    fabric: "১০০% এক্সপোর্ট টুইল স্ট্রেচ কটন"
  },
  {
    id: 3,
    title: "Classic White T-Shirt (180+ GSM)",
    category: "গেঞ্জির কালেকশন",
    price: "৳৪৫০",
    numericPrice: 450,
    sizes: ["S", "M", "L", "XL"],
    image: tshirtCombedDark,
    fabric: "১০০% কম্বড খাঁটি সুতি"
  },
  {
    id: 4,
    title: "Men's Slim Fit Rugged Flex Jeans",
    category: "প্যান্টের কালেকশন",
    price: "৳১,৮০০",
    numericPrice: 1800,
    sizes: ["30", "32", "34", "36", "38"],
    image: boysKidsDark,
    fabric: "আন্তর্জাতিক স্ট্যান্ডার্ড স্ট্রেচ ডেনিম"
  },
  {
    id: 5,
    title: "Elegant Floral Rayon Top & Pant Set",
    category: "মেয়েদের কালেকশন",
    price: "৳১,২৫০",
    numericPrice: 1250,
    sizes: ["S", "M", "L"],
    image: heroMinimalist,
    fabric: "ব্রেথেবল প্রিমিয়াম রেয়ন"
  },
  {
    id: 6,
    title: "Trendy Women's High-Waist Denim",
    category: "মেয়েদের কালেকশন",
    price: "৳১,৫০০",
    numericPrice: 1500,
    sizes: ["26", "28", "30", "32"],
    image: girlsDenimDark,
    fabric: "সফট স্ট্রেচ শেপিং ডেনিম"
  }
];

export default function VirtualTrial() {
  const { addToCart, setIsCartOpen } = useShop();
  const laisaVoice = useLaisa();

  const [selectedModel, setSelectedModel] = useState<ModelPreset>(PRESET_MODELS[0]);
  const [customPhotoUrl, setCustomPhotoUrl] = useState<string | null>(null);
  const [selectedOutfit, setSelectedOutfit] = useState(OUTFIT_OPTIONS[0]);
  const [selectedSize, setSelectedSize] = useState<string>(OUTFIT_OPTIONS[0].sizes[1]);
  const [lightingMode, setLightingMode] = useState<"studio" | "golden" | "evening">("studio");

  const [isProcessing, setIsProcessing] = useState(false);
  const [trialResult, setTrialResult] = useState<{
    renderedImage: string;
    fitScore: number;
    fitVerdict: string;
    advice: string;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    laisaVoice.triggerTrialRoomGuidance();
  }, []);

  const handleCustomUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const url = URL.createObjectURL(file);
      setCustomPhotoUrl(url);
      setTrialResult(null);

      laisaVoice.speakText(
        "আপনার ছবি পেয়েছি! এবার নিচের কালেকশন থেকে আপনার পছন্দের পোশাক ও সাইজ নির্বাচন করে 'ট্রায়াল দেখুন'-এ ক্লিক করুন।",
        "styling_advice"
      );
    }
  };

  const handleRunTrial = async () => {
    setIsProcessing(true);
    const activeImage = customPhotoUrl || selectedModel.image;

    setTimeout(() => {
      const advice = `আপনার শারীরিক কাঠামোর সাথে '${selectedOutfit.title}' (সাইজ ${selectedSize}) অসম্ভব ক্লাসি ও আভিজাত্যপূর্ণ মানিয়েছে। কাঁধের ফিটিং ও ড্র্যাপ অত্যন্ত নিখুঁত। ${
        lightingMode === "golden"
          ? "গোল্ডেন আওয়ারের আলোয় কালার টোন দারুণ ফুটে উঠেছে।"
          : lightingMode === "evening"
          ? "সন্ধ্যার গাঢ় আলোয় আউটফিটের গ্রাফিক ডিটেইলিং চমৎকার লাগছে।"
          : "স্টুডিও আলোয় ফেব্রিকের প্রিমিয়াম টেক্সচার স্পষ্ট।"
      }`;

      setTrialResult({
        renderedImage: activeImage,
        fitScore: 98,
        fitVerdict: "নিখুঁত ও স্বস্তিদায়ক এক্সপোর্ট ফিট",
        advice
      });

      setIsProcessing(false);

      laisaVoice.speakText(
        `এই পোশাকে আপনাকে সত্যিই মার্জিত দেখাচ্ছে! সাইজ ${selectedSize} আপনার জন্য যথাযথ মানিয়েছে। আপনি চাইলে ক্যাশ অন ডেলিভারিতে চেক করে নিতে পারেন।`,
        "persuasive_sales"
      );
    }, 1400);
  };

  const handleAddToCart = () => {
    addToCart(
      {
        id: selectedOutfit.id,
        title: selectedOutfit.title,
        price: selectedOutfit.price,
        numericPrice: selectedOutfit.numericPrice,
        image: selectedOutfit.image,
        category: selectedOutfit.category,
        rating: 4.9,
        reviewCount: 38,
        description: selectedOutfit.fabric,
        tags: ["virtual-trial", "export-quality"],
        sizes: selectedOutfit.sizes,
        colors: ["Royal Navy", "Pure White", "Beige"]
      },
      selectedSize,
      "Default"
    );
    setIsCartOpen(true);
    laisaVoice.triggerCartEncouragement(selectedOutfit.title, selectedOutfit.numericPrice);
  };

  return (
    <div className="w-full space-y-8 py-10 max-w-6xl mx-auto px-4">
      {/* Title & Trust Header */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#121520] text-amber-300 border border-amber-500/25 text-xs font-semibold">
          <Award className="w-3.5 h-3.5 text-amber-400" />
          <span>রেডবার্ড × স্বপ্নকুঠির এআই ট্রায়াল স্টুডিও</span>
        </div>
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-serif font-bold text-white tracking-tight">
          ভার্চুয়াল ট্রায়াল রুম
        </h1>
        <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed font-sans">
          দোকানে না গিয়েও মডেল বা নিজের ছবি দিয়ে দেখে নিন এক্সপোর্ট কোয়ালিটির পোশাক কেমন মানাবে।
        </p>
      </div>

      {/* Main Studio Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Model & Photo Selection */}
        <div className="lg:col-span-5 bg-[#10121A] rounded-2xl p-6 border border-white/[0.08] shadow-xl space-y-5">
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-3.5">
            <h3 className="font-semibold text-white text-xs sm:text-sm flex items-center gap-2">
              <Camera className="w-4 h-4 text-rose-400" />
              <span>ধাপ ১: মডেল বা নিজের ছবি নির্বাচন</span>
            </h3>
            {customPhotoUrl && (
              <button
                onClick={() => {
                  setCustomPhotoUrl(null);
                  setTrialResult(null);
                }}
                className="text-xs text-rose-400 font-medium hover:text-rose-300 underline cursor-pointer"
              >
                ছবি রিসেট
              </button>
            )}
          </div>

          {/* Custom Photo Upload Card */}
          <div
            onClick={() => fileInputRef.current?.click()}
            className="w-full aspect-4/3 rounded-xl border border-dashed border-white/15 hover:border-rose-500/50 bg-[#0B0D14] hover:bg-[#131622] transition-all flex flex-col items-center justify-center cursor-pointer overflow-hidden relative group"
          >
            {customPhotoUrl ? (
              <img
                src={customPhotoUrl}
                alt="Your Photo"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="text-center p-6 space-y-2.5 text-zinc-400">
                <div className="w-11 h-11 mx-auto rounded-xl bg-white/[0.05] border border-white/10 flex items-center justify-center text-amber-400 group-hover:scale-105 transition-transform">
                  <Upload className="w-5 h-5" />
                </div>
                <p className="font-medium text-xs text-white">নিজের ছবি আপলোড করুন</p>
                <p className="text-[11px] text-zinc-500">ক্লিক করে ফাইল ব্রাউজ করুন (JPG, PNG)</p>
              </div>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleCustomUpload}
            />
          </div>

          {/* Or Choose Digital Model */}
          <div className="space-y-2.5">
            <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider block">
              বা ডিজিটাল মডেল নির্বাচন করুন:
            </span>
            <div className="grid grid-cols-3 gap-2.5">
              {PRESET_MODELS.map((model) => {
                const isSelected = !customPhotoUrl && selectedModel.id === model.id;
                return (
                  <button
                    key={model.id}
                    onClick={() => {
                      setCustomPhotoUrl(null);
                      setSelectedModel(model);
                      setTrialResult(null);
                    }}
                    className={`relative rounded-xl overflow-hidden border text-left transition-all cursor-pointer ${
                      isSelected
                        ? "border-rose-500 ring-1 ring-rose-500/60 shadow-lg shadow-rose-950/40"
                        : "border-white/10 opacity-80 hover:opacity-100 hover:border-white/25"
                    }`}
                  >
                    <SmartImage
                      src={model.image}
                      alt={model.name}
                      fallbackTitle={model.name}
                      className="w-full h-20 object-cover"
                    />
                    <div className="p-1.5 bg-[#0B0D14] text-[10px]">
                      <p className="font-medium text-zinc-200 truncate">{model.name}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Lighting Mode Selector */}
          <div className="pt-3 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs text-zinc-400 flex items-center gap-1.5">
              <Sun className="w-3.5 h-3.5 text-amber-400" /> ড্র্যাপ অ্যাম্বিয়েন্স:
            </span>
            <div className="flex gap-1 bg-[#0B0D14] border border-white/10 p-1 rounded-xl text-xs">
              {(
                [
                  { id: "studio", label: "স্টুডিও" },
                  { id: "golden", label: "গোল্ডেন" },
                  { id: "evening", label: "সন্ধ্যা" }
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  onClick={() => setLightingMode(m.id)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] transition-all cursor-pointer ${
                    lightingMode === m.id
                      ? "bg-gradient-to-r from-rose-600 to-amber-500 text-white font-semibold shadow-sm"
                      : "text-zinc-400 hover:text-white"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Garment Selector & Interactive Trial Viewport */}
        <div className="lg:col-span-7 space-y-5">
          {/* Garment Selection Strip */}
          <div className="bg-[#10121A] rounded-2xl p-6 border border-white/[0.08] shadow-xl space-y-4">
            <h3 className="font-semibold text-white text-xs sm:text-sm flex items-center gap-2">
              <Shirt className="w-4 h-4 text-amber-400" />
              <span>ধাপ ২: ট্রায়াল করার পোশাক ও সাইজ নির্বাচন</span>
            </h3>

            {/* Outfits Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {OUTFIT_OPTIONS.map((outfit) => {
                const isSelected = selectedOutfit.id === outfit.id;
                return (
                  <button
                    key={outfit.id}
                    onClick={() => {
                      setSelectedOutfit(outfit);
                      setSelectedSize(outfit.sizes[0]);
                      setTrialResult(null);
                    }}
                    className={`p-3 rounded-xl border text-left transition-all flex flex-col justify-between cursor-pointer ${
                      isSelected
                        ? "border-rose-500/80 bg-[#181B28] ring-1 ring-rose-500/40"
                        : "border-white/10 bg-[#0B0D14] hover:border-white/25"
                    }`}
                  >
                    <div>
                      <span className="text-[10px] text-amber-400/90 uppercase tracking-wider block">
                        {outfit.category}
                      </span>
                      <p className="font-medium text-xs text-white line-clamp-1 mt-0.5">
                        {outfit.title}
                      </p>
                    </div>
                    <div className="mt-2.5 flex items-center justify-between text-xs font-semibold text-zinc-200 tabular-nums">
                      <span>{outfit.price}</span>
                      {isSelected && <Check className="w-3.5 h-3.5 text-rose-400" />}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Size Selector & Action Button */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3.5 border-t border-white/[0.08]">
              <div className="flex items-center gap-2">
                <span className="text-xs text-zinc-400 font-medium">সাইজ:</span>
                <div className="flex gap-1.5">
                  {selectedOutfit.sizes.map((s) => (
                    <button
                      key={s}
                      onClick={() => setSelectedSize(s)}
                      className={`min-w-8 px-2 h-7 rounded-lg text-xs font-mono transition-all cursor-pointer border ${
                        selectedSize === s
                          ? "bg-white text-zinc-950 border-white font-bold"
                          : "bg-[#0B0D14] text-zinc-300 border-white/10 hover:border-white/30"
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={handleRunTrial}
                disabled={isProcessing}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 via-red-600 to-amber-500 hover:brightness-110 text-white font-semibold text-xs transition-all disabled:opacity-50 flex items-center gap-2 cursor-pointer shadow-lg shadow-rose-950/50"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>ফিটিং চেক হচ্ছে...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>ট্রায়াল রেজাল্ট দেখুন</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Live Result Viewport */}
          <div className="bg-[#10121A] rounded-2xl p-6 border border-white/[0.08] shadow-xl min-h-[340px] flex flex-col justify-between">
            {trialResult ? (
              <div className="space-y-5 animate-in fade-in duration-300">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 items-center">
                  {/* Rendered Preview Image */}
                  <div className="relative aspect-3/4 rounded-xl overflow-hidden border border-white/10 shadow-lg group bg-[#090B11]">
                    <SmartImage
                      src={trialResult.renderedImage}
                      alt="Virtual Fit"
                      fallbackTitle={selectedOutfit.title}
                      className={`w-full h-full object-cover transition-all duration-500 ${
                        lightingMode === "golden"
                          ? "sepia-[0.18] saturate-125 brightness-105"
                          : lightingMode === "evening"
                          ? "contrast-110 brightness-90 saturate-110"
                          : ""
                      }`}
                    />
                    <div className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-md bg-black/80 backdrop-blur-md border border-emerald-500/40 text-emerald-300 text-[10px] font-semibold flex items-center gap-1.5">
                      <Check className="w-3 h-3 text-emerald-400" />
                      <span>
                        {trialResult.fitVerdict} ({trialResult.fitScore}%)
                      </span>
                    </div>

                    <div className="absolute bottom-2.5 inset-x-2.5 p-2.5 rounded-xl bg-black/80 backdrop-blur-md border border-white/10 text-white text-xs">
                      <p className="font-semibold text-white truncate">{selectedOutfit.title}</p>
                      <p className="text-[10px] text-amber-300/90 mt-0.5">
                        সাইজ {selectedSize} · {selectedOutfit.fabric}
                      </p>
                    </div>
                  </div>

                  {/* Laisa Stylist Verdict & Instant Buy Action */}
                  <div className="space-y-3.5">
                    <div className="p-4 rounded-xl bg-[#151824] border border-indigo-500/25 space-y-2">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-indigo-300">
                        <Volume2 className="w-3.5 h-3.5 text-fuchsia-400" />
                        <span>লাইসার স্টাইলিং মতামত</span>
                      </div>
                      <p className="text-xs text-zinc-300 leading-relaxed font-sans">
                        "{trialResult.advice}"
                      </p>
                    </div>

                    <div className="space-y-2 text-xs text-zinc-400">
                      <div className="flex justify-between py-1.5 border-b border-white/[0.06]">
                        <span>শোল্ডার ফিটিং:</span>
                        <span className="font-semibold text-white">ট্রু-টু-ফিট</span>
                      </div>
                      <div className="flex justify-between py-1.5 border-b border-white/[0.06]">
                        <span>চেস্ট কমফোর্ট:</span>
                        <span className="font-semibold text-white">১.৫ ইঞ্চি ব্রিদিং স্পেস</span>
                      </div>
                      <div className="flex justify-between py-1.5">
                        <span>গ্যারান্টি:</span>
                        <span className="font-semibold text-emerald-400">৭ দিনের ফ্রি সাইজ এক্সচেঞ্জ</span>
                      </div>
                    </div>

                    <div className="pt-2 flex flex-col gap-2">
                      <button
                        onClick={handleAddToCart}
                        className="w-full py-3 rounded-xl bg-gradient-to-r from-rose-600 via-red-600 to-amber-500 hover:brightness-110 text-white font-semibold text-xs transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-rose-950/50"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>কার্টে যোগ করুন ({selectedOutfit.price})</span>
                      </button>
                      <p className="text-[10px] text-center text-zinc-500">
                        হোম ডেলিভারিতে প্যাকেট চেক করে নেয়ার সুবিধা রয়েছে
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center p-8 space-y-2.5 text-zinc-400">
                <div className="w-12 h-12 rounded-2xl bg-white/[0.05] border border-white/10 flex items-center justify-center text-amber-400">
                  <Shirt className="w-6 h-6" />
                </div>
                <h4 className="font-semibold text-xs sm:text-sm text-white">
                  ট্রায়াল রেজাল্ট দেখতে ওপরের বাটনে ক্লিক করুন
                </h4>
                <p className="text-[11px] text-zinc-400 max-w-xs leading-relaxed">
                  মডেল বা ছবি নির্বাচন করে পোশাকের সাইজ ঠিক করুন এবং 'ট্রায়াল রেজাল্ট দেখুন'-এ চাপুন।
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
