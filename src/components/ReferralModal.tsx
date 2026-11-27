import React, { useState } from "react";
import {
  X,
  Gift,
  Copy,
  Check,
  Share2,
  Coins,
  Users,
  ArrowRight,
  Tag,
  Sparkles,
  ShieldCheck,
  TrendingUp,
  Award,
  AlertCircle
} from "lucide-react";
import { useShop } from "../context/ShopContext";

export default function ReferralModal() {
  const {
    isReferralModalOpen,
    setIsReferralModalOpen,
    referralProfile,
    referrals,
    allReferrals,
    allReferralProfiles,
    redemptions,
    redeemRewardVoucher,
    currentUser,
    loginWithGoogle
  } = useShop();

  const [activeTab, setActiveTab] = useState<"share" | "wallet" | "history" | "all">("share");
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedVoucher, setCopiedVoucher] = useState<string | null>(null);
  const [redeemLoading, setRedeemLoading] = useState(false);
  const [voucherSuccessMsg, setVoucherSuccessMsg] = useState<string | null>(null);
  const [voucherErrorMsg, setVoucherErrorMsg] = useState<string | null>(null);

  if (!isReferralModalOpen) return null;

  const currentCode = referralProfile?.referralCode || "SWAPNO-VIP-01";
  const origin = typeof window !== "undefined" ? window.location.origin : "https://swapnokutheir.com";
  const referralLink = `${origin}/?ref=${currentCode}`;

  const handleCopyCode = () => {
    navigator.clipboard.writeText(currentCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2500);
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(referralLink);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const shareText = encodeURIComponent(
    `স্বপ্ন কুঠির (Swapnokutir - Redbird International)-এর প্রিমিয়াম পোশাকে আমার রেফারেল কোড "${currentCode}" ব্যবহার করে পান ১৫% বিশেষ ছাড়! এখনই অর্ডার করুন: ${referralLink}`
  );

  const handleRedeem = async (amount: number) => {
    setRedeemLoading(true);
    setVoucherSuccessMsg(null);
    setVoucherErrorMsg(null);
    try {
      const result = await redeemRewardVoucher(amount);
      if (result.success && result.couponCode) {
        setVoucherSuccessMsg(result.message);
      } else {
        setVoucherErrorMsg(result.message || "রিওয়ার্ড রিডিম করা সম্ভব হয়নি।");
      }
    } catch (e: any) {
      setVoucherErrorMsg("রিওয়ার্ড রিডিম করার সময় সমস্যা হয়েছে: " + (e?.message || "দয়া করে আবার চেষ্টা করুন।"));
    } finally {
      setRedeemLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn"
      onClick={() => setIsReferralModalOpen(false)}
    >
      <div
        className="bg-[#0D0F16] text-zinc-100 w-full max-w-3xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh] border border-white/10"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-rose-700 via-red-700 to-amber-600 p-6 sm:p-8 text-white relative">
          <button
            onClick={() => setIsReferralModalOpen(false)}
            className="absolute top-5 right-5 w-9 h-9 rounded-full bg-black/25 hover:bg-black/45 text-white flex items-center justify-center transition-colors backdrop-blur-sm cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-2xl bg-black/25 backdrop-blur-md flex items-center justify-center text-amber-300 border border-white/15">
              <Gift className="w-6 h-6" />
            </div>
            <span className="text-xs font-bold uppercase tracking-widest px-3 py-1 bg-black/25 rounded-full backdrop-blur-sm border border-white/15">
              Customer Referral & Rewards Program
            </span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-serif font-bold tracking-tight">
            বন্ধুকে রেফার করুন ও জিতে নিন <span className="text-amber-300">৳২৫০ ক্যাশ রিওয়ার্ড!</span>
          </h2>
          <p className="text-xs sm:text-sm text-white/90 mt-1.5 max-w-xl leading-relaxed">
            আপনার বন্ধু পাবে তার প্রথম কেনাকাটায় <span className="font-bold underline decoration-amber-300">১৫% ইনস্ট্যান্ট ছাড়</span>, এবং অর্ডার সম্পূর্ণ হতেই আপনার ওয়ালেটে জমা হবে <span className="font-bold underline decoration-amber-300">৳২৫০ রিওয়ার্ড ব্যালেন্স</span>।
          </p>

          {/* Quick Balance Ticker */}
          <div className="mt-4 flex flex-wrap gap-3 pt-3.5 border-t border-white/20 text-xs sm:text-sm">
            <div className="flex items-center gap-1.5 bg-black/25 px-3.5 py-1.5 rounded-full backdrop-blur-sm border border-white/10">
              <Coins className="w-4 h-4 text-amber-300" />
              <span>উপলব্ধ রিওয়ার্ড ব্যালেন্স:</span>
              <strong className="text-amber-300 text-sm sm:text-base font-bold font-mono tabular-nums">
                ৳{referralProfile?.availableBalance || 0}
              </strong>
            </div>

            <div className="flex items-center gap-1.5 bg-black/25 px-3.5 py-1.5 rounded-full backdrop-blur-sm border border-white/10">
              <Users className="w-4 h-4 text-white" />
              <span>মোট সফল রেফারেল:</span>
              <strong className="text-white font-bold font-mono tabular-nums">
                {referralProfile?.totalReferredCount || 0} জন
              </strong>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-white/[0.08] bg-[#10121A] px-6 pt-3 gap-3 overflow-x-auto no-scrollbar text-xs sm:text-sm font-semibold">
          <button
            onClick={() => setActiveTab("share")}
            className={`pb-3 px-3 border-b-2 flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === "share"
                ? "border-rose-500 text-rose-400 font-bold"
                : "border-transparent text-zinc-400 hover:text-white"
            }`}
          >
            <Share2 className="w-4 h-4" />
            শেয়ার ও রেফার করুন
          </button>
          <button
            onClick={() => setActiveTab("wallet")}
            className={`pb-3 px-3 border-b-2 flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === "wallet"
                ? "border-rose-500 text-rose-400 font-bold"
                : "border-transparent text-zinc-400 hover:text-white"
            }`}
          >
            <Coins className="w-4 h-4" />
            রিওয়ার্ড ওয়ালেট ও ভাউচার
          </button>
          <button
            onClick={() => setActiveTab("history")}
            className={`pb-3 px-3 border-b-2 flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === "history"
                ? "border-rose-500 text-rose-400 font-bold"
                : "border-transparent text-zinc-400 hover:text-white"
            }`}
          >
            <TrendingUp className="w-4 h-4" />
            রেফারেল হিস্টোরি ({referrals.length})
          </button>
          <button
            onClick={() => setActiveTab("all")}
            className={`pb-3 px-3 border-b-2 flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === "all"
                ? "border-rose-500 text-rose-400 font-bold"
                : "border-transparent text-zinc-400 hover:text-white"
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            স্টোর লিডারবোর্ড ও ট্র্যাকিং
          </button>
        </div>

        {/* Modal Body Content */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-6">
          {/* TAB 1: SHARE & REFER */}
          {activeTab === "share" && (
            <div className="space-y-6">
              {!currentUser && (
                <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
                  <div>
                    <span className="font-bold text-amber-300 block">
                      গুগল একাউন্টে সাইন-ইন করে পারসোনালাইজড কোড সংরক্ষণ করুন
                    </span>
                    <span className="text-zinc-300">
                      ডিভাইস পরিবর্তন করলেও আপনার রিওয়ার্ড ব্যালেন্স এবং রেফারেল পয়েন্ট আজীবন সুরক্ষিত থাকবে।
                    </span>
                  </div>
                  <button
                    onClick={() => loginWithGoogle()}
                    className="px-4 py-2 bg-gradient-to-r from-rose-600 to-amber-500 text-white rounded-xl font-bold whitespace-nowrap hover:brightness-110 transition cursor-pointer"
                  >
                    Google দিয়ে সাইন-ইন
                  </button>
                </div>
              )}

              {/* Referral Code Display Card */}
              <div className="bg-[#121520] rounded-3xl p-6 border border-white/[0.08] shadow-xl text-center">
                <span className="text-xs font-bold uppercase tracking-widest text-zinc-400 block mb-2.5">
                  আপনার ইউনিক রেফারেল কোড
                </span>
                <div className="inline-flex items-center gap-3 bg-[#090B11] px-6 py-3 rounded-2xl border-2 border-dashed border-rose-500/60 shadow-inner">
                  <span className="text-2xl sm:text-3xl font-mono font-extrabold text-white tracking-wider">
                    {currentCode}
                  </span>
                  <button
                    onClick={handleCopyCode}
                    className="p-2 rounded-xl bg-rose-500/15 text-rose-300 hover:bg-rose-500/25 border border-rose-500/30 transition-colors flex items-center gap-1 text-xs font-bold cursor-pointer"
                    title="Copy Referral Code"
                  >
                    {copiedCode ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                    <span>{copiedCode ? "কপি হয়েছে!" : "কপি"}</span>
                  </button>
                </div>

                {/* Direct Link Box */}
                <div className="mt-5 max-w-lg mx-auto">
                  <span className="text-xs text-zinc-400 block mb-1.5 font-medium">
                    অথবা সরাসরি রেফারেল লিংক শেয়ার করুন:
                  </span>
                  <div className="flex items-center bg-[#090B11] border border-white/10 rounded-xl p-1.5">
                    <input
                      type="text"
                      readOnly
                      value={referralLink}
                      className="flex-1 bg-transparent px-3 text-xs text-zinc-300 outline-none truncate font-mono"
                    />
                    <button
                      onClick={handleCopyLink}
                      className="px-4 py-1.5 rounded-lg bg-white text-zinc-950 text-xs font-bold hover:bg-zinc-200 transition-colors flex items-center gap-1.5 cursor-pointer"
                    >
                      {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedLink ? "লিংক কপিড!" : "কপি লিংক"}</span>
                    </button>
                  </div>
                </div>

                {/* Social Share Buttons */}
                <div className="mt-6 flex flex-wrap items-center justify-center gap-2 sm:gap-3">
                  <a
                    href={`https://wa.me/?text=${shareText}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#25D366] text-white text-xs font-bold hover:opacity-95 shadow-sm transition"
                  >
                    <span>WhatsApp-এ শেয়ার</span>
                  </a>

                  <a
                    href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(referralLink)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1877F2] text-white text-xs font-bold hover:opacity-95 shadow-sm transition"
                  >
                    <span>Facebook-এ শেয়ার</span>
                  </a>

                  <a
                    href={`mailto:?subject=${encodeURIComponent("স্বপ্ন কুঠির থেকে ১৫% ছাড় উপভোগ করুন!")}&body=${shareText}`}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/[0.08] border border-white/10 text-zinc-200 text-xs font-bold hover:bg-white/[0.14] shadow-sm transition"
                  >
                    <span>Email পাঠান</span>
                  </a>
                </div>
              </div>

              {/* 3 Step Visual Explainer */}
              <div>
                <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-400" /> কীভাবে রেফারেল প্রোগ্রাম কাজ করে?
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="p-5 rounded-2xl bg-[#121520] border border-white/[0.08] space-y-2">
                    <div className="w-8 h-8 rounded-xl bg-rose-500/15 text-rose-400 border border-rose-500/30 font-bold flex items-center justify-center text-sm">
                      ১
                    </div>
                    <h4 className="font-bold text-sm text-white">কোড শেয়ার করুন</h4>
                    <p className="text-xs text-zinc-400 leading-relaxed">
                      আপনার বন্ধু বা পরিবারের সাথে মেসেজ, ফেসবুক বা হোয়াটসঅ্যাপে কোড শেয়ার করুন।
                    </p>
                  </div>

                  <div className="p-5 rounded-2xl bg-[#121520] border border-white/[0.08] space-y-2">
                    <div className="w-8 h-8 rounded-xl bg-amber-500/15 text-amber-300 border border-amber-500/30 font-bold flex items-center justify-center text-sm">
                      ২
                    </div>
                    <h4 className="font-bold text-sm text-white">বন্ধু পাবে ১৫% ছাড়</h4>
                    <p className="text-xs text-zinc-400 leading-relaxed">
                      চেকআউটে আপনার কোড ব্যবহার করলেই তিনি পাবেন অর্ডারের উপর ১৫% ইনস্ট্যান্ট ডিসকাউন্ট।
                    </p>
                  </div>

                  <div className="p-5 rounded-2xl bg-[#121520] border border-white/[0.08] space-y-2">
                    <div className="w-8 h-8 rounded-xl bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-bold flex items-center justify-center text-sm">
                      ৩
                    </div>
                    <h4 className="font-bold text-sm text-white">আপনি পাবেন ৳২৫০</h4>
                    <p className="text-xs text-zinc-400 leading-relaxed">
                      অর্ডারটি সম্পূর্ণ হওয়ার সাথে সাথে আপনার একাউন্টে ৳২৫০ ক্যাশ রিওয়ার্ড যুক্ত হবে।
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: REWARDS WALLET & VOUCHERS */}
          {activeTab === "wallet" && (
            <div className="space-y-6">
              {/* Balance Card */}
              <div className="bg-gradient-to-br from-[#161925] via-[#121520] to-[#1D1219] text-white rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden border border-white/10">
                <div className="absolute top-0 right-0 w-64 h-64 bg-rose-600/15 rounded-full blur-3xl pointer-events-none" />

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-widest text-zinc-400">
                      আপনার বর্তমান রিওয়ার্ড ব্যালেন্স
                    </span>
                    <div className="text-4xl sm:text-5xl font-serif font-extrabold text-amber-400 mt-1 font-mono tabular-nums">
                      ৳{referralProfile?.availableBalance || 0}
                    </div>
                    <p className="text-xs text-zinc-300 mt-2 max-w-md leading-relaxed">
                      এই ব্যালেন্স পরবর্তী যে কোনো অর্ডারের চেকআউটে সরাসরি ব্যবহার করতে পারেন অথবা ভাউচারে রূপান্তর করতে পারেন।
                    </p>
                  </div>

                  <div className="bg-white/[0.05] backdrop-blur-md rounded-2xl p-4 border border-white/10 space-y-2 text-xs">
                    <div className="flex justify-between gap-6">
                      <span className="text-zinc-400">সর্বমোট অর্জিত:</span>
                      <strong className="text-white font-mono tabular-nums">৳{referralProfile?.totalRewardsEarned || 0}</strong>
                    </div>
                    <div className="flex justify-between gap-6">
                      <span className="text-zinc-400">ব্যবহৃত/রিডিমড:</span>
                      <strong className="text-white font-mono tabular-nums">৳{referralProfile?.redeemedBalance || 0}</strong>
                    </div>
                    <div className="flex justify-between gap-6">
                      <span className="text-zinc-400">মোট রেফারেল:</span>
                      <strong className="text-amber-400 font-mono tabular-nums">
                        {referralProfile?.totalReferredCount || 0} জন
                      </strong>
                    </div>
                  </div>
                </div>
              </div>

              {/* Instant Voucher Redemption Cards */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <Tag className="w-4 h-4 text-rose-400" /> পয়েন্ট রিডিম করে শপিং ভাউচার তৈরি করুন
                  </h3>
                  <span className="text-xs text-zinc-400">অনলাইন ও আউটলেট ভ্যালিড</span>
                </div>

                {voucherSuccessMsg && (
                  <div className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
                    <Check className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                    <span className="font-semibold">{voucherSuccessMsg}</span>
                  </div>
                )}

                {voucherErrorMsg && (
                  <div className="p-4 rounded-2xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
                    <AlertCircle className="w-5 h-5 text-rose-400 flex-shrink-0" />
                    <span className="font-semibold">{voucherErrorMsg}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {[250, 500, 1000].map((amount) => {
                    const hasEnough = (referralProfile?.availableBalance || 0) >= amount;
                    return (
                      <div
                        key={amount}
                        className={`p-5 rounded-2xl border transition-all flex flex-col justify-between ${
                          hasEnough
                            ? "bg-[#121520] border-white/15 hover:border-rose-500/60 shadow-lg"
                            : "bg-[#10121A]/60 border-white/[0.06] opacity-55"
                        }`}
                      >
                        <div>
                          <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">শপিং কুপন</span>
                          <div className="text-2xl font-bold text-white mt-1 font-mono tabular-nums">৳{amount}</div>
                          <p className="text-xs text-zinc-400 mt-1">
                            {amount} রিওয়ার্ড পয়েন্ট দিয়ে ভাউচার জেনারেট করুন
                          </p>
                        </div>

                        <button
                          disabled={!hasEnough || redeemLoading}
                          onClick={() => handleRedeem(amount)}
                          className={`mt-4 py-2.5 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                            hasEnough
                              ? "bg-gradient-to-r from-rose-600 to-amber-500 text-white hover:brightness-110 cursor-pointer shadow-md"
                              : "bg-white/[0.06] text-zinc-500 cursor-not-allowed"
                          }`}
                        >
                          <span>{hasEnough ? "ভাউচার রিডিম করুন" : "পর্যাপ্ত পয়েন্ট নেই"}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Redeemed Vouchers History */}
              <div className="space-y-3 pt-4 border-t border-white/[0.08]">
                <h4 className="text-sm font-bold text-white">আপনার রিডিম করা ভাউচার তালিকা</h4>
                {redemptions.length === 0 ? (
                  <p className="text-xs text-zinc-500 py-3">এখনো কোনো ভাউচার রিডিম করা হয়নি।</p>
                ) : (
                  <div className="space-y-2">
                    {redemptions.map((rd) => (
                      <div
                        key={rd.id}
                        className="p-3.5 rounded-xl bg-[#121520] border border-white/[0.08] flex items-center justify-between text-xs"
                      >
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-lg bg-rose-500/15 border border-rose-500/30 text-rose-400 flex items-center justify-center font-bold">
                            ৳
                          </div>
                          <div>
                            <span className="font-mono font-bold text-white text-sm">
                              {rd.couponCode || `অর্ডারে ব্যবহৃত (${rd.orderId})`}
                            </span>
                            <span className="block text-zinc-400 text-[10px]">
                              তারিখ: {rd.date} · স্ট্যাটাস: {rd.status}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <span className="font-bold text-rose-400 font-mono tabular-nums">-৳{rd.amount}</span>
                          {rd.couponCode && (
                            <button
                              onClick={() => {
                                navigator.clipboard.writeText(rd.couponCode!);
                                setCopiedVoucher(rd.couponCode!);
                                setTimeout(() => setCopiedVoucher(null), 2000);
                              }}
                              className="px-2.5 py-1 bg-white/[0.06] border border-white/10 rounded-lg text-zinc-200 hover:bg-white/[0.12] font-medium text-[11px] flex items-center gap-1 cursor-pointer"
                            >
                              {copiedVoucher === rd.couponCode ? (
                                <Check className="w-3 h-3 text-emerald-400" />
                              ) : (
                                <Copy className="w-3 h-3" />
                              )}
                              <span>{copiedVoucher === rd.couponCode ? "কপি হয়েছে" : "কপি"}</span>
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: REFERRAL HISTORY */}
          {activeTab === "history" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-white">আপনার রেফারেল তালিকা</h3>
                  <p className="text-xs text-zinc-400">
                    আপনার কোড ব্যবহার করে যারা অর্ডার করেছেন তাদের তালিকা ও স্ট্যাটাস
                  </p>
                </div>
                <span className="px-3 py-1 rounded-full bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs font-bold tabular-nums">
                  {referrals.length} টি রেফারেল
                </span>
              </div>

              {referrals.length === 0 ? (
                <div className="py-12 text-center rounded-2xl bg-[#121520] border border-dashed border-white/15">
                  <Users className="w-10 h-10 text-zinc-500 mx-auto mb-2" />
                  <p className="text-sm font-semibold text-white">এখনো কোনো রেফারেল রেকর্ড হয়নি</p>
                  <p className="text-xs text-zinc-400 max-w-xs mx-auto mt-1 leading-relaxed">
                    আপনার রেফারেল কোড <strong className="font-mono text-amber-300">{currentCode}</strong> বন্ধুদের শেয়ার করুন এবং প্রথম অর্ডারে ৳২৫০ জিতুন!
                  </p>
                  <button
                    onClick={() => setActiveTab("share")}
                    className="mt-4 px-4 py-2 bg-gradient-to-r from-rose-600 to-amber-500 text-white rounded-xl text-xs font-bold hover:brightness-110 transition cursor-pointer"
                  >
                    কোড শেয়ার করুন
                  </button>
                </div>
              ) : (
                <div className="overflow-x-auto border border-white/10 rounded-2xl bg-[#121520]">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#090B11] text-zinc-300 font-semibold border-b border-white/10">
                      <tr>
                        <th className="p-3">তারিখ</th>
                        <th className="p-3">গ্রাহকের নাম</th>
                        <th className="p-3">অর্ডার আইডি</th>
                        <th className="p-3">অর্ডার মূল্য</th>
                        <th className="p-3">বন্ধু পেল ছাড়</th>
                        <th className="p-3 text-right">আপনার রিওয়ার্ড</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.06] text-zinc-200">
                      {referrals.map((r) => (
                        <tr key={r.id} className="hover:bg-white/[0.03]">
                          <td className="p-3 text-zinc-400">{r.date}</td>
                          <td className="p-3 font-semibold text-white">{r.referredUserName}</td>
                          <td className="p-3 font-mono text-zinc-400">{r.orderId}</td>
                          <td className="p-3 font-medium tabular-nums">৳{r.orderTotal}</td>
                          <td className="p-3 text-rose-400 font-medium tabular-nums">
                            15% (৳{r.discountApplied})
                          </td>
                          <td className="p-3 text-right">
                            <span className="inline-flex items-center gap-1 font-bold text-emerald-300 bg-emerald-500/15 px-2 py-0.5 rounded-md border border-emerald-500/30 tabular-nums">
                              +৳{r.rewardEarned}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: STORE LEADERBOARD & RECENT REDEMPTIONS */}
          {activeTab === "all" && (
            <div className="space-y-6">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Award className="w-5 h-5 text-amber-400" /> স্বপ্ন কুঠির টপ রেফারার লিডারবোর্ড
                </h3>
                <p className="text-xs text-zinc-400">আমাদের সবচেয়ে বিশ্বস্ত গ্রাহক ও অ্যাম্বাসেডরদের তালিকা</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {allReferralProfiles
                  .slice()
                  .sort((a, b) => b.totalRewardsEarned - a.totalRewardsEarned)
                  .slice(0, 6)
                  .map((p, idx) => (
                    <div
                      key={p.id || idx}
                      className="p-4 rounded-2xl bg-[#121520] border border-white/[0.08] flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-9 h-9 rounded-xl font-bold flex items-center justify-center text-sm ${
                            idx === 0
                              ? "bg-amber-400 text-zinc-950 shadow-sm"
                              : idx === 1
                              ? "bg-zinc-300 text-zinc-900"
                              : idx === 2
                              ? "bg-amber-600 text-white"
                              : "bg-white/10 text-zinc-300"
                          }`}
                        >
                          #{idx + 1}
                        </div>
                        <div>
                          <h4 className="font-bold text-xs sm:text-sm text-white">{p.userName}</h4>
                          <span className="font-mono text-[10px] text-zinc-400">{p.referralCode}</span>
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="text-sm font-extrabold text-amber-300 font-mono tabular-nums">
                          ৳{p.totalRewardsEarned}
                        </div>
                        <div className="text-[10px] text-zinc-400 tabular-nums">
                          {p.totalReferredCount} জন বন্ধুকে রেফার
                        </div>
                      </div>
                    </div>
                  ))}
              </div>

              <div className="pt-4 border-t border-white/[0.08]">
                <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-3">
                  সাম্প্রতিক সফল রেফারেল লেনদেন (লাইভ ফায়ারস্টোর ফিড)
                </h4>
                <div className="space-y-2">
                  {allReferrals.slice(0, 5).map((rf) => (
                    <div
                      key={rf.id}
                      className="p-3.5 rounded-xl bg-[#121520] border border-white/[0.08] flex items-center justify-between text-xs"
                    >
                      <div>
                        <span className="font-semibold text-white">{rf.referrerName}</span>
                        <span className="text-zinc-400"> রেফার করেছেন </span>
                        <strong className="text-zinc-200">{rf.referredUserName}</strong>-কে
                        <span className="text-[10px] text-zinc-500 block mt-0.5">
                          {rf.date} · অর্ডার: {rf.orderId}
                        </span>
                      </div>
                      <span className="font-bold text-emerald-300 bg-emerald-500/15 px-2.5 py-1 rounded-lg border border-emerald-500/30 tabular-nums">
                        +৳{rf.rewardEarned} রিওয়ার্ড
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 sm:p-5 border-t border-white/[0.08] bg-[#090B11] flex items-center justify-between text-xs text-zinc-400">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>১০০% নিরাপদ ও স্বচ্ছ ফায়ারস্টোর ক্লাউড ট্র্যাকিং</span>
          </div>
          <button
            onClick={() => setIsReferralModalOpen(false)}
            className="px-5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold transition cursor-pointer"
          >
            বন্ধ করুন
          </button>
        </div>
      </div>
    </div>
  );
}
