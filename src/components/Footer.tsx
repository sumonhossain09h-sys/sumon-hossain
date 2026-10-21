import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { 
  Mail, Check, Copy, Sparkles, Send, Gift, Shield, Bell, Heart, 
  Phone, MapPin, Clock, ArrowRight, ShieldCheck, Truck, RefreshCw,
  ExternalLink, Bot, CheckCircle, Ruler
} from "lucide-react";
import { saveNewsletterSubscriberToFirestore, subscribeToNewsletterSubscribers } from "../lib/firebase";
import { useShop } from "../context/ShopContext";

const PREFERENCE_OPTIONS = [
  { id: "mens", label: "মেনস এক্সপোর্ট" },
  { id: "womens", label: "লেডিস কালেকশন" },
  { id: "kids", label: "কিডস কালেকশন" },
  { id: "deals", label: "ফ্ল্যাশ অফার ও ডিল" },
];

export default function Footer() {
  const { applyReferralDiscount, setIsCartOpen, openSizeGuide } = useShop();
  const [email, setEmail] = useState("");
  const [selectedPrefs, setSelectedPrefs] = useState<string[]>(["mens", "deals"]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [subscriberCount, setSubscriberCount] = useState(3842);
  const [couponCode] = useState("SWAPNO10");

  useEffect(() => {
    // Check if already subscribed locally
    const stored = localStorage.getItem("swapno_newsletter_sub");
    if (stored) {
      setEmail(stored);
    }

    // Subscribe to realtime count from Firestore
    const unsubscribe = subscribeToNewsletterSubscribers((list) => {
      if (list && list.length > 0) {
        setSubscriberCount(3840 + list.length);
      }
    });

    return () => unsubscribe();
  }, []);

  const togglePreference = (id: string) => {
    if (selectedPrefs.includes(id)) {
      if (selectedPrefs.length > 1) {
        setSelectedPrefs(selectedPrefs.filter(p => p !== id));
      }
    } else {
      setSelectedPrefs([...selectedPrefs, id]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim();
    if (!cleanEmail || !cleanEmail.includes("@") || !cleanEmail.includes(".")) {
      return;
    }

    setIsSubmitting(true);
    try {
      await saveNewsletterSubscriberToFirestore({
        email: cleanEmail,
        preferences: selectedPrefs,
        couponCode: couponCode,
        source: "global_footer_subscription"
      });

      localStorage.setItem("swapno_newsletter_sub", cleanEmail);
      setIsSuccess(true);
      setSubscriberCount(prev => prev + 1);

      try {
        applyReferralDiscount(10);
      } catch (err) {
        // Fallback gracefully
      }
    } catch (err) {
      console.error("Newsletter submission error:", err);
      localStorage.setItem("swapno_newsletter_sub", cleanEmail);
      setIsSuccess(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  const copyCouponCode = () => {
    navigator.clipboard.writeText(couponCode);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2500);
  };

  return (
    <footer className="bg-neutral-950 text-neutral-300 border-t border-neutral-800 pt-16 pb-12 relative overflow-hidden">
      {/* Ambient Lighting Accents */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-red-950/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-amber-950/15 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-16">
        
        {/* ========================================================================= */}
        {/* 1. NEWSLETTER LEAD CAPTURE SECTION (HERO LEAD ENGINE IN FOOTER)            */}
        {/* ========================================================================= */}
        <section 
          id="newsletter-section" 
          className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-neutral-900 via-neutral-900/90 to-stone-900 p-8 sm:p-10 md:p-12 border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.5)]"
        >
          {/* Subtle Shimmer Bar at the top */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-red-600 via-amber-400 to-indigo-600" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            
            {/* Left Column: Offer, Copy & Social Proof */}
            <div className="lg:col-span-6 space-y-4">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 backdrop-blur-md text-xs font-bold text-amber-300">
                <Gift className="w-3.5 h-3.5 text-rose-400" />
                <span>ভিআইপি ক্লাব • প্রথম অর্ডারে ১০% নিশ্চিত ছাড়</span>
              </div>

              <h3 className="text-2xl sm:text-3xl md:text-4xl font-serif font-bold text-white tracking-tight leading-tight">
                স্বপ্ন কুঠিরের নিউজলেটারে যুক্ত হোন, <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-300 via-amber-200 to-indigo-200">
                  ইনস্ট্যান্ট ১০% ওয়েলকাম কুপন পান
                </span>
              </h3>

              <p className="text-neutral-400 text-sm sm:text-base leading-relaxed max-w-lg">
                আন্তর্জাতিক মানের এক্সপোর্ট লট উন্মোচন, সিক্রেট ফ্ল্যাশ সেল এবং লিমিটেড এডিশন পোশাকের আপডেট সর্বপ্রথম সরাসরি আপনার ইনবক্সে পান।
              </p>

              {/* Live Social Proof Badge */}
              <div className="flex items-center gap-3 pt-2">
                <div className="flex -space-x-2">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-rose-500 to-amber-500 border-2 border-neutral-900 flex items-center justify-center text-[9px] font-bold text-white">
                    SK
                  </div>
                  <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 border-2 border-neutral-900 flex items-center justify-center text-[9px] font-bold text-white">
                    RB
                  </div>
                  <div className="w-8 h-8 rounded-full bg-neutral-800 border-2 border-neutral-900 flex items-center justify-center text-[9px] font-bold text-amber-300">
                    +3.8k
                  </div>
                </div>
                <div className="text-xs">
                  <span className="font-bold text-white flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    {subscriberCount.toLocaleString()}+ ফ্যাশনপ্রেমী গ্রাহক
                  </span>
                  <span className="text-neutral-400 text-[11px]">ইতিমধ্যে আমাদের কমিউনিটিতে যুক্ত হয়েছেন</span>
                </div>
              </div>

              {/* Guarantees */}
              <div className="flex flex-wrap items-center gap-4 text-xs text-neutral-400 pt-1">
                <span className="flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5 text-emerald-400" /> ১০০% নো-স্প্যাম
                </span>
                <span>•</span>
                <span className="flex items-center gap-1.5">
                  <Bell className="w-3.5 h-3.5 text-amber-400" /> সপ্তাহে মাত্র ১টি কিউরেটেড আপডেট
                </span>
                <span>•</span>
                <span className="flex items-center gap-1.5">
                  <Heart className="w-3.5 h-3.5 text-rose-400" /> যেকোনো সময় আনসাবস্ক্রাইব
                </span>
              </div>
            </div>

            {/* Right Column: Interactive Subscription Form & Voucher */}
            <div className="lg:col-span-6">
              <div className="bg-white/[0.05] backdrop-blur-xl rounded-2xl p-5 sm:p-7 border border-white/10 shadow-xl">
                
                {isSuccess ? (
                  <div className="space-y-4 animate-in fade-in zoom-in-95 duration-500">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center">
                      <CheckCircle className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="text-xl font-bold text-white">অভিনন্দন! আপনি সফলভাবে যুক্ত হয়েছেন</h4>
                      <p className="text-xs text-neutral-300 mt-1">
                        আপনার ১০% ওয়েলকাম ডিসকাউন্ট কোড নিচে প্রস্তুত রয়েছে:
                      </p>
                    </div>

                    <div className="bg-neutral-950/80 p-4 rounded-xl border border-amber-500/30 flex items-center justify-between gap-3">
                      <div>
                        <span className="text-[10px] uppercase tracking-wider text-amber-400 font-bold block">
                          ১০% ছাড় কুপন কোড
                        </span>
                        <span className="font-mono text-xl sm:text-2xl font-black text-white tracking-widest">
                          {couponCode}
                        </span>
                      </div>
                      <button
                        onClick={copyCouponCode}
                        className="px-3.5 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-neutral-950 text-xs font-bold transition-colors flex items-center gap-1.5 shadow-sm active:scale-95"
                      >
                        {isCopied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                        <span>{isCopied ? "কপি হয়েছে!" : "কোড কপি করুন"}</span>
                      </button>
                    </div>

                    <div className="flex items-center justify-between text-xs pt-1">
                      <span className="text-emerald-400 font-semibold flex items-center gap-1">
                        <Sparkles className="w-3.5 h-3.5" /> ডিসকাউন্ট ব্যাগে সরাসরি প্রযোজ্য
                      </span>
                      <button
                        onClick={() => setIsCartOpen(true)}
                        className="text-amber-300 hover:text-amber-200 underline font-semibold"
                      >
                        শপিং ব্যাগ দেখুন &rarr;
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                      <label htmlFor="footer-newsletter-email" className="block text-xs font-bold uppercase tracking-wider text-neutral-300 mb-2">
                        আপনার ইমেইল অ্যাড্রেস
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-neutral-400">
                          <Mail className="w-4 h-4" />
                        </div>
                        <input
                          id="footer-newsletter-email"
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="yourname@gmail.com"
                          className="w-full pl-10 pr-28 py-3.5 rounded-xl bg-neutral-950/80 border border-neutral-700 text-white placeholder:text-neutral-500 text-sm focus:outline-none focus:border-amber-400 transition-colors shadow-inner"
                        />
                        <button
                          type="submit"
                          disabled={isSubmitting}
                          className="absolute right-1.5 top-1.5 bottom-1.5 px-4 rounded-lg bg-red-600 hover:bg-red-700 text-white font-bold text-xs flex items-center gap-1.5 transition-colors shadow-md disabled:opacity-50 active:scale-95"
                        >
                          {isSubmitting ? (
                            <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          ) : (
                            <>
                              <span>সাবস্ক্রাইব</span>
                              <Send className="w-3 h-3" />
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Category Preferences */}
                    <div>
                      <span className="block text-[11px] font-semibold text-neutral-400 mb-2">
                        কোন ধরনের পোশাকে আপনার আগ্রহ? (একাধিক বাছাই করতে পারেন):
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {PREFERENCE_OPTIONS.map((opt) => {
                          const isSelected = selectedPrefs.includes(opt.id);
                          return (
                            <button
                              type="button"
                              key={opt.id}
                              onClick={() => togglePreference(opt.id)}
                              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                                isSelected
                                  ? "bg-amber-400 text-neutral-950 font-bold shadow-sm scale-105"
                                  : "bg-white/10 text-neutral-300 hover:bg-white/20"
                              }`}
                            >
                              {isSelected && <Check className="w-3 h-3 inline mr-1" />}
                              {opt.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <p className="text-[11px] text-neutral-400 leading-relaxed pt-1">
                      🔒 আপনার তথ্য সম্পূর্ণ সুরক্ষিত থাকবে। যেকোনো সময় ১-ক্লিকে আনসাবস্ক্রাইব করতে পারবেন।
                    </p>
                  </form>
                )}

              </div>
            </div>

          </div>
        </section>


        {/* ========================================================================= */}
        {/* 2. RICH BRAND & STORE NAVIGATION COLUMNS                                   */}
        {/* ========================================================================= */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-4">
          
          {/* Col 1: Brand Info & Vision */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-2">
              <span className="text-xl font-bold font-serif tracking-tight text-white">স্বপ্ন কুঠির</span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-red-600/20 text-red-400 border border-red-500/30 font-bold">
                RED BATI
              </span>
            </div>
            
            <p className="text-sm text-neutral-400 leading-relaxed">
              স্বপ্ন কুঠির (Swapno Kutheir) - Red Bati International-এর একটি গর্বিত অঙ্গপ্রতিষ্ঠান। আন্তর্জাতিক শীর্ষ ব্র্যান্ডের জন্য প্রস্তুতকৃত ১০০% এক্সপোর্ট কোয়ালিটি টুইল চিনো, কম্বড কটন টি-শার্ট ও প্রিমিয়াম পোশাক এখন আপনার হাতের নাগালে।
            </p>

            <div className="space-y-2 text-xs text-neutral-400 pt-2">
              <div className="flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-red-500 shrink-0" />
                <span>বাড়ি #১২, রোড #০৫, গুলশান-১, ঢাকা - ১২১২, বাংলাদেশ</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-amber-500 shrink-0" />
                <span>হটলাইন: +880 1700-123456 (সকাল ৯টা - রাত ১০টা)</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>ডেলিভারি: সারাদেশে ক্যাশ অন ডেলিভারি (২৪ - ৪৮ ঘণ্টা)</span>
              </div>
            </div>
          </div>

          {/* Col 2: Collections */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider">আমাদের কালেকশন</h4>
            <ul className="space-y-2 text-xs text-neutral-400">
              <li>
                <a href="#products-section" className="hover:text-amber-300 transition-colors flex items-center gap-1.5">
                  <ArrowRight className="w-3 h-3 text-red-500" /> প্রিমিয়াম টুইল চিনো প্যান্ট
                </a>
              </li>
              <li>
                <a href="#products-section" className="hover:text-amber-300 transition-colors flex items-center gap-1.5">
                  <ArrowRight className="w-3 h-3 text-red-500" /> এক্সপোর্ট হেভিওয়েট পোলো ও টি-শার্ট
                </a>
              </li>
              <li>
                <a href="#products-section" className="hover:text-amber-300 transition-colors flex items-center gap-1.5">
                  <ArrowRight className="w-3 h-3 text-red-500" /> এক্সক্লুসিভ উইমেন্স ফ্যাশন ও টপস
                </a>
              </li>
              <li>
                <a href="#products-section" className="hover:text-amber-300 transition-colors flex items-center gap-1.5">
                  <ArrowRight className="w-3 h-3 text-red-500" /> শিশুদের ত্বক-বান্ধব সুতি পোশাক
                </a>
              </li>
              <li>
                <Link to="/trial" className="hover:text-amber-300 transition-colors flex items-center gap-1.5 text-amber-200 font-semibold">
                  <Sparkles className="w-3 h-3 text-amber-400" /> ভার্চুয়াল এআই ট্রায়াল রুম (ট্রাই করুন)
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Customer Care & Assurance */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider">গ্রাহক সেবা ও নীতি</h4>
            <ul className="space-y-2 text-xs text-neutral-400">
              <li>
                <button
                  type="button"
                  onClick={() => openSizeGuide()}
                  className="text-amber-300 hover:text-amber-200 transition-colors flex items-center gap-1.5 font-bold cursor-pointer"
                >
                  <Ruler className="w-3.5 h-3.5 text-amber-400" />
                  <span>📏 সাইজ গাইড ও মাপের চার্ট</span>
                </button>
              </li>
              <li className="flex items-center gap-2">
                <Truck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>ক্যাশ অন ডেলিভারি (পণ্য দেখে পেমেন্ট)</span>
              </li>
              <li className="flex items-center gap-2">
                <RefreshCw className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                <span>৭ দিনের সম্পূর্ণ ফ্রি সাইজ এক্সচেঞ্জ</span>
              </li>
              <li className="flex items-center gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>১০০% খাঁটি ও আসল ফেব্রিক গ্যারান্টি</span>
              </li>
              <li>
                <a href="#newsletter-section" className="text-neutral-400 hover:text-white transition-colors">
                  নিউজলেটার ও প্রাইভেসি পলিসি
                </a>
              </li>
              <li>
                <Link to="/admin" className="text-neutral-400 hover:text-white transition-colors">
                  অর্ডার স্ট্যাটাস ও ট্র্যাকিং
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Human Stylist & Direct Help */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider">লাইভ সহায়তা</h4>
            <p className="text-xs text-neutral-400 leading-relaxed">
              যেকোনো সাইজ বা ফেব্রিক নিয়ে দ্বিধায় থাকলে আমাদের বাংলা এআই ফ্যাশন স্টাইলিস্ট লাইসার সাথে সরাসরি কথা বলুন।
            </p>
            <div className="pt-1">
              <button
                onClick={() => {
                  const agentBtn = document.querySelector('[aria-label="Open Laisa Assistant"]') as HTMLElement;
                  if (agentBtn) agentBtn.click();
                }}
                className="w-full py-2.5 px-3 bg-white/10 hover:bg-white/20 border border-white/15 rounded-xl text-xs font-bold text-white flex items-center justify-center gap-2 transition-colors shadow-sm"
              >
                <Bot className="w-4 h-4 text-fuchsia-400" />
                <span>লাইসার সাথে কথা বলুন</span>
              </button>
            </div>
          </div>

        </div>


        {/* ========================================================================= */}
        {/* 3. PAYMENT BADGES & COPYRIGHT BAR                                         */}
        {/* ========================================================================= */}
        <div className="pt-8 border-t border-neutral-800 flex flex-col md:flex-row items-center justify-between gap-6 text-xs text-neutral-500">
          
          <div className="flex flex-wrap items-center gap-2 text-[11px]">
            <span className="text-neutral-400 font-semibold mr-1">নিরাপদ পেমেন্ট পার্টনার:</span>
            <span className="px-2 py-0.5 rounded bg-neutral-900 border border-neutral-800 text-neutral-300 font-medium">ক্যাশ অন ডেলিভারি (COD)</span>
            <span className="px-2 py-0.5 rounded bg-neutral-900 border border-neutral-800 text-neutral-300 font-medium">বিকাশ (bKash)</span>
            <span className="px-2 py-0.5 rounded bg-neutral-900 border border-neutral-800 text-neutral-300 font-medium">নগদ (Nagad)</span>
            <span className="px-2 py-0.5 rounded bg-neutral-900 border border-neutral-800 text-neutral-300 font-medium">ভিসা / মাস্টারকার্ড</span>
          </div>

          <div className="flex items-center gap-4 text-neutral-400">
            <span>&copy; {new Date().getFullYear()} স্বপ্ন কুঠির (Swapno Kutheir). সর্বস্বত্ব সংরক্ষিত।</span>
            <span className="text-neutral-700">•</span>
            {/* Discreet Admin Link */}
            <Link 
              to="/admin" 
              className="text-neutral-600 hover:text-neutral-400 transition-colors flex items-center gap-1 text-[11px]"
              title="Store Admin Panel"
            >
              <ShieldCheck className="w-3 h-3" /> অ্যাডমিন
            </Link>
          </div>

        </div>

      </div>
    </footer>
  );
}
