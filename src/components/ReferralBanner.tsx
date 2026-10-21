import React from "react";
import { Gift, Sparkles, ArrowRight, Coins, Users, CheckCircle2 } from "lucide-react";
import { useShop } from "../context/ShopContext";

export default function ReferralBanner() {
  const { setIsReferralModalOpen, referralProfile } = useShop();

  return (
    <section className="px-4">
      <div className="bg-gradient-to-r from-red-700 via-rose-700 to-amber-600 rounded-[2.5rem] p-8 md:p-10 text-white shadow-xl relative overflow-hidden flex flex-col lg:flex-row items-center justify-between gap-8 border border-white/20">
        {/* Glow circles */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-amber-400/20 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-rose-500/20 rounded-full blur-3xl pointer-events-none"></div>

        <div className="flex-1 space-y-4 relative z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-xs font-bold uppercase tracking-wider text-amber-300">
            <Gift className="w-4 h-4" /> Swapnokutir Referral Program
          </div>

          <h2 className="text-2xl sm:text-4xl font-serif font-extrabold tracking-tight leading-tight">
            বন্ধুকে আমন্ত্রণ জানান, <br className="hidden sm:inline" />
            উভয়েই উপভোগ করুন <span className="text-amber-300">আকর্ষণীয় অফার!</span>
          </h2>

          <p className="text-sm sm:text-base text-white/90 max-w-xl leading-relaxed">
            আপনার রেফারেল কোড ব্যবহার করে বন্ধু পাবেন তার প্রথম কেনাকাটায় <strong className="text-amber-200">১৫% ইনস্ট্যান্ট ডিসকাউন্ট</strong>, আর সফল অর্ডারে আপনি পাবেন <strong className="text-amber-200">৳২৫০ ক্যাশ রিওয়ার্ড ব্যালেন্স</strong>!
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2 text-xs sm:text-sm font-medium">
            <div className="flex items-center gap-1.5 bg-black/20 px-3 py-1.5 rounded-full backdrop-blur-sm">
              <CheckCircle2 className="w-4 h-4 text-amber-300" />
              <span>বন্ধু পাবে ১৫% ছাড়</span>
            </div>
            <div className="flex items-center gap-1.5 bg-black/20 px-3 py-1.5 rounded-full backdrop-blur-sm">
              <Coins className="w-4 h-4 text-amber-300" />
              <span>আপনার জন্য ৳২৫০ ক্যাশ পয়েন্ট</span>
            </div>
            <div className="flex items-center gap-1.5 bg-black/20 px-3 py-1.5 rounded-full backdrop-blur-sm">
              <Users className="w-4 h-4 text-amber-300" />
              <span>আনলিমিটেড রেফার করুন</span>
            </div>
          </div>
        </div>

        {/* Right Action Card */}
        <div className="relative z-10 w-full lg:w-auto flex flex-col sm:flex-row lg:flex-col items-center gap-4 bg-white/10 backdrop-blur-xl p-6 rounded-3xl border border-white/20 text-center sm:text-left lg:text-center min-w-[280px]">
          <div>
            <span className="text-xs uppercase tracking-widest text-amber-200 font-bold block mb-1">
              আপনার বর্তমান রেফারেল ব্যালেন্স
            </span>
            <div className="text-3xl sm:text-4xl font-serif font-extrabold text-white">
              ৳{referralProfile?.availableBalance || 0}
            </div>
            <span className="text-[11px] text-white/80 block mt-1">
              কোড: <strong className="font-mono bg-white/20 px-2 py-0.5 rounded text-amber-200">{referralProfile?.referralCode || "SWAPNO-VIP-01"}</strong>
            </span>
          </div>

          <button
            onClick={() => setIsReferralModalOpen(true)}
            className="w-full py-3.5 px-6 rounded-2xl bg-white text-neutral-900 font-bold text-sm hover:bg-amber-100 transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-2 group"
          >
            <span>রেফার করুন ও পয়েন্ট দেখুন</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform text-red-600" />
          </button>
        </div>
      </div>
    </section>
  );
}
