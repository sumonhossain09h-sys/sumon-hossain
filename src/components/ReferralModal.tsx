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
  ExternalLink,
  ShieldCheck,
  TrendingUp,
  Award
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
    `স্বপ্ন কুঠির (Swapnokutir - Red Bati International)-এর প্রিমিয়াম পোশাকে আমার রেফারেল কোড "${currentCode}" ব্যবহার করে পান ১৫% বিশেষ ছাড়! এখনই অর্ডার করুন: ${referralLink}`
  );

  const handleRedeem = async (amount: number) => {
    setRedeemLoading(true);
    setVoucherSuccessMsg(null);
    try {
      const result = await redeemRewardVoucher(amount);
      if (result.success && result.couponCode) {
        setVoucherSuccessMsg(result.message);
      } else {
        alert(result.message);
      }
    } catch (e: any) {
      alert("রিওয়ার্ড রিডিম করার সময় সমস্যা হয়েছে: " + e.message);
    } finally {
      setRedeemLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-fadeIn">
      <div 
        className="bg-white w-full max-w-3xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh] border border-neutral-100 animate-scaleUp"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-red-600 via-rose-600 to-amber-600 p-6 sm:p-8 text-white relative">
          <button 
            onClick={() => setIsReferralModalOpen(false)}
            className="absolute top-5 right-5 w-9 h-9 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center transition-colors backdrop-blur-sm"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-amber-300">
              <Gift className="w-6 h-6" />
            </div>
            <span className="text-xs font-bold uppercase tracking-widest px-3 py-1 bg-white/20 rounded-full backdrop-blur-sm">
              Customer Referral & Rewards Program
            </span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-serif font-bold tracking-tight">
            বন্ধুকে রেফার করুন ও জিতে নিন <span className="text-amber-300">৳২৫০ ক্যাশ রিওয়ার্ড!</span>
          </h2>
          <p className="text-xs sm:text-sm text-white/90 mt-1 max-w-xl">
            আপনার বন্ধু পাবে তার প্রথম কেনাকাটায় <span className="font-bold underline decoration-amber-300">১৫% ইনস্ট্যান্ট ছাড়</span>, এবং অর্ডার সম্পূর্ণ হতেই আপনার ওয়ালেটে জমা হবে <span className="font-bold underline decoration-amber-300">৳২৫০ রিওয়ার্ড ব্যালেন্স</span>।
          </p>

          {/* Quick Balance Ticker */}
          <div className="mt-4 flex flex-wrap gap-3 pt-3 border-t border-white/20 text-xs sm:text-sm">
            <div className="flex items-center gap-1.5 bg-white/15 px-3.5 py-1.5 rounded-full backdrop-blur-sm">
              <Coins className="w-4 h-4 text-amber-300" />
              <span>উপলব্ধ রিওয়ার্ড ব্যালেন্স:</span>
              <strong className="text-amber-300 text-sm sm:text-base font-bold">
                ৳{referralProfile?.availableBalance || 0}
              </strong>
            </div>

            <div className="flex items-center gap-1.5 bg-white/15 px-3.5 py-1.5 rounded-full backdrop-blur-sm">
              <Users className="w-4 h-4 text-white" />
              <span>মোট সফল রেফারেল:</span>
              <strong className="text-white font-bold">{referralProfile?.totalReferredCount || 0} জন</strong>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-neutral-200 bg-neutral-50 px-6 pt-3 gap-2 overflow-x-auto text-xs sm:text-sm font-semibold">
          <button
            onClick={() => setActiveTab("share")}
            className={`pb-3 px-3.5 border-b-2 flex items-center gap-2 whitespace-nowrap transition-colors ${
              activeTab === "share"
                ? "border-red-600 text-red-600 font-bold"
                : "border-transparent text-neutral-500 hover:text-neutral-900"
            }`}
          >
            <Share2 className="w-4 h-4" />
            শেয়ার ও রেফার করুন
          </button>
          <button
            onClick={() => setActiveTab("wallet")}
            className={`pb-3 px-3.5 border-b-2 flex items-center gap-2 whitespace-nowrap transition-colors ${
              activeTab === "wallet"
                ? "border-red-600 text-red-600 font-bold"
                : "border-transparent text-neutral-500 hover:text-neutral-900"
            }`}
          >
            <Coins className="w-4 h-4" />
            রিওয়ার্ড ওয়ালেট ও ভাউচার
          </button>
          <button
            onClick={() => setActiveTab("history")}
            className={`pb-3 px-3.5 border-b-2 flex items-center gap-2 whitespace-nowrap transition-colors ${
              activeTab === "history"
                ? "border-red-600 text-red-600 font-bold"
                : "border-transparent text-neutral-500 hover:text-neutral-900"
            }`}
          >
            <TrendingUp className="w-4 h-4" />
            রেফারেল হিস্টোরি ({referrals.length})
          </button>
          <button
            onClick={() => setActiveTab("all")}
            className={`pb-3 px-3.5 border-b-2 flex items-center gap-2 whitespace-nowrap transition-colors ${
              activeTab === "all"
                ? "border-red-600 text-red-600 font-bold"
                : "border-transparent text-neutral-500 hover:text-neutral-900"
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            স্টোর লিডারবোর্ড ও ট্র্যাকিং
          </button>
        </div>

        {/* Modal Body Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">

          {/* TAB 1: SHARE & REFER */}
          {activeTab === "share" && (
            <div className="space-y-6">
              {/* Profile Bar / Sign-in encouragement */}
              {!currentUser && (
                <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
                  <div>
                    <span className="font-bold text-amber-900 block">গুগল একাউন্টে সাইন-ইন করে পারসোনালাইজড কোড সংরক্ষণ করুন</span>
                    <span className="text-amber-700">ডিভাইস পরিবর্তন করলেও আপনার রিওয়ার্ড ব্যালেন্স এবং রেফারেল পয়েন্ট আজীবন সুরক্ষিত থাকবে।</span>
                  </div>
                  <button
                    onClick={() => loginWithGoogle()}
                    className="px-4 py-2 bg-neutral-900 text-white rounded-xl font-bold whitespace-nowrap hover:bg-neutral-800 transition"
                  >
                    Google দিয়ে সাইন-ইন
                  </button>
                </div>
              )}

              {/* Referral Code Display Card */}
              <div className="bg-gradient-to-br from-neutral-50 to-neutral-100 rounded-3xl p-6 border border-neutral-200 shadow-sm text-center">
                <span className="text-xs font-bold uppercase tracking-widest text-neutral-500 block mb-2">
                  আপনার ইউনিক রেফারেল কোড
                </span>
                <div className="inline-flex items-center gap-3 bg-white px-6 py-3 rounded-2xl border-2 border-dashed border-red-500 shadow-sm">
                  <span className="text-2xl sm:text-3xl font-mono font-extrabold text-neutral-900 tracking-wider">
                    {currentCode}
                  </span>
                  <button
                    onClick={handleCopyCode}
                    className="p-2 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 transition-colors flex items-center gap-1 text-xs font-bold"
                    title="Copy Referral Code"
                  >
                    {copiedCode ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                    <span>{copiedCode ? "কপি হয়েছে!" : "কপি"}</span>
                  </button>
                </div>

                {/* Direct Link Box */}
                <div className="mt-5 max-w-lg mx-auto">
                  <span className="text-xs text-neutral-500 block mb-1 font-medium">অথবা সরাসরি রেফারেল লিংক শেয়ার করুন:</span>
                  <div className="flex items-center bg-white border border-neutral-300 rounded-xl p-1.5">
                    <input 
                      type="text" 
                      readOnly 
                      value={referralLink} 
                      className="flex-1 bg-transparent px-3 text-xs text-neutral-600 outline-none truncate font-mono"
                    />
                    <button
                      onClick={handleCopyLink}
                      className="px-4 py-1.5 rounded-lg bg-neutral-900 text-white text-xs font-bold hover:bg-neutral-800 transition-colors flex items-center gap-1.5"
                    >
                      {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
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
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-neutral-700 text-white text-xs font-bold hover:bg-neutral-800 shadow-sm transition"
                  >
                    <span>Email পাঠান</span>
                  </a>
                </div>
              </div>

              {/* 3 Step Visual Explainer */}
              <div>
                <h3 className="text-base font-bold text-neutral-900 mb-4 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-500" /> কীভাবে রেফারেল প্রোগ্রাম কাজ করে?
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="p-5 rounded-2xl bg-neutral-50 border border-neutral-200/80 space-y-2">
                    <div className="w-8 h-8 rounded-xl bg-red-100 text-red-600 font-bold flex items-center justify-center text-sm">
                      ১
                    </div>
                    <h4 className="font-bold text-sm text-neutral-900">কোড শেয়ার করুন</h4>
                    <p className="text-xs text-neutral-500 leading-relaxed">
                      আপনার বন্ধু বা পরিবারের সাথে মেসেজ, ফেসবুক বা হোয়াটসঅ্যাপে কোড শেয়ার করুন।
                    </p>
                  </div>

                  <div className="p-5 rounded-2xl bg-neutral-50 border border-neutral-200/80 space-y-2">
                    <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 font-bold flex items-center justify-center text-sm">
                      ২
                    </div>
                    <h4 className="font-bold text-sm text-neutral-900">বন্ধু পাবে ১৫% ছাড়</h4>
                    <p className="text-xs text-neutral-500 leading-relaxed">
                      চেকআউটে আপনার কোড ব্যবহার করলেই তিনি পাবেন অর্ডারের উপর ১৫% ইনস্ট্যান্ট ডিসকাউন্ট।
                    </p>
                  </div>

                  <div className="p-5 rounded-2xl bg-neutral-50 border border-neutral-200/80 space-y-2">
                    <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 font-bold flex items-center justify-center text-sm">
                      ৩
                    </div>
                    <h4 className="font-bold text-sm text-neutral-900">আপনি পাবেন ৳২৫০</h4>
                    <p className="text-xs text-neutral-500 leading-relaxed">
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
              <div className="bg-gradient-to-br from-neutral-900 via-neutral-800 to-neutral-950 text-white rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-red-600/10 rounded-full blur-3xl pointer-events-none"></div>
                
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-widest text-neutral-400">
                      আপনার বর্তমান রিওয়ার্ড ব্যালেন্স
                    </span>
                    <div className="text-4xl sm:text-5xl font-serif font-extrabold text-amber-400 mt-1">
                      ৳{referralProfile?.availableBalance || 0}
                    </div>
                    <p className="text-xs text-neutral-300 mt-2">
                      এই ব্যালেন্স পরবর্তী যে কোনো অর্ডারের চেকআউটে সরাসরি ব্যবহার করতে পারেন অথবা ভাউচারে রূপান্তর করতে পারেন।
                    </p>
                  </div>

                  <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10 space-y-2 text-xs">
                    <div className="flex justify-between gap-6">
                      <span className="text-neutral-400">সর্বমোট অর্জিত:</span>
                      <strong className="text-white">৳{referralProfile?.totalRewardsEarned || 0}</strong>
                    </div>
                    <div className="flex justify-between gap-6">
                      <span className="text-neutral-400">ব্যবহৃত/রিডিমড:</span>
                      <strong className="text-white">৳{referralProfile?.redeemedBalance || 0}</strong>
                    </div>
                    <div className="flex justify-between gap-6">
                      <span className="text-neutral-400">মোট রেফারেল:</span>
                      <strong className="text-amber-400">{referralProfile?.totalReferredCount || 0} জন</strong>
                    </div>
                  </div>
                </div>
              </div>

              {/* Instant Voucher Redemption Cards */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-neutral-900 flex items-center gap-2">
                    <Tag className="w-4 h-4 text-red-600" /> পয়েন্ট রিডিম করে শপিং ভাউচার তৈরি করুন
                  </h3>
                  <span className="text-xs text-neutral-500">অনলাইন ও আউটলেট ভ্যালিড</span>
                </div>

                {voucherSuccessMsg && (
                  <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
                    <Check className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                    <span className="font-semibold">{voucherSuccessMsg}</span>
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
                            ? "bg-white border-neutral-200 hover:border-red-500 shadow-sm" 
                            : "bg-neutral-50 border-neutral-200/60 opacity-60"
                        }`}
                      >
                        <div>
                          <span className="text-xs font-bold text-neutral-500 uppercase tracking-wider">শপিং কুপন</span>
                          <div className="text-2xl font-bold text-neutral-900 mt-1">৳{amount}</div>
                          <p className="text-xs text-neutral-500 mt-1">
                            {amount} রিওয়ার্ড পয়েন্ট দিয়ে ভাউচার জেনারেট করুন
                          </p>
                        </div>

                        <button
                          disabled={!hasEnough || redeemLoading}
                          onClick={() => handleRedeem(amount)}
                          className={`mt-4 py-2 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                            hasEnough
                              ? "bg-neutral-900 text-white hover:bg-red-600"
                              : "bg-neutral-200 text-neutral-400 cursor-not-allowed"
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
              <div className="space-y-3 pt-4 border-t border-neutral-200">
                <h4 className="text-sm font-bold text-neutral-900">আপনার রিডিম করা ভাউচার তালিকা</h4>
                {redemptions.length === 0 ? (
                  <p className="text-xs text-neutral-400 py-3">এখনো কোনো ভাউচার রিডিম করা হয়নি।</p>
                ) : (
                  <div className="space-y-2">
                    {redemptions.map((rd) => (
                      <div key={rd.id} className="p-3.5 rounded-xl bg-neutral-50 border border-neutral-200 flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-lg bg-red-100 text-red-600 flex items-center justify-center font-bold">
                            ৳
                          </div>
                          <div>
                            <span className="font-mono font-bold text-neutral-900 text-sm">{rd.couponCode || `অর্ডারে ব্যবহৃত (${rd.orderId})`}</span>
                            <span className="block text-neutral-400 text-[10px]">তারিখ: {rd.date} • স্ট্যাটাস: {rd.status}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <span className="font-bold text-red-600">-৳{rd.amount}</span>
                          {rd.couponCode && (
                            <button
                              onClick={() => {
                                navigator.clipboard.writeText(rd.couponCode!);
                                setCopiedVoucher(rd.couponCode!);
                                setTimeout(() => setCopiedVoucher(null), 2000);
                              }}
                              className="px-2.5 py-1 bg-white border border-neutral-200 rounded-lg text-neutral-700 hover:bg-neutral-100 font-medium text-[11px] flex items-center gap-1"
                            >
                              {copiedVoucher === rd.couponCode ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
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
                  <h3 className="text-base font-bold text-neutral-900">আপনার রেফারেল তালিকা</h3>
                  <p className="text-xs text-neutral-500">আপনার কোড ব্যবহার করে যারা অর্ডার করেছেন তাদের তালিকা ও স্ট্যাটাস</p>
                </div>
                <span className="px-3 py-1 rounded-full bg-red-50 text-red-700 text-xs font-bold">
                  {referrals.length} টি রেফারেল
                </span>
              </div>

              {referrals.length === 0 ? (
                <div className="py-12 text-center rounded-2xl bg-neutral-50 border border-dashed border-neutral-200">
                  <Users className="w-10 h-10 text-neutral-300 mx-auto mb-2" />
                  <p className="text-sm font-semibold text-neutral-700">এখনো কোনো রেফারেল রেকর্ড হয়নি</p>
                  <p className="text-xs text-neutral-500 max-w-xs mx-auto mt-1">
                    আপনার রেফারেল কোড <strong className="font-mono">{currentCode}</strong> বন্ধুদের শেয়ার করুন এবং প্রথম অর্ডারে ৳২৫০ জিতুন!
                  </p>
                  <button
                    onClick={() => setActiveTab("share")}
                    className="mt-4 px-4 py-2 bg-red-600 text-white rounded-xl text-xs font-bold hover:bg-red-700 transition"
                  >
                    কোড শেয়ার করুন
                  </button>
                </div>
              ) : (
                <div className="overflow-x-auto border border-neutral-200 rounded-2xl">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-neutral-100 text-neutral-600 font-semibold border-b border-neutral-200">
                      <tr>
                        <th className="p-3">তারিখ</th>
                        <th className="p-3">গ্রাহকের নাম</th>
                        <th className="p-3">অর্ডার আইডি</th>
                        <th className="p-3">অর্ডার মূল্য</th>
                        <th className="p-3">বন্ধু পেল ছাড়</th>
                        <th className="p-3 text-right">আপনার রিওয়ার্ড</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100 text-neutral-800">
                      {referrals.map((r) => (
                        <tr key={r.id} className="hover:bg-neutral-50/80">
                          <td className="p-3 text-neutral-500">{r.date}</td>
                          <td className="p-3 font-semibold">{r.referredUserName}</td>
                          <td className="p-3 font-mono text-neutral-500">{r.orderId}</td>
                          <td className="p-3 font-medium">৳{r.orderTotal}</td>
                          <td className="p-3 text-red-600 font-medium">15% (৳{r.discountApplied})</td>
                          <td className="p-3 text-right">
                            <span className="inline-flex items-center gap-1 font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100">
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
                <h3 className="text-base font-bold text-neutral-900 flex items-center gap-2">
                  <Award className="w-5 h-5 text-amber-500" /> স্বপ্ন কুঠির টপ রেফারার লিডারবোর্ড
                </h3>
                <p className="text-xs text-neutral-500">আমাদের সবচেয়ে বিশ্বস্ত গ্রাহক ও অ্যাম্বাসেডরদের তালিকা</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {allReferralProfiles
                  .slice()
                  .sort((a, b) => b.totalRewardsEarned - a.totalRewardsEarned)
                  .slice(0, 6)
                  .map((p, idx) => (
                    <div key={p.id || idx} className="p-4 rounded-2xl bg-neutral-50 border border-neutral-200 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 rounded-xl font-bold flex items-center justify-center text-sm ${
                          idx === 0 
                            ? "bg-amber-400 text-neutral-900 shadow-sm" 
                            : idx === 1 
                            ? "bg-neutral-300 text-neutral-800" 
                            : idx === 2 
                            ? "bg-amber-600 text-white" 
                            : "bg-neutral-200 text-neutral-600"
                        }`}>
                          #{idx + 1}
                        </div>
                        <div>
                          <h4 className="font-bold text-xs sm:text-sm text-neutral-900">{p.userName}</h4>
                          <span className="font-mono text-[10px] text-neutral-400">{p.referralCode}</span>
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="text-sm font-extrabold text-neutral-900">৳{p.totalRewardsEarned}</div>
                        <div className="text-[10px] text-neutral-500">{p.totalReferredCount} জন বন্ধুকে রেফার</div>
                      </div>
                    </div>
                  ))}
              </div>

              <div className="pt-4 border-t border-neutral-200">
                <h4 className="text-xs font-bold text-neutral-500 uppercase tracking-wider mb-3">
                  সাম্প্রতিক সফল রেফারেল লেনদেন (লাইভ ফায়ারস্টোর ফিড)
                </h4>
                <div className="space-y-2">
                  {allReferrals.slice(0, 5).map(rf => (
                    <div key={rf.id} className="p-3 rounded-xl bg-white border border-neutral-200 flex items-center justify-between text-xs">
                      <div>
                        <span className="font-semibold text-neutral-900">{rf.referrerName}</span> 
                        <span className="text-neutral-500"> রেফার করেছেন </span>
                        <strong className="text-neutral-800">{rf.referredUserName}</strong>-কে
                        <span className="text-[10px] text-neutral-400 block">{rf.date} • অর্ডার: {rf.orderId}</span>
                      </div>
                      <span className="font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg border border-emerald-100">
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
        <div className="p-4 sm:p-5 border-t border-neutral-200 bg-neutral-50 flex items-center justify-between text-xs text-neutral-500">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>১০০% নিরাপদ ও স্বচ্ছ ফায়ারস্টোর ক্লাউড ট্র্যাকিং</span>
          </div>
          <button
            onClick={() => setIsReferralModalOpen(false)}
            className="px-5 py-2 rounded-xl bg-neutral-900 text-white font-bold hover:bg-neutral-800 transition"
          >
            বন্ধ করুন
          </button>
        </div>
      </div>
    </div>
  );
}
