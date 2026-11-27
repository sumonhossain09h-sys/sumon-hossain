import React, { useState } from "react";
import {
  X,
  ShoppingBag,
  Trash2,
  ArrowRight,
  Gift,
  Check,
  Tag,
  Coins,
  Sparkles,
  User,
  Phone,
  MapPin,
  Mail,
  AlertCircle,
  Bell
} from "lucide-react";
import { useShop, CheckoutResult } from "../context/ShopContext";
import SmartImage from "./SmartImage";
import {
  requestNotificationPermission,
  triggerNativeNotification,
  updatePushPreferences,
  DEFAULT_TOPICS,
  getOrCreateDeviceId
} from "../lib/pushNotifications";

export default function CartDrawer() {
  const {
    cart,
    removeFromCart,
    isCartOpen,
    setIsCartOpen,
    referralProfile,
    appliedReferral,
    applyReferralCode,
    removeReferralCode,
    useRewardBalance,
    setUseRewardBalance,
    completeCheckoutOrder,
    currentUser,
    setIsReferralModalOpen
  } = useShop();

  const [referralInput, setReferralInput] = useState("");
  const [referralFeedback, setReferralFeedback] = useState<{ success: boolean; message: string } | null>(null);

  const [isCheckoutStep, setIsCheckoutStep] = useState(false);
  const [customerName, setCustomerName] = useState(currentUser?.displayName || "");
  const [customerPhone, setCustomerPhone] = useState("01712-345678");
  const [customerAddress, setCustomerAddress] = useState("ধানমন্ডি, ঢাকা");
  const [customerEmail, setCustomerEmail] = useState(currentUser?.email || "");
  const [orderProcessing, setOrderProcessing] = useState(false);
  const [orderCompleteResult, setOrderCompleteResult] = useState<CheckoutResult | null>(null);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [notifGranted, setNotifGranted] = useState(
    typeof window !== "undefined" && "Notification" in window ? Notification.permission === "granted" : false
  );

  const handleEnableTrackingPush = async () => {
    const perm = await requestNotificationPermission();
    if (perm === "granted") {
      setNotifGranted(true);
      const deviceId = currentUser?.uid || getOrCreateDeviceId();
      await updatePushPreferences(deviceId, customerEmail || currentUser?.email || undefined, true, DEFAULT_TOPICS);
      triggerNativeNotification(
        "লাইভ অর্ডার ট্র্যাকিং সক্রিয় করা হয়েছে!",
        `আপনার অর্ডার #${orderCompleteResult?.orderId || "নতুন"} এর প্রতিটি শিপিং আপডেট তাৎক্ষণিক পাবেন।`
      );
    }
  };

  if (!isCartOpen) return null;

  const subtotal = cart.reduce((sum, item) => {
    const num = item.product.numericPrice || parseInt(item.product.price.replace(/[^\d]/g, "")) || 0;
    return sum + (num * item.quantity);
  }, 0);

  const deliveryFee = 60;
  const referralDiscount = appliedReferral ? Math.round(subtotal * 0.15) : 0;

  const availableRewards = referralProfile?.availableBalance || 0;
  const payableBeforeRewards = Math.max(0, subtotal - referralDiscount + deliveryFee);
  const rewardsDeduction = (useRewardBalance && availableRewards > 0)
    ? Math.min(availableRewards, payableBeforeRewards)
    : 0;

  const total = Math.max(0, payableBeforeRewards - rewardsDeduction);

  const handleApplyReferral = () => {
    if (!referralInput.trim()) {
      setReferralFeedback({ success: false, message: "অনুগ্রহ করে একটি কোড লিখুন" });
      return;
    }
    const res = applyReferralCode(referralInput, subtotal);
    setReferralFeedback({ success: res.success, message: res.message });
    if (res.success) {
      setReferralInput("");
    }
  };

  const handlePlaceOrder = async () => {
    setCheckoutError(null);
    if (!customerName.trim() || !customerPhone.trim() || !customerAddress.trim()) {
      setCheckoutError("অনুগ্রহ করে আপনার নাম, মোবাইল নম্বর এবং সম্পূর্ণ ঠিকানা পূরণ করুন।");
      return;
    }

    setOrderProcessing(true);
    try {
      const result = await completeCheckoutOrder({
        name: customerName.trim(),
        phone: customerPhone.trim(),
        address: customerAddress.trim(),
        email: customerEmail.trim() || undefined
      });
      setOrderCompleteResult(result);
      setIsCheckoutStep(false);
    } catch (err: any) {
      setCheckoutError("অর্ডার সম্পন্ন করার সময় ত্রুটি হয়েছে: " + err.message);
    } finally {
      setOrderProcessing(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={() => {
        setIsCartOpen(false);
        setIsCheckoutStep(false);
        setOrderCompleteResult(null);
      }}
    >
      <div
        className="bg-[#0D0F16] text-zinc-100 w-full max-w-md h-full shadow-2xl border-l border-white/10 flex flex-col relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 border-b border-white/10 bg-[#121520] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-rose-600 to-amber-500 text-white flex items-center justify-center">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-lg text-white">
                {orderCompleteResult ? "অর্ডার নিশ্চিতকরণ" : isCheckoutStep ? "ডেলিভারি ও চেকআউট" : "শপিং ব্যাগ"}
              </h3>
              <p className="text-xs text-zinc-400 font-mono tabular-nums">
                {orderCompleteResult ? `অর্ডার আইডি: ${orderCompleteResult.orderId}` : `${cart.length} টি আইটেম`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setIsCartOpen(false);
              setIsCheckoutStep(false);
              setOrderCompleteResult(null);
            }}
            className="w-9 h-9 rounded-full bg-white/[0.06] hover:bg-white/[0.12] text-zinc-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 1. ORDER SUCCESS SCREEN */}
        {orderCompleteResult ? (
          <div className="flex-1 overflow-y-auto p-6 space-y-5 flex flex-col items-center text-center justify-center custom-scrollbar">
            <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 flex items-center justify-center">
              <Check className="w-8 h-8" />
            </div>

            <div>
              <span className="text-xs uppercase tracking-widest text-emerald-400 font-bold">অর্ডার সফলভাবে সম্পন্ন হয়েছে!</span>
              <h3 className="text-2xl font-serif font-bold text-white mt-1">ধন্যবাদ, {orderCompleteResult.customerName}!</h3>
              <p className="text-xs text-zinc-400 mt-1">
                স্বপ্নকুঠির (Redbird International) থেকে আপনার প্রিমিয়াম এক্সপোর্ট কোয়ালিটি অর্ডারের প্রস্তুতি শুরু হয়েছে।
              </p>
            </div>

            <div className="w-full bg-[#151824] rounded-2xl p-5 border border-white/10 text-left text-xs space-y-2">
              <div className="flex justify-between pb-2 border-b border-white/10 font-mono font-bold text-white">
                <span>অর্ডার আইডি:</span>
                <span className="text-amber-400">{orderCompleteResult.orderId}</span>
              </div>
              <div className="flex justify-between text-zinc-400">
                <span>পণ্যের মোট মূল্য:</span>
                <span className="font-mono tabular-nums text-zinc-200">৳{orderCompleteResult.subtotal}</span>
              </div>
              {orderCompleteResult.discount > 0 && (
                <div className="flex justify-between text-rose-400 font-semibold">
                  <span>রেফারেল ছাড় (১৫%):</span>
                  <span className="font-mono tabular-nums">-৳{orderCompleteResult.discount}</span>
                </div>
              )}
              {orderCompleteResult.rewardsUsed > 0 && (
                <div className="flex justify-between text-amber-400 font-semibold">
                  <span>ব্যবহৃত রিওয়ার্ড পয়েন্ট:</span>
                  <span className="font-mono tabular-nums">-৳{orderCompleteResult.rewardsUsed}</span>
                </div>
              )}
              <div className="flex justify-between text-zinc-400">
                <span>ডেলিভারি চার্জ:</span>
                <span className="font-mono tabular-nums text-zinc-200">৳{orderCompleteResult.deliveryFee}</span>
              </div>
              <div className="flex justify-between font-bold text-white text-sm pt-2 border-t border-white/10">
                <span>পরিশোধযোগ্য মোট:</span>
                <span className="text-base font-mono tabular-nums text-amber-300">৳{orderCompleteResult.finalTotal}</span>
              </div>
            </div>

            <div className={`w-full p-4 rounded-2xl border text-left text-xs space-y-2.5 ${
              notifGranted
                ? "bg-emerald-950/40 border-emerald-500/30 text-emerald-200"
                : "bg-indigo-950/40 border-indigo-500/30 text-indigo-200"
            }`}>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-bold">
                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                    notifGranted ? "bg-emerald-600 text-white" : "bg-indigo-600 text-white"
                  }`}>
                    {notifGranted ? <Check className="w-4 h-4" /> : <Bell className="w-4 h-4" />}
                  </div>
                  <span>
                    {notifGranted ? "লাইভ ট্র্যাকিং পুশ সক্রিয় আছে" : "অর্ডার শিপিং পুশ অ্যালার্ট চালু করুন"}
                  </span>
                </div>

                {!notifGranted && (
                  <button
                    type="button"
                    onClick={handleEnableTrackingPush}
                    className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-[11px] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    চালু করুন
                  </button>
                )}
              </div>
              <p className="text-[11px] opacity-85 leading-relaxed">
                {notifGranted
                  ? "আপনার পার্সেল প্যাকিং সম্পন্ন হলে এবং কুরিয়ারে হস্তান্তর করা মাত্রই আপনার ফোনে নোটিফিকেশন পৌঁছে যাবে।"
                  : "ব্রাউজার পুশ চালু করুন যাতে পণ্য ডেলিভারির জন্য বের হলে সরাসরি নোটিফিকেশন পান।"}
              </p>
            </div>

            {orderCompleteResult.referrerName && (
              <div className="w-full p-4 rounded-2xl bg-amber-950/30 border border-amber-500/30 text-xs text-amber-200 text-left flex items-start gap-3">
                <Gift className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <strong className="block font-bold text-amber-300">রেফারার রিওয়ার্ড ক্রেডিট নোটিশ</strong>
                  আপনার অর্ডারের মাধ্যমে <span className="underline font-semibold">{orderCompleteResult.referrerName}</span> পেয়েছেন <strong className="text-amber-300">৳২৫০ ক্যাশ রিওয়ার্ড ব্যালেন্স</strong>!
                </div>
              </div>
            )}

            <div className="w-full p-4 rounded-2xl bg-gradient-to-r from-rose-950/50 to-amber-950/50 border border-rose-500/25 text-left text-xs space-y-2">
              <span className="font-bold text-amber-300 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-rose-400" /> আপনার নিজের রেফারেল কোড শেয়ার করুন
              </span>
              <p className="text-zinc-300">
                আপনার বন্ধুদের স্বপ্নকুঠিরের সাথে পরিচয় করিয়ে দিন। তারা পাবে ১৫% ছাড় আর আপনি প্রতি অর্ডারে পাবেন ৳২৫০!
              </p>
              <button
                type="button"
                onClick={() => {
                  setIsCartOpen(false);
                  setOrderCompleteResult(null);
                  setIsReferralModalOpen(true);
                }}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-amber-600 text-white font-semibold hover:opacity-95 transition-opacity text-center cursor-pointer"
              >
                আমার রেফারেল কোড দেখুন ও শেয়ার করুন
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setIsCartOpen(false);
                setOrderCompleteResult(null);
              }}
              className="text-xs text-zinc-400 hover:text-white font-semibold underline cursor-pointer"
            >
              শপিংয়ে ফিরে যান
            </button>
          </div>
        ) : isCheckoutStep ? (
          /* 2. CHECKOUT DETAILS FORM */
          <div className="flex-1 overflow-y-auto p-6 space-y-5 custom-scrollbar">
            <button
              type="button"
              onClick={() => setIsCheckoutStep(false)}
              className="text-xs font-semibold text-zinc-400 hover:text-white flex items-center gap-1 mb-2 cursor-pointer"
            >
              ← ব্যাগে ফিরে যান
            </button>

            <div className="space-y-1">
              <h4 className="text-base font-bold text-white">ডেলিভারির ঠিকানা ও তথ্য</h4>
              <p className="text-xs text-zinc-400">আপনার সঠিক তথ্য প্রদান করুন, যাতে পণ্যটি দ্রুত পৌঁছে যায়।</p>
            </div>

            {checkoutError && (
              <div className="p-3 rounded-xl bg-rose-950/50 border border-rose-500/40 text-xs text-rose-200 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{checkoutError}</span>
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-zinc-300 block mb-1.5">আপনার পূর্ণ নাম *</label>
                <div className="flex items-center border border-white/10 rounded-xl px-3 py-2.5 bg-[#161925] focus-within:border-amber-400">
                  <User className="w-4 h-4 text-zinc-400 mr-2 shrink-0" />
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="যেমন: আরিফুর রহমান"
                    className="w-full bg-transparent text-xs text-white placeholder:text-zinc-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-300 block mb-1.5">মোবাইল নম্বর *</label>
                <div className="flex items-center border border-white/10 rounded-xl px-3 py-2.5 bg-[#161925] focus-within:border-amber-400">
                  <Phone className="w-4 h-4 text-zinc-400 mr-2 shrink-0" />
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="01XXXXXXXXX"
                    className="w-full bg-transparent text-xs text-white placeholder:text-zinc-500 outline-none font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-300 block mb-1.5">সম্পূর্ণ ডেলিভারি ঠিকানা *</label>
                <div className="flex items-start border border-white/10 rounded-xl px-3 py-2.5 bg-[#161925] focus-within:border-amber-400">
                  <MapPin className="w-4 h-4 text-zinc-400 mr-2 mt-0.5 shrink-0" />
                  <textarea
                    rows={2}
                    required
                    value={customerAddress}
                    onChange={(e) => setCustomerAddress(e.target.value)}
                    placeholder="বাসা/হোল্ডিং, রোড, এরিয়া, জেলা"
                    className="w-full bg-transparent text-xs text-white placeholder:text-zinc-500 outline-none resize-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-300 block mb-1.5">ইমেইল (ঐচ্ছিক)</label>
                <div className="flex items-center border border-white/10 rounded-xl px-3 py-2.5 bg-[#161925] focus-within:border-amber-400">
                  <Mail className="w-4 h-4 text-zinc-400 mr-2 shrink-0" />
                  <input
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="example@mail.com"
                    className="w-full bg-transparent text-xs text-white placeholder:text-zinc-500 outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Order Summary */}
            <div className="bg-[#151824] rounded-2xl p-4 border border-white/10 text-xs space-y-2">
              <div className="font-bold text-white mb-1">অর্ডার বিল সামারি</div>
              <div className="flex justify-between text-zinc-400">
                <span>আইটেম মূল্য ({cart.length} টি):</span>
                <span className="font-mono tabular-nums text-zinc-200">৳{subtotal}</span>
              </div>
              {appliedReferral && (
                <div className="flex justify-between text-rose-400 font-semibold">
                  <span>রেফারেল ছাড় ({appliedReferral.code}):</span>
                  <span className="font-mono tabular-nums">-৳{referralDiscount}</span>
                </div>
              )}
              {rewardsDeduction > 0 && (
                <div className="flex justify-between text-amber-400 font-semibold">
                  <span>রিওয়ার্ড ব্যালেন্স ছাড়:</span>
                  <span className="font-mono tabular-nums">-৳{rewardsDeduction}</span>
                </div>
              )}
              <div className="flex justify-between text-zinc-400">
                <span>হোম ডেলিভারি চার্জ:</span>
                <span className="font-mono tabular-nums text-zinc-200">৳{deliveryFee}</span>
              </div>
              <div className="flex justify-between font-bold text-white pt-2 border-t border-white/10 text-sm">
                <span>মোট ক্যাশ অন ডেলিভারি:</span>
                <span className="font-mono tabular-nums text-amber-300">৳{total}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handlePlaceOrder}
              disabled={orderProcessing}
              className="w-full py-4 rounded-xl bg-gradient-to-r from-rose-600 via-red-600 to-amber-600 hover:opacity-95 text-white font-bold text-sm transition-opacity shadow-xl shadow-rose-950/50 flex items-center justify-center gap-2 cursor-pointer"
            >
              {orderProcessing ? (
                <span>অর্ডার প্রসেস হচ্ছে...</span>
              ) : (
                <>
                  <span>অর্ডার কনফার্ম করুন (COD)</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        ) : (
          /* 3. CART ITEMS & REFERRAL VIEW */
          <>
            <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar">
              {cart.length === 0 ? (
                <div className="py-20 text-center flex flex-col items-center justify-center">
                  <div className="w-16 h-16 bg-[#151824] border border-white/10 rounded-full flex items-center justify-center mb-4 text-zinc-400">
                    <ShoppingBag className="w-8 h-8" />
                  </div>
                  <p className="text-white font-bold mb-1">আপনার ব্যাগ খালি</p>
                  <p className="text-zinc-400 text-xs max-w-xs">আমাদের প্রিমিয়াম এক্সপোর্ট কালেকশন ঘুরে দেখুন এবং ব্যাগে যোগ করুন।</p>
                </div>
              ) : (
                cart.map(item => (
                  <div key={item.id} className="flex gap-4 p-3.5 rounded-xl bg-[#141722] border border-white/[0.08] items-center">
                    <SmartImage
                      src={item.product.image}
                      alt={item.product.title}
                      className="w-18 h-18 object-cover rounded-lg shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-sm text-white truncate">{item.product.title}</h4>
                      <p className="text-xs text-zinc-400 mt-0.5">Size: {item.size} · {item.color}</p>
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-sm font-bold font-mono tabular-nums text-amber-300">{item.product.price}</span>
                        <span className="text-xs font-medium text-zinc-300 bg-[#1B1F2E] px-2 py-0.5 rounded border border-white/10 font-mono">
                          Qty: {item.quantity}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.id)}
                      className="w-8 h-8 rounded-lg bg-white/[0.06] text-zinc-400 flex items-center justify-center hover:bg-rose-500/20 hover:text-rose-400 transition-colors cursor-pointer"
                      title="মুছে ফেলুন"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && (
              <div className="p-6 border-t border-white/10 bg-[#11141E] space-y-4">
                <div className="bg-[#161925] p-3.5 rounded-xl border border-white/10 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-zinc-200 flex items-center gap-1.5">
                      <Tag className="w-3.5 h-3.5 text-rose-400" />
                      বন্ধুর রেফারেল কোড (১৫% ছাড়)
                    </span>
                    {appliedReferral && (
                      <button
                        type="button"
                        onClick={removeReferralCode}
                        className="text-[11px] text-rose-400 hover:underline font-semibold cursor-pointer"
                      >
                        রিমুভ করুন
                      </button>
                    )}
                  </div>

                  {appliedReferral ? (
                    <div className="p-2.5 rounded-xl bg-emerald-950/50 border border-emerald-500/30 text-xs flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                        <div>
                          <span className="font-mono font-bold text-emerald-300">{appliedReferral.code}</span>
                          <span className="text-emerald-200/80 block text-[11px]">
                            {appliedReferral.referrerName}-এর কোড সক্রিয় · ১৫% ছাড়!
                          </span>
                        </div>
                      </div>
                      <span className="font-bold font-mono text-emerald-300">-৳{referralDiscount}</span>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="রেফারেল কোড লিখুন..."
                        value={referralInput}
                        onChange={(e) => setReferralInput(e.target.value.toUpperCase())}
                        className="flex-1 px-3 py-2 text-xs bg-[#0E1118] border border-white/15 rounded-lg outline-none font-mono text-white placeholder:text-zinc-500 focus:border-amber-400 uppercase"
                      />
                      <button
                        type="button"
                        onClick={handleApplyReferral}
                        className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                      >
                        প্রয়োগ
                      </button>
                    </div>
                  )}

                  {referralFeedback && !appliedReferral && (
                    <p className={`text-[11px] ${referralFeedback.success ? "text-emerald-400" : "text-rose-400"} flex items-center gap-1`}>
                      <AlertCircle className="w-3 h-3" />
                      {referralFeedback.message}
                    </p>
                  )}
                </div>

                {availableRewards > 0 && (
                  <div className="bg-amber-950/30 border border-amber-500/30 p-3.5 rounded-xl flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center">
                        <Coins className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="font-bold text-amber-300 block">রিওয়ার্ড ব্যালেন্স: ৳{availableRewards}</span>
                        <span className="text-[11px] text-amber-200/80">
                          {useRewardBalance ? `৳${rewardsDeduction} ব্যবহৃত হচ্ছে` : "ব্যালেন্স ব্যবহার করতে টিক দিন"}
                        </span>
                      </div>
                    </div>

                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={useRewardBalance}
                        onChange={(e) => setUseRewardBalance(e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-9 h-5 bg-zinc-700 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-amber-500" />
                    </label>
                  </div>
                )}

                <div className="space-y-1.5 text-xs text-zinc-400 pt-1">
                  <div className="flex justify-between">
                    <span>মোট পণ্যমূল্য</span>
                    <span className="font-mono tabular-nums text-zinc-200">৳{subtotal}</span>
                  </div>
                  {appliedReferral && (
                    <div className="flex justify-between text-rose-400 font-semibold">
                      <span>রেফারেল ছাড় (15%)</span>
                      <span className="font-mono tabular-nums">-৳{referralDiscount}</span>
                    </div>
                  )}
                  {rewardsDeduction > 0 && (
                    <div className="flex justify-between text-amber-400 font-semibold">
                      <span>রিওয়ার্ড ছাড়</span>
                      <span className="font-mono tabular-nums">-৳{rewardsDeduction}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>ডেলিভারি চার্জ</span>
                    <span className="font-mono tabular-nums text-zinc-200">৳{deliveryFee}</span>
                  </div>
                  <div className="flex justify-between font-bold text-white text-sm pt-2 border-t border-white/10">
                    <span>সর্বমোট</span>
                    <span className="text-base font-mono tabular-nums text-amber-300">৳{total}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsCheckoutStep(true)}
                  className="w-full py-3.5 rounded-xl bg-gradient-to-r from-rose-600 via-red-600 to-amber-600 text-white font-bold text-sm hover:opacity-95 transition-opacity shadow-xl shadow-rose-950/40 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>চেকআউটে এগিয়ে যান</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
