import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  X, ShoppingBag, Heart, Star, Sparkles, Check,
  Ruler, ShieldCheck, Truck, RotateCcw, Volume2,
  ZoomIn, Layers, Wind
} from "lucide-react";
import { Product, FabricDetails } from "../types";
import { useShop } from "../context/ShopContext";
import { useLaisa } from "../context/LaisaContext";
import ProductReviewsSection from "./ProductReviewsSection";
import SmartImage from "./SmartImage";

interface ProductQuickViewModalProps {
  product: Product | null;
  onClose: () => void;
}

export function getProductFabricDetails(product: Product): FabricDetails {
  if (product.fabricDetails) {
    return product.fabricDetails;
  }

  const titleLower = product.title.toLowerCase();
  const catLower = product.category.toLowerCase();

  if (titleLower.includes("panjabi") || catLower.includes("পাঞ্জাবি")) {
    return {
      composition: "৮০% প্রিমিয়াম কম্বড কটন, ২০% রেশমি সিল্ক ব্লেন্ড",
      gsm: "185 GSM (উৎসবে আভিজাত্যপূর্ণ ও আরামদায়ক ড্র্যাপ)",
      weaveType: "জ্যাকোয়ার্ড ডবি টেক্সচারড উইভ ও সূক্ষ্ম জরি এমব্রয়ডারি",
      breathability: "৯৬% উচ্চ বায়ু চলাচল উপযোগী",
      stretch: "ন্যাচারাল কমফোর্ট ফল",
      careInstructions: [
        "৩০° সে. হালকা ডিটারজেন্টে কোল্ড ওয়াশ করুন",
        "ব্লিচ বা ক্লোরিন জাতীয় কেমিক্যাল সম্পূর্ণ এড়িয়ে চলুন",
        "এমব্রয়ডারির বিপরীত পিঠে মাঝারি তাপে ইস্ত্রি করুন",
        "ছায়ায় ঝুলিয়ে শুকান, সরাসরি চড়া রোদে দেবেন না"
      ],
      qcStandard: "Redbird Export 4-Point Standard (ডাবল-লক স্টিচড ফিনিশ)",
      shrinkageResistance: "১% এর কম (প্রি-শ্রাঙ্ক ফেব্রিক)",
      colorFastness: "গ্রেড ৪.৫ (অ্যাজো-ফ্রি রিঅ্যাক্টিভ ডাই, রং ওঠার ভয় নেই)"
    };
  }

  if (titleLower.includes("chino") || titleLower.includes("প্যান্ট") || catLower.includes("প্যান্ট")) {
    return {
      composition: "৯৮% লং-স্ট্যাপল কম্বড কটন টুইল, ২% স্প্যানডেক্স ইলাস্টেন",
      gsm: "245 GSM (ভারী এক্সপোর্ট গ্রেড টুইল স্ট্রাকচার)",
      weaveType: "২/১ লেফট-হ্যান্ড টুইল উইভ, সফট এনজাইম ওয়াশড ফিনিশ",
      breathability: "৯২% ব্রীদেবল কটন স্ট্রাকচার",
      stretch: "২-ওয়ে ফ্লেক্স স্ট্রেচ (বসা বা চলাচলে সর্বোচ্চ স্বাধীনতা)",
      careInstructions: [
        "মেশিন ওয়াশ কোল্ড (অনুরূপ রঙের কাপড়ের সাথে)",
        "কাপড় উল্টো করে ধোবেন ও শুকাবেন",
        "প্রয়োজনে কটন সেটিংয়ে গরম ইস্ত্রি করুন",
        "ব্লিচ ব্যবহার করবেন না"
      ],
      qcStandard: "Redbird International Certified Heavy Twill QC",
      shrinkageResistance: "প্রি-শ্রাঙ্ক ওয়াশড (ধোয়ার পর মাপ পরিবর্তন হবে না)",
      colorFastness: "রিঅ্যাক্টিভ ওয়াশড (স্থায়ী উজ্জ্বল শেড)"
    };
  }

  if (titleLower.includes("t-shirt") || titleLower.includes("গেঞ্জি") || catLower.includes("গেঞ্জি")) {
    return {
      composition: "১০০% খাঁটি কম্বড রিং-স্পান অর্গানিক সুতি",
      gsm: "180+ GSM (ভারী ও দীর্ঘস্থায়ী প্রিমিয়াম সিঙ্গেল জার্সি)",
      weaveType: "কম্প্যাক্ট সিঙ্গেল জার্সি নিট, সিলিকন বাবল ফিনিশ",
      breathability: "৯৯% সর্বোচ্চ বাতাস চলাচল ও ঘাম শোষণ ক্ষমতা",
      stretch: "ন্যাচারাল নিট রিবাউন্ড (লার্জার রিবড কলার)",
      careInstructions: [
        "স্বাভাবিক পানিতে হাত অথবা ওয়াশিং মেশিনে ধোয়া উপযোগী",
        "প্রিন্টের উপর সরাসরি অতিরিক্ত তাপে ইস্ত্রি করবেন না",
        "ছায়ায় উল্টো করে মেলে দিন",
        "ক্লোরিন ব্লিচ পরিহার করুন"
      ],
      qcStandard: "ISO 9001 এক্সপোর্ট স্ট্যান্ডার্ড সিম ও কলার ব্যালেন্স",
      shrinkageResistance: "০.৮% এর কম (কমপ্যাক্টেড ফেব্রিক)",
      colorFastness: "গ্রেড ৪.৮ (শতভাগ ওয়াশ-প্রুফ কালার)"
    };
  }

  if (titleLower.includes("denim") || titleLower.includes("jeans")) {
    return {
      composition: "৮২% রিং-স্পান কটন, ১৬% পলিয়েস্টার, ২% হাই-রিকভারি লাইক্রা",
      gsm: "11.5 Oz (325 GSM মিডিয়াম-ওয়েট ডেনিম)",
      weaveType: "৩/১ রাইট হ্যান্ড সার্পাস টুইল, হ্যান্ড-স্যান্ডেড ফেড",
      breathability: "৮৮% ব্রীদেবল ডেনিম উইভ",
      stretch: "কনট্যুর হাই-রিকভারি স্ট্রেচ (হাঁটু ফোলা রোধ করে)",
      careInstructions: [
        "ঠাণ্ডা পানিতে উল্টো করে ধোবেন",
        "ড্রায়ার ব্যবহার না করে বাতাসে শুকান",
        "মাঝারি তাপে ইস্ত্রি করুন",
        "ঘন ঘন ধোয়ার প্রয়োজন নেই, ওয়াশ কম করলে ডেনিম দীর্ঘস্থায়ী হয়"
      ],
      qcStandard: "রেডবার্ড হেভি-ডিউটি রিভেটেড পকেট ও ডাবল-স্টিচ সিম",
      shrinkageResistance: "সানফোরাইজড (জিরো শ্রিনকেজ)",
      colorFastness: "প্রিমিয়াম ইন্ডিগো ডাইং"
    };
  }

  return {
    composition: "১০০% প্রিমিয়াম এক্সপোর্ট কোয়ালিটি সুতি ব্লেন্ড",
    gsm: "190 GSM (ব্রিদেবল ও দীর্ঘস্থায়ী ফিনিশ)",
    weaveType: "হাই-ডেনসিটি ব্যালেন্সড উইভ, ডাবল-স্টিচড",
    breathability: "৯৫% উচ্চ বায়ু চলাচল উপযোগী",
    stretch: "কমফোর্ট ফিট স্ট্রেচ",
    careInstructions: [
      "৩০° সে. সাধারণ পানিতে ধোবেন",
      "ব্লিচ ব্যবহার করবেন না",
      "মাঝারি তাপে ইস্ত্রি করুন",
      "ছায়ায় উল্টো করে শুকান"
    ],
    qcStandard: "Redbird International 4-Point Export Standard",
    shrinkageResistance: "১.২% এর কম",
    colorFastness: "ল্যাব টেস্টেড গ্রেড ৪.৫"
  };
}

export default function ProductQuickViewModal({ product, onClose }: ProductQuickViewModalProps) {
  const { addToCart, wishlist, toggleWishlist, openSizeGuide, setIsCartOpen } = useShop();
  const laisaVoice = useLaisa();

  if (!product) return null;

  const fabric = getProductFabricDetails(product);

  const [selectedSize, setSelectedSize] = useState<string>(product.sizes?.[0] || "Standard");
  const [selectedColor, setSelectedColor] = useState<string>(product.colors?.[0] || "Default");
  const [quantity, setQuantity] = useState<number>(1);
  const [activeViewAngle, setActiveViewAngle] = useState<"front" | "fabric" | "model">("front");
  const [isZoomed, setIsZoomed] = useState<boolean>(false);
  const [mousePos, setMousePos] = useState({ x: 50, y: 50 });
  const [justAdded, setJustAdded] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<"fabric" | "specs" | "care" | "reviews">("fabric");

  const isWishlisted = wishlist.includes(product.id);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  useEffect(() => {
    const originalStyle = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = originalStyle;
    };
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((e.clientX - left) / width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - top) / height) * 100));
    setMousePos({ x, y });
  };

  const handleDirectAddToCart = () => {
    addToCart(product, selectedSize, selectedColor, quantity);
    laisaVoice.triggerCartEncouragement(product.title, product.numericPrice * quantity);

    setJustAdded(true);
    setTimeout(() => {
      setJustAdded(false);
    }, 3500);
  };

  const handleLaisaPitch = () => {
    laisaVoice.speakText(
      `এই ${product.title} পোশাকটির বিশেষত্ব হলো এর ${fabric.composition} ও ${fabric.gsm}। এর সফট বুনন ও আধুনিক কাটিং আপনাকে যেকোনো অনুষ্ঠানে সম্পূর্ণ পরিপাটি লুক এনে দেবে। অর্ডার করলে আপনি প্যাকেট খুলে চেক করে ক্যাশ অন ডেলিভারিতে নিতে পারবেন!`,
      "persuasive_sales"
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 md:p-6 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="bg-[#0E1018] text-zinc-100 rounded-2xl w-full max-w-5xl max-h-[92vh] overflow-hidden shadow-2xl border border-white/15 flex flex-col md:flex-row relative z-10"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 z-40 w-9 h-9 rounded-full bg-[#191D2A] hover:bg-[#252A3C] text-zinc-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer border border-white/10"
          title="বন্ধ করুন (Esc)"
          aria-label="Close Quick View"
        >
          <X className="w-4 h-4" />
        </button>

        {/* LEFT COLUMN */}
        <div className="md:w-1/2 bg-[#090B11] p-5 sm:p-7 flex flex-col justify-between border-b md:border-b-0 md:border-r border-white/10 relative">
          <div
            className="relative w-full aspect-[4/4] sm:aspect-[4/5] rounded-xl overflow-hidden bg-[#12151F] cursor-crosshair group select-none border border-white/[0.08]"
            onMouseEnter={() => setIsZoomed(true)}
            onMouseLeave={() => setIsZoomed(false)}
            onMouseMove={handleMouseMove}
          >
            <SmartImage
              src={product.image}
              alt={product.title}
              className={`w-full h-full object-cover transition-transform duration-200 ${
                isZoomed ? "scale-150" : "scale-100 group-hover:scale-105"
              }`}
              style={
                isZoomed
                  ? { transformOrigin: `${mousePos.x}% ${mousePos.y}%` }
                  : undefined
              }
            />

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                toggleWishlist(product.id);
              }}
              aria-pressed={isWishlisted}
              aria-label={isWishlisted ? "পছন্দের তালিকা থেকে বাদ দিন" : "পছন্দের তালিকায় রাখুন"}
              className={`absolute top-3 right-3 px-2.5 h-8 rounded-full backdrop-blur-sm border flex items-center gap-1.5 text-[11px] font-medium transition-all active:scale-95 cursor-pointer ${
                isWishlisted
                  ? "bg-rose-500/25 border-rose-500/50 text-rose-300"
                  : "bg-[#090B10]/80 border-white/15 text-zinc-300 hover:text-rose-400"
              }`}
              title={isWishlisted ? "পছন্দের তালিকা থেকে বাদ দিন" : "পছন্দের তালিকায় রাখুন"}
            >
              <Heart className={`w-3.5 h-3.5 ${isWishlisted ? "text-rose-500 fill-rose-500" : ""}`} />
              <span>{isWishlisted ? "সংরক্ষিত" : "সেভ করুন"}</span>
            </button>

            <div className="absolute bottom-3 right-3 px-2.5 py-1 rounded bg-[#090B10]/80 backdrop-blur-sm text-zinc-300 text-[10px] font-medium flex items-center gap-1 pointer-events-none opacity-80 group-hover:opacity-100 transition-opacity border border-white/10">
              <ZoomIn className="w-3 h-3 text-amber-400" />
              <span>কার্সার রাখলে জুম হবে</span>
            </div>
          </div>

          <div className="mt-3.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              {[
                { id: "front", label: "সামনের লুক" },
                { id: "fabric", label: "ফেব্রিক টেক্সচার" },
                { id: "model", label: "মডেল ট্রায়াল" }
              ].map((angle) => (
                <button
                  type="button"
                  key={angle.id}
                  onClick={() => setActiveViewAngle(angle.id as any)}
                  className={`px-2.5 py-1 rounded-md text-xs transition-colors cursor-pointer whitespace-nowrap ${
                    activeViewAngle === angle.id
                      ? "bg-amber-400 text-zinc-950 font-semibold"
                      : "bg-[#151824] text-zinc-300 hover:bg-[#1E2233] border border-white/10"
                  }`}
                >
                  {angle.label}
                </button>
              ))}
            </div>

            <Link
              to="/trial"
              onClick={onClose}
              className="px-2.5 py-1 rounded-md bg-indigo-600/20 hover:bg-indigo-600/30 border border-indigo-500/40 text-indigo-300 text-xs font-medium flex items-center gap-1 transition-colors shrink-0 whitespace-nowrap"
            >
              <Sparkles className="w-3 h-3 text-indigo-400" />
              <span>ভার্চুয়াল ট্রায়াল</span>
            </Link>
          </div>

          <div className="mt-3 bg-[#141722] p-3 rounded-lg border border-white/10 flex items-center justify-between text-xs text-zinc-300">
            <div className="flex items-center gap-1.5 font-medium text-emerald-400">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>১০০% অথেনটিক রপ্তানি মান</span>
            </div>
            <div className="flex items-center gap-1 text-zinc-400">
              <Truck className="w-3.5 h-3.5 shrink-0" />
              <span>প্যাকেট দেখে পেমেন্ট</span>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN */}
        <div className="md:w-1/2 flex flex-col justify-between max-h-[92vh] overflow-y-auto p-6 sm:p-8 space-y-6 custom-scrollbar">
          <div className="space-y-3">
            <div className="flex items-center justify-between pr-8">
              <div className="flex items-center gap-2 text-xs text-zinc-400">
                <span className="text-amber-400 font-semibold">{product.category}</span>
                <span aria-hidden="true">·</span>
                <span className="flex items-center gap-1 font-mono text-zinc-200">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  <span>{product.rating}</span>
                  <span className="text-zinc-500">({product.reviewCount})</span>
                </span>
                <span aria-hidden="true">·</span>
                <span className="text-emerald-400 font-medium">ইন-স্টক</span>
              </div>

              <button
                type="button"
                onClick={handleLaisaPitch}
                className="px-2.5 py-1 rounded-md bg-[#181B27] hover:bg-[#232838] text-zinc-200 text-xs font-medium flex items-center gap-1.5 border border-white/10 transition-colors cursor-pointer shrink-0"
              >
                <Volume2 className="w-3.5 h-3.5 text-amber-400" />
                <span>লাইসার পরামর্শ</span>
              </button>
            </div>

            <h2 className="text-xl sm:text-2xl font-serif font-bold text-white tracking-tight leading-snug">
              {product.title}
            </h2>

            <div className="flex items-baseline gap-3">
              <span className="text-2xl sm:text-3xl font-mono tabular-nums font-bold text-amber-300">
                {product.price}
              </span>
              <span className="text-xs text-zinc-500 line-through font-mono">
                ৳{Math.round(product.numericPrice * 1.25)}
              </span>
              <span className="text-xs text-rose-400 font-medium">
                রপ্তানি উদ্বৃত্ত বিশেষ মূল্য
              </span>
            </div>

            <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
              {product.description}
            </p>
          </div>

          {/* Fabric & Details Section */}
          <div className="bg-[#131622] rounded-xl p-4 sm:p-5 border border-white/10 space-y-3.5">
            <div className="flex items-center justify-between border-b border-white/10 pb-2.5 gap-2">
              <div className="flex items-center gap-1.5 text-white font-serif font-semibold text-sm">
                <Layers className="w-4 h-4 text-amber-400" />
                <span>ফেব্রিক ও বুনন বিবরণ</span>
              </div>

              <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
                {[
                  { id: "fabric", label: "ফেব্রিক" },
                  { id: "specs", label: "টেকনিক্যাল" },
                  { id: "care", label: "যত্ন গাইড" },
                  { id: "reviews", label: "রিভিউ" }
                ].map((tab) => (
                  <button
                    type="button"
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`px-2.5 py-1 rounded text-xs transition-colors cursor-pointer whitespace-nowrap ${
                      activeTab === tab.id
                        ? "bg-amber-400 text-zinc-950 font-semibold"
                        : "text-zinc-400 hover:text-white hover:bg-white/[0.06]"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {activeTab === "fabric" && (
              <div className="space-y-2 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div className="bg-[#191D2C] p-2.5 rounded-lg border border-white/[0.06]">
                    <span className="text-[10px] text-zinc-400 block uppercase tracking-wider">ফেব্রিক উপাদান</span>
                    <span className="font-medium text-white mt-0.5 block">{fabric.composition}</span>
                  </div>

                  <div className="bg-[#191D2C] p-2.5 rounded-lg border border-white/[0.06]">
                    <span className="text-[10px] text-zinc-400 block uppercase tracking-wider">ফেব্রিক ওজন (GSM)</span>
                    <span className="font-medium text-white mt-0.5 block">{fabric.gsm}</span>
                  </div>
                </div>

                <div className="bg-[#191D2C] p-2.5 rounded-lg border border-white/[0.06]">
                  <span className="text-[10px] text-zinc-400 block uppercase tracking-wider">বুনন ও স্ট্রাকচার</span>
                  <span className="font-medium text-white mt-0.5 block">{fabric.weaveType}</span>
                </div>

                <div className="flex items-center justify-between bg-[#191D2C] p-2.5 rounded-lg border border-white/[0.06] text-xs">
                  <span className="flex items-center gap-1.5 text-zinc-400">
                    <Wind className="w-3.5 h-3.5 text-amber-400" />
                    <span>বায়ু চলাচল:</span>
                  </span>
                  <span className="font-medium text-white">{fabric.breathability}</span>
                </div>
              </div>
            )}

            {activeTab === "specs" && (
              <div className="space-y-2 text-xs">
                <div className="bg-[#191D2C] p-2.5 rounded-lg border border-white/[0.06] flex items-center justify-between">
                  <span className="text-zinc-400">স্ট্রেচ ও কমফোর্ট:</span>
                  <span className="font-medium text-white">{fabric.stretch}</span>
                </div>
                <div className="bg-[#191D2C] p-2.5 rounded-lg border border-white/[0.06] flex items-center justify-between">
                  <span className="text-zinc-400">সংকোচন রোধ:</span>
                  <span className="font-medium text-emerald-400">{fabric.shrinkageResistance}</span>
                </div>
                <div className="bg-[#191D2C] p-2.5 rounded-lg border border-white/[0.06] flex items-center justify-between">
                  <span className="text-zinc-400">রং স্থায়িত্ব:</span>
                  <span className="font-medium text-white">{fabric.colorFastness}</span>
                </div>
                <div className="bg-[#191D2C] p-2.5 rounded-lg border border-white/[0.06] flex items-center justify-between">
                  <span className="text-zinc-400">QC ইন্সপেকশন:</span>
                  <span className="font-medium text-amber-300">{fabric.qcStandard}</span>
                </div>
              </div>
            )}

            {activeTab === "care" && (
              <div className="space-y-1.5 text-xs">
                {fabric.careInstructions.map((instruction, idx) => (
                  <div key={idx} className="flex items-start gap-2 bg-[#191D2C] p-2 rounded-lg border border-white/[0.06] text-zinc-300">
                    <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{instruction}</span>
                  </div>
                ))}
              </div>
            )}

            {activeTab === "reviews" && (
              <div className="pt-2">
                <ProductReviewsSection product={product} />
              </div>
            )}
          </div>

          {/* Size & Color Selection */}
          <div className="space-y-4">
            {product.sizes && product.sizes.length > 0 && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-zinc-300">
                    সাইজ: <span className="font-bold text-amber-300">{selectedSize}</span>
                  </span>

                  <button
                    type="button"
                    onClick={() => openSizeGuide(product.category, (newSize) => setSelectedSize(newSize))}
                    className="text-amber-400 hover:text-amber-300 font-medium flex items-center gap-1 text-xs cursor-pointer underline"
                  >
                    <Ruler className="w-3.5 h-3.5" />
                    <span>সাইজ গাইড</span>
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {product.sizes.map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setSelectedSize(sz)}
                      className={`px-3 py-1.5 rounded-lg text-xs transition-colors cursor-pointer font-mono ${
                        selectedSize === sz
                          ? "bg-amber-400 text-zinc-950 font-bold"
                          : "bg-[#181B27] hover:bg-[#232838] text-zinc-200 border border-white/10"
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {product.colors && product.colors.length > 0 && (
              <div className="space-y-1.5">
                <span className="font-medium text-zinc-300 text-xs block">
                  কালার: <span className="text-white font-semibold">{selectedColor}</span>
                </span>

                <div className="flex flex-wrap gap-1.5">
                  {product.colors.map((clr) => (
                    <button
                      key={clr}
                      type="button"
                      onClick={() => setSelectedColor(clr)}
                      className={`px-2.5 py-1 rounded-md text-xs transition-colors cursor-pointer border ${
                        selectedColor === clr
                          ? "bg-rose-600 text-white border-rose-500 font-semibold"
                          : "bg-[#181B27] text-zinc-300 border-white/10 hover:border-white/25"
                      }`}
                    >
                      {clr}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-center justify-between pt-1">
              <span className="text-xs font-medium text-zinc-300">পরিমাণ:</span>

              <div className="flex items-center border border-white/15 rounded-lg bg-[#151824] p-0.5">
                <button
                  type="button"
                  onClick={() => setQuantity(prev => Math.max(1, prev - 1))}
                  className="w-7 h-7 rounded bg-[#1E2233] hover:bg-[#282D42] text-white font-medium flex items-center justify-center transition-colors cursor-pointer text-xs"
                  aria-label="Decrease quantity"
                >
                  -
                </button>
                <span className="w-8 text-center font-mono font-semibold text-xs text-white tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity(prev => prev + 1)}
                  className="w-7 h-7 rounded bg-[#1E2233] hover:bg-[#282D42] text-white font-medium flex items-center justify-center transition-colors cursor-pointer text-xs"
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>
            </div>
          </div>

          {/* Purchase Actions */}
          <div className="space-y-3 pt-2 border-t border-white/10">
            {justAdded && (
              <div className="p-3 bg-emerald-950/50 border border-emerald-500/30 text-emerald-300 rounded-lg text-xs font-medium flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-400" />
                  <span>{quantity}টি {product.title} কার্টে যোগ হয়েছে!</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    setIsCartOpen(true);
                  }}
                  className="text-amber-300 font-bold underline text-xs cursor-pointer"
                >
                  ব্যাগ দেখুন
                </button>
              </div>
            )}

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={handleDirectAddToCart}
                className="flex-1 py-3 px-5 rounded-xl bg-gradient-to-r from-rose-600 via-red-600 to-amber-600 hover:opacity-95 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-opacity cursor-pointer shadow-lg shadow-rose-950/40"
              >
                <ShoppingBag className="w-4 h-4" />
                <span className="font-mono tabular-nums">
                  কার্টে যোগ করুন · ৳{product.numericPrice * quantity}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  setIsCartOpen(true);
                }}
                className="py-3 px-4 rounded-xl bg-[#181B27] hover:bg-[#232838] text-zinc-200 border border-white/10 font-medium text-xs transition-colors cursor-pointer"
              >
                ব্যাগ
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 text-[11px] text-zinc-400 pt-1">
              <span className="flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>ঢাকায় ২৪ ঘণ্টায় ডেলিভারি</span>
              </span>
              <span className="flex items-center gap-1.5">
                <RotateCcw className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>৭ দিনের ফ্রি সাইজ এক্সচেঞ্জ</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
