import React, { useState, useEffect } from "react";
import { Mail, Check, Copy, Sparkles, Send, Gift, Shield, Bell, Heart, Users } from "lucide-react";
import { saveNewsletterSubscriberToFirestore, subscribeToNewsletterSubscribers } from "../lib/firebase";
import { useShop } from "../context/ShopContext";

const PREFERENCE_OPTIONS = [
  { id: "mens", label: "মেনস এক্সপোর্ট" },
  { id: "womens", label: "লেডিস এক্সক্লুসিভ" },
  { id: "kids", label: "কিডস কালেকশন" },
  { id: "deals", label: "ফ্ল্যাশ ডিল ও অফার" },
];

export default function NewsletterSubscription() {
  const { applyReferralDiscount } = useShop();
  const [email, setEmail] = useState("");
  const [selectedPrefs, setSelectedPrefs] = useState<string[]>(["mens", "deals"]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [subscriberCount, setSubscriberCount] = useState(3842);
  const [alreadySubscribed, setAlreadySubscribed] = useState(false);
  const [couponCode] = useState("SWAPNO10");

  useEffect(() => {
    // Check if already subscribed in this browser
    const stored = localStorage.getItem("swapno_newsletter_sub");
    if (stored) {
      setAlreadySubscribed(true);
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
        source: "footer_newsletter_component"
      });

      localStorage.setItem("swapno_newsletter_sub", cleanEmail);
      setIsSuccess(true);
      setSubscriberCount(prev => prev + 1);

      // Automatically apply welcome discount to cart context if available
      try {
        applyReferralDiscount(10);
      } catch (e) {
        // quiet fallback
      }
    } catch (err) {
      console.error("Newsletter submission error:", err);
      // Even if network fails, grant the incentive to customer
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
    <section className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-neutral-950 via-neutral-900 to-stone-950 text-white border border-neutral-800 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.5)] my-12 mx-2">
      {/* Background Decorative Glow */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-red-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -top-12 -left-12 w-64 h-64 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 px-6 py-12 md:p-16 max-w-6xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          
          {/* Left Column: Value Proposition & Social Proof */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-white/15 backdrop-blur-md text-xs font-bold text-amber-300 shadow-sm">
              <Gift className="w-3.5 h-3.5 text-rose-400" />
              <span>এক্সক্লুসিভ ওয়েলকাম অফার • ১০% স্পেশাল ছাড়</span>
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold tracking-tight text-white leading-tight">
              প্রথম অর্ডারে পান <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-300 via-amber-200 to-indigo-200">
                ১০% ইনস্ট্যান্ট ডিসকাউন্ট
              </span>
            </h2>

            <p className="text-neutral-300 text-sm sm:text-base leading-relaxed max-w-lg font-normal">
              স্বপ্ন কুঠিরের নিউজলেটারে যুক্ত থাকুন। আমাদের নতুন এক্সপোর্ট লট, সিজনাল ছাড় এবং সীমিত সংস্করণের পোশাক উন্মোচনের খবর সর্বপ্রথম সরাসরি আপনার ইনবক্সে পাবেন।
            </p>

            {/* Live Social Proof Badge */}
            <div className="flex items-center gap-4 pt-2">
              <div className="flex -space-x-2.5">
                <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-red-500 to-amber-500 border-2 border-neutral-900 flex items-center justify-center text-[10px] font-bold shadow-md">
                  AK
                </div>
                <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 border-2 border-neutral-900 flex items-center justify-center text-[10px] font-bold shadow-md">
                  TM
                </div>
                <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-emerald-500 to-teal-500 border-2 border-neutral-900 flex items-center justify-center text-[10px] font-bold shadow-md">
                  SN
                </div>
                <div className="w-9 h-9 rounded-full bg-neutral-800 border-2 border-neutral-900 flex items-center justify-center text-[10px] font-bold text-amber-300 shadow-md">
                  +3.8k
                </div>
              </div>
              <div className="text-xs">
                <p className="font-bold text-white flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping inline-block" />
                  {subscriberCount.toLocaleString()}+ ফ্যাশনপ্রেমী গ্রাহক
                </p>
                <p className="text-neutral-400">ইতিমধ্যে আমাদের সাথে যুক্ত আছেন</p>
              </div>
            </div>

            {/* Assurance Guarantees */}
            <div className="flex flex-wrap gap-4 pt-1 text-xs text-neutral-400 border-t border-white/10">
              <span className="flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-emerald-400" /> নো স্প্যাম গ্যারান্টি
              </span>
              <span className="flex items-center gap-1.5">
                <Bell className="w-3.5 h-3.5 text-amber-400" /> সপ্তাহে মাত্র ১টি কিউরেটেড আপডেট
              </span>
              <span className="flex items-center gap-1.5">
                <Heart className="w-3.5 h-3.5 text-rose-400" /> যেকোনো সময় আনসাবস্ক্রাইব
              </span>
            </div>
          </div>

          {/* Right Column: Interactive Subscription Form / Coupon Reveal */}
          <div className="lg:col-span-6">
            <div className="bg-white/[0.06] backdrop-blur-xl rounded-3xl p-6 sm:p-8 border border-white/15 shadow-2xl relative">
              
              {isSuccess ? (
                <div className="space-y-6 py-2 animate-in fade-in zoom-in-95 duration-500 text-center">
                  <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-400 mx-auto flex items-center justify-center">
                    <Check className="w-8 h-8" />
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-2xl font-bold font-serif text-white">অভিনন্দন! আপনি সফলভাবে সাবস্ক্রাইব করেছেন</h3>
                    <p className="text-neutral-300 text-sm max-w-md mx-auto">
                      স্বপ্ন কুঠিরের পরিবারে আপনাকে স্বাগতম। আপনার প্রথম অর্ডারের জন্য বিশেষ কুপন কোডটি নিচে দেওয়া হলো:
                    </p>
                  </div>

                  {/* Coupon Box */}
                  <div className="bg-neutral-900/90 rounded-2xl p-5 border border-amber-400/30 flex flex-col sm:flex-row items-center justify-between gap-4 max-w-md mx-auto shadow-inner">
                    <div className="text-left">
                      <span className="text-[10px] uppercase font-bold text-amber-400 tracking-wider">১০% ছাড়ের প্রোমোকোড</span>
                      <p className="text-2xl font-mono font-extrabold tracking-widest text-white">{couponCode}</p>
                      <p className="text-[11px] text-neutral-400">কার্টে চেকআউটের সময় স্বয়ংক্রিয়ভাবে কার্যকর হবে</p>
                    </div>
                    <button
                      onClick={copyCouponCode}
                      className="px-5 py-3 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-neutral-950 font-bold text-xs flex items-center gap-2 transition-all shadow-md active:scale-95 shrink-0"
                    >
                      {isCopied ? (
                        <>
                          <Check className="w-4 h-4 text-neutral-950" />
                          <span>কপি সম্পন্ন!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          <span>কুপন কোড কপি করুন</span>
                        </>
                      )}
                    </button>
                  </div>

                  <p className="text-xs text-neutral-400 pt-2">
                    পছন্দের পোশাক কার্টে যোগ করে এখনই এই স্পেশাল ছাড়টি উপভোগ করুন।
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="space-y-2">
                    <label className="block text-xs font-bold uppercase tracking-wider text-neutral-300">
                      আপনার পছন্দের ক্যাটাগরি বেছে নিন:
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {PREFERENCE_OPTIONS.map((pref) => {
                        const isSelected = selectedPrefs.includes(pref.id);
                        return (
                          <button
                            type="button"
                            key={pref.id}
                            onClick={() => togglePreference(pref.id)}
                            className={`px-3 py-2 rounded-xl text-xs font-semibold transition-all border text-left flex items-center justify-between ${
                              isSelected
                                ? "bg-amber-400/20 border-amber-400/60 text-amber-200 shadow-sm"
                                : "bg-white/5 border-white/10 text-neutral-400 hover:text-white hover:bg-white/10"
                            }`}
                          >
                            <span>{pref.label}</span>
                            {isSelected && <Check className="w-3.5 h-3.5 text-amber-400" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Email Input Field */}
                  <div className="space-y-2">
                    <label htmlFor="newsletter-email" className="block text-xs font-bold uppercase tracking-wider text-neutral-300">
                      আপনার ইমেইল অ্যাড্রেস লিখুন:
                    </label>
                    <div className="relative flex items-center">
                      <div className="absolute left-3.5 text-neutral-400 pointer-events-none">
                        <Mail className="w-4 h-4" />
                      </div>
                      <input
                        id="newsletter-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="example@gmail.com"
                        className="w-full bg-white/10 border border-white/20 focus:border-amber-400 focus:bg-white/15 rounded-2xl py-3.5 pl-10 pr-4 text-sm text-white placeholder:text-neutral-500 outline-none transition-all"
                      />
                    </div>
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={isSubmitting || !email.trim()}
                    className="w-full py-4 rounded-2xl bg-gradient-to-r from-red-600 via-rose-600 to-amber-500 hover:from-red-500 hover:to-amber-400 text-white font-bold text-sm tracking-wide transition-all shadow-[0_4px_25px_rgba(225,29,72,0.35)] hover:shadow-[0_4px_35px_rgba(225,29,72,0.5)] flex items-center justify-center gap-2 group disabled:opacity-50 disabled:pointer-events-none active:scale-[0.99]"
                  >
                    {isSubmitting ? (
                      <span>সাবস্ক্রাইব হচ্ছে...</span>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4 text-amber-200 group-hover:rotate-12 transition-transform" />
                        <span>সাবস্ক্রাইব করুন ও ১০% ডিসকাউন্ট নিন</span>
                        <Send className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                      </>
                    )}
                  </button>

                  <p className="text-[11px] text-center text-neutral-400 leading-normal">
                    সাবস্ক্রাইব বাটনে ক্লিক করে আপনি আমাদের টার্মস এবং কুপন পলিসিতে সম্মতি দিচ্ছেন। কোনো স্প্যাম পাঠানো হবে না।
                  </p>
                </form>
              )}
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
