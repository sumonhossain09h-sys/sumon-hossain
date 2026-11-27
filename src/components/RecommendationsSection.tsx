import { useState, useMemo } from "react";
import {
  Sparkles, Star, ShoppingBag, Heart, RotateCcw,
  HelpCircle, Eye, Check, Award
} from "lucide-react";
import { useShop } from "../context/ShopContext";
import { RecommendationFilterType } from "../lib/recommendationEngine";
import SmartImage from "./SmartImage";

const FILTER_TABS: { id: RecommendationFilterType; label: string; desc: string }[] = [
  {
    id: "for_you",
    label: "ব্যক্তিগতকৃত বাছাই",
    desc: "ব্রাউজিং হিস্ট্রি, উইশলিস্ট ও অর্ডারের সমন্বয়ে হাইব্রিড এআই রিকমেন্ডেশন"
  },
  {
    id: "boys_wear",
    label: "ছেলেদের পোশাক",
    desc: "ছেলেদের জন্য এক্সপোর্ট কোয়ালিটির কটন পোলো, টুইল চিনো ও পাঞ্জাবি"
  },
  {
    id: "kids_wear",
    label: "বাচ্চাদের কালেকশন",
    desc: "শিশুদের সংবেদনশীল ত্বকের উপযোগী ১০০% অর্গানিক সুতি ড্রেস ও রম্পার"
  },
  {
    id: "girls_jeans_tshirts",
    label: "মেয়েদের জিন্স ও টি-শার্ট",
    desc: "মেয়েদের ট্রেন্ডি হাই-ওয়েস্ট ডেনিম ও প্রিমিয়াম কম্বড কটন টি-শার্ট"
  }
];

export default function RecommendationsSection() {
  const {
    getPersonalizedRecommendations,
    setSelectedProduct,
    wishlist,
    toggleWishlist,
    addToCart,
    browsingHistory,
    purchasedHistory,
    addToBrowsingHistory,
    resetRecommendationPreferences
  } = useShop();

  const [activeTab, setActiveTab] = useState<RecommendationFilterType>("for_you");
  const [showAlgorithmDetails, setShowAlgorithmDetails] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const recommendations = useMemo(() => {
    return getPersonalizedRecommendations(activeTab, 8);
  }, [getPersonalizedRecommendations, activeTab, browsingHistory, wishlist, purchasedHistory]);

  const handleProductClick = (product: any) => {
    addToBrowsingHistory(product.id);
    setSelectedProduct(product);
  };

  const handleReset = () => {
    resetRecommendationPreferences();
    setToastMessage("আপনার ব্রাউজিং হিস্ট্রি ও পছন্দের প্রোফাইল রিসেট করা হয়েছে।");
    setTimeout(() => setToastMessage(null), 3000);
  };

  const activeTabMeta = FILTER_TABS.find(t => t.id === activeTab) || FILTER_TABS[0];

  return (
    <section id="recommendations-section" className="w-full space-y-6 scroll-mt-24">
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#141722] text-zinc-100 text-xs font-medium px-4 py-2.5 rounded-xl shadow-2xl border border-amber-500/30 flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header Container with Subtle Graphic Glow */}
      <div className="bg-[#10121B] rounded-2xl border border-white/10 p-6 sm:p-8 space-y-6 relative overflow-hidden shadow-xl">
        <div
          className="absolute -top-24 -right-24 w-72 h-72 rounded-full pointer-events-none opacity-25 blur-3xl"
          style={{ background: "radial-gradient(circle, rgba(99,102,241,0.5) 0%, transparent 70%)" }}
          aria-hidden="true"
        />

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 relative z-10">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-400">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>হাইব্রিড রিকমেন্ডেশন ইঞ্জিন</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-white text-balance">
              আপনার ব্যক্তিগত পছন্দ অনুযায়ী প্রস্তাবিত
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400 max-w-2xl leading-relaxed">
              {browsingHistory.length > 0 || wishlist.length > 0
                ? "আপনার সাম্প্রতিক ব্রাউজিং, উইশলিস্ট এবং পছন্দের ক্যাটাগরি বিশ্লেষণ করে কনটেন্ট ও কোলাবোরেটিভ ফিল্টারিংয়ের মাধ্যমে নির্বাচিত কালেকশন।"
                : "আমাদের আন্তর্জাতিক মানসম্পন্ন এক্সপোর্ট কালেকশন—ছেলেদের পোশাক, বাচ্চাদের নরম সুতি ও মেয়েদের ডেনিম কালেকশন থেকে শীর্ষ বাছাই।"}
            </p>
          </div>

          <div className="flex items-center gap-2 self-start md:self-auto shrink-0">
            <button
              type="button"
              onClick={() => setShowAlgorithmDetails(!showAlgorithmDetails)}
              className="px-3.5 py-2 rounded-lg bg-[#181B27] border border-white/10 hover:border-indigo-400/50 text-zinc-300 hover:text-white text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <HelpCircle className="w-3.5 h-3.5 text-indigo-400" />
              <span>{showAlgorithmDetails ? "অ্যালগরিদম তথ্য লুকান" : "অ্যালগরিদম লজিক"}</span>
            </button>

            {browsingHistory.length > 0 && (
              <button
                type="button"
                onClick={handleReset}
                className="px-3.5 py-2 rounded-lg bg-[#181B27] hover:bg-[#222738] border border-white/10 text-zinc-300 hover:text-white text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3 h-3 text-rose-400" />
                <span>রিসেট পছন্দ</span>
              </button>
            )}
          </div>
        </div>

        {/* Algorithm Details Expander */}
        {showAlgorithmDetails && (
          <div className="p-4 bg-[#151824] border border-indigo-500/25 rounded-xl text-xs text-zinc-300 space-y-2.5 relative z-10">
            <div className="flex items-center gap-2 font-bold text-white font-serif">
              <Award className="w-4 h-4 text-amber-400" />
              <span>স্বপ্নকুঠির পার্সোনালাইজড রেকমেন্ডেশন আর্কিটেকচার</span>
            </div>
            <p className="leading-relaxed text-zinc-400">
              আমাদের ইঞ্জিনটি তিনটি স্তরের ডেটা বিশ্লেষণ করে:
              <strong className="text-zinc-200"> ১. কনটেন্ট-বেসড ফিল্টারিং (CBF):</strong> কাপড়ের ধরন, ডেমোগ্রাফিক ট্যাগ (Boys, Kids, Girls), ফেব্রিক GSM ও প্রাইস রেঞ্জ।
              <strong className="text-zinc-200"> ২. কোলাবোরেটিভ অ্যাসোসিয়েশন (CF):</strong> যে গ্রাহকরা মেয়েদের জিন্স দেখছেন তাদের জন্য ম্যাচিং টি-শার্ট অথবা বাচ্চাদের ডাংগরির সাথে রম্পার সেটের কো-অকারেন্স ম্যাট্রিক্স।
              <strong className="text-zinc-200"> ৩. রেগুলার বিহেভিয়ারাল ফিডব্যাক:</strong> সাম্প্রতিক ভিজিটের টাইম-ডিকে ও উইশলিস্ট ইনটেন্ট বুস্টিং।
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] text-zinc-400 font-mono tabular-nums">
              <span>সক্রিয় ব্রাউজড আইটেম: <strong className="text-white">{browsingHistory.length} টি</strong></span>
              <span aria-hidden="true">·</span>
              <span>উইশলিস্ট পণ্য: <strong className="text-white">{wishlist.length} টি</strong></span>
              <span aria-hidden="true">·</span>
              <span>পূর্বে ক্রয়কৃত: <strong className="text-white">{purchasedHistory.length} টি</strong></span>
            </div>
          </div>
        )}

        {/* Segmented Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-3 border-t border-white/[0.08] relative z-10">
          {FILTER_TABS.map(tab => {
            const isSelected = activeTab === tab.id;
            return (
              <button
                type="button"
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 rounded-lg text-xs transition-all shrink-0 cursor-pointer whitespace-nowrap ${
                  isSelected
                    ? "bg-gradient-to-r from-indigo-600 via-violet-600 to-rose-600 text-white font-semibold shadow-md shadow-indigo-950/50"
                    : "bg-[#171A26] hover:bg-[#1E2233] text-zinc-400 hover:text-white border border-white/[0.06]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="text-xs text-zinc-400 flex items-center justify-between relative z-10">
          <p>{activeTabMeta.desc}</p>
          <span className="text-[11px] text-zinc-500 font-mono tabular-nums hidden sm:inline">
            {recommendations.length} টি পণ্য
          </span>
        </div>
      </div>

      {/* Recommendations Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {recommendations.map(({ product, matchPercentage, reason }) => {
          const isWishlisted = wishlist.includes(product.id);

          return (
            <div
              key={product.id}
              className="bg-[#10121B] rounded-2xl border border-white/[0.08] hover:border-indigo-400/40 overflow-hidden flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 group shadow-xl shadow-black/40"
            >
              {/* Product Imagery */}
              <div
                className="relative aspect-[4/5] bg-[#0A0C12] overflow-hidden cursor-pointer"
                onClick={() => handleProductClick(product)}
              >
                <SmartImage
                  src={product.image}
                  alt={product.title}
                  fallbackTitle={product.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#10121B]/80 via-transparent to-transparent pointer-events-none" />

                {/* Wishlist Action */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleWishlist(product.id);
                  }}
                  aria-pressed={isWishlisted}
                  aria-label={isWishlisted ? "পছন্দের তালিকা থেকে বাদ দিন" : "পছন্দের তালিকায় রাখুন"}
                  className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-full backdrop-blur-md border flex items-center justify-center transition-all active:scale-95 cursor-pointer ${
                    isWishlisted
                      ? "bg-rose-500/25 border-rose-500/50 text-rose-400"
                      : "bg-[#090B10]/80 border-white/10 text-zinc-300 hover:text-rose-400"
                  }`}
                  title={isWishlisted ? "পছন্দের তালিকা থেকে বাদ দিন" : "পছন্দের তালিকায় রাখুন"}
                >
                  <Heart className={`w-4 h-4 ${isWishlisted ? "text-rose-500 fill-rose-500" : ""}`} />
                </button>

                {/* Quick View Hover Indicator */}
                <div className="absolute bottom-2.5 inset-x-2.5 opacity-0 group-hover:opacity-100 transition-opacity flex justify-center">
                  <span className="px-3 py-1 bg-[#090B10]/90 backdrop-blur-md rounded-lg text-white border border-white/15 text-[11px] font-medium flex items-center gap-1">
                    <Eye className="w-3.5 h-3.5 text-amber-400" />
                    <span>বিস্তারিত দেখুন</span>
                  </span>
                </div>
              </div>

              {/* Card Body (Zero-Pill Clean Metadata) */}
              <div className="p-4 flex flex-col flex-1 justify-between space-y-3">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs text-zinc-400">
                    <span className="truncate">{product.category}</span>
                    <div className="flex items-center gap-1.5 shrink-0 font-mono tabular-nums">
                      <span className="text-indigo-400 font-semibold">{matchPercentage}% ম্যাচ</span>
                      <span className="text-zinc-600" aria-hidden="true">·</span>
                      <span className="flex items-center gap-0.5 text-amber-400">
                        <Star className="w-3 h-3 fill-amber-400" />
                        <span className="text-zinc-200">{product.rating}</span>
                      </span>
                    </div>
                  </div>

                  <h3
                    className="font-serif font-bold text-sm text-white line-clamp-1 hover:text-amber-300 cursor-pointer transition-colors"
                    onClick={() => handleProductClick(product)}
                    title={product.title}
                  >
                    {product.title}
                  </h3>

                  <p className="text-[11px] text-zinc-400 leading-snug line-clamp-2 pt-0.5">
                    {reason}
                  </p>
                </div>

                {/* Price & Bag Action */}
                <div className="pt-2.5 border-t border-white/[0.06] flex items-center justify-between gap-2">
                  <span className="text-base font-mono tabular-nums font-bold text-amber-300">
                    {product.price}
                  </span>

                  <button
                    type="button"
                    onClick={() => addToCart(product, product.sizes[0], product.colors[0])}
                    className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-rose-600 to-amber-600 hover:opacity-95 text-white text-xs font-semibold transition-opacity flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>ব্যাগে নিন</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
