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
  ShieldCheck, 
  User, 
  Phone, 
  MapPin, 
  Mail,
  AlertCircle,
  Bell,
  Truck
} from "lucide-react";
import { useShop, CheckoutResult } from "../context/ShopContext";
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
    clearCart,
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
  
  // Checkout flow state
  const [isCheckoutStep, setIsCheckoutStep] = useState(false);
  const [customerName, setCustomerName] = useState(currentUser?.displayName || "");
  const [customerPhone, setCustomerPhone] = useState("01712-345678");
  const [customerAddress, setCustomerAddress] = useState("ধানমন্ডি, ঢাকা");
  const [customerEmail, setCustomerEmail] = useState(currentUser?.email || "");
  const [orderProcessing, setOrderProcessing] = useState(false);
  const [orderCompleteResult, setOrderCompleteResult] = useState<CheckoutResult | null>(null);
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
        "🔔 লাইভ অর্ডার ট্র্যাকিং সক্রিয় করা হয়েছে!",
        `আপনার অর্ডার #${orderCompleteResult?.orderId || "নতুন"} এর প্রতিটি শিপিং ও ডেলিভারি আপডেট তাৎক্ষণিক পাবেন।`
      );
    }
  };

  if (!isCartOpen) return null;

  // Calculate numeric subtotal
  const subtotal = cart.reduce((sum, item) => {
    const num = item.product.numericPrice || parseInt(item.product.price.replace(/[^\d]/g, "")) || 0;
    return sum + (num * item.quantity);
  }, 0);

  const deliveryFee = 60; // Tk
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
    if (!customerName.trim() || !customerPhone.trim() || !customerAddress.trim()) {
      alert("অনুগ্রহ করে আপনার নাম, মোবাইল নম্বর এবং সম্পূর্ণ ঠিকানা পূরণ করুন।");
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
      alert("অর্ডার সম্পন্ন করার সময় ত্রুটি হয়েছে: " + err.message);
    } finally {
      setOrderProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-sm animate-fadeIn">
      <div 
        className="bg-white w-full max-w-md h-full shadow-2xl flex flex-col relative animate-slideLeft"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 border-b border-neutral-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-neutral-900 text-white flex items-center justify-center">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-lg text-neutral-900">
                {orderCompleteResult ? "অর্ডার নিশ্চিতকরণ" : isCheckoutStep ? "ডেলিভারি ও চেকআউট" : "Shopping Cart"}
              </h3>
              <p className="text-xs text-neutral-500">
                {orderCompleteResult ? `অর্ডার আইডি: ${orderCompleteResult.orderId}` : `${cart.length} distinct items`}
              </p>
            </div>
          </div>
          <button 
            onClick={() => {
              setIsCartOpen(false);
              setIsCheckoutStep(false);
              setOrderCompleteResult(null);
            }}
            className="w-9 h-9 rounded-full bg-neutral-100 hover:bg-neutral-200 text-neutral-600 flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 1. ORDER SUCCESS SCREEN */}
        {orderCompleteResult ? (
          <div className="flex-1 overflow-y-auto p-6 space-y-6 flex flex-col items-center text-center justify-center">
            <div className="w-16 h-16 rounded-3xl bg-emerald-100 text-emerald-600 flex items-center justify-center shadow-inner">
              <Check className="w-8 h-8" />
            </div>

            <div>
              <span className="text-xs uppercase tracking-widest text-emerald-600 font-bold">অর্ডার সফলভাবে সম্পন্ন হয়েছে!</span>
              <h3 className="text-2xl font-serif font-bold text-neutral-900 mt-1">ধন্যবাদ, {orderCompleteResult.customerName}!</h3>
              <p className="text-xs text-neutral-500 mt-1">
                স্বপ্ন কুঠির (Red Bati International) থেকে আপনার প্রিমিয়াম এক্সপোর্ট কোয়ালিটি অর্ডারের কাজ শুরু হয়েছে।
              </p>
            </div>

            {/* Receipt Box */}
            <div className="w-full bg-neutral-50 rounded-2xl p-5 border border-neutral-200 text-left text-xs space-y-2">
              <div className="flex justify-between pb-2 border-b border-neutral-200 font-mono font-bold text-neutral-800">
                <span>অর্ডার আইডি:</span>
                <span>{orderCompleteResult.orderId}</span>
              </div>
              <div className="flex justify-between text-neutral-600">
                <span>পণ্যের মোট মূল্য:</span>
                <span>৳{orderCompleteResult.subtotal}</span>
              </div>
              {orderCompleteResult.discount > 0 && (
                <div className="flex justify-between text-red-600 font-semibold">
                  <span>রেফারেল ছাড় (১৫%):</span>
                  <span>-৳{orderCompleteResult.discount}</span>
                </div>
              )}
              {orderCompleteResult.rewardsUsed > 0 && (
                <div className="flex justify-between text-amber-600 font-semibold">
                  <span>ব্যবহৃত রিওয়ার্ড পয়েন্ট:</span>
                  <span>-৳{orderCompleteResult.rewardsUsed}</span>
                </div>
              )}
              <div className="flex justify-between text-neutral-600">
                <span>ডেলিভারি চার্জ:</span>
                <span>৳{orderCompleteResult.deliveryFee}</span>
              </div>
              <div className="flex justify-between font-bold text-neutral-900 text-sm pt-2 border-t border-neutral-200">
                <span>পরিশোধযোগ্য মোট:</span>
                <span className="text-base text-red-600">৳{orderCompleteResult.finalTotal}</span>
              </div>
            </div>

            {/* Real-time Order Tracking Push Opt-in / Status Card */}
            <div className={`w-full p-4 rounded-2xl border text-left text-xs space-y-2.5 transition-all ${
              notifGranted 
                ? "bg-emerald-50 border-emerald-200 text-emerald-950" 
                : "bg-sky-50 border-sky-200 text-sky-950"
            }`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 font-bold">
                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                    notifGranted ? "bg-emerald-600 text-white" : "bg-sky-600 text-white"
                  }`}>
                    {notifGranted ? <Check className="w-4 h-4" /> : <Bell className="w-4 h-4 animate-bounce" />}
                  </div>
                  <span>
                    {notifGranted ? "লাইভ ট্র্যাকিং পুশ সক্রিয় আছে" : "অর্ডার শিপিং পুশ অ্যালার্ট চালু করুন"}
                  </span>
                </div>

                {!notifGranted && (
                  <button
                    onClick={handleEnableTrackingPush}
                    className="px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-[11px] transition shadow-sm"
                  >
                    চালু করুন
                  </button>
                )}
              </div>
              <p className="text-[11px] opacity-85 leading-relaxed">
                {notifGranted 
                  ? "আপনার পার্সেল প্যাকিং সম্পন্ন হলে এবং কুরিয়ারে হস্তান্তর করা মাত্রই আপনার ফোনে তাৎক্ষণিক নোটিফিকেশন পৌঁছে যাবে।"
                  : "ব্রাউজার ব্যাকগ্রাউন্ড পুশ চালু করুন যাতে পণ্য ডেলিভারির জন্য বের হলে সরাসরি নোটিফিকেশন পান।"}
              </p>
            </div>

            {/* Referrer Reward Notice */}
            {orderCompleteResult.referrerName && (
              <div className="w-full p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 text-left flex items-start gap-3">
                <Gift className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                <div>
                  <strong className="block font-bold text-amber-950">রেফারার রিওয়ার্ড ক্রেডিট নোটিশ</strong>
                  আপনার অর্ডারের মাধ্যমে <span className="underline font-semibold">{orderCompleteResult.referrerName}</span> পেয়েছেন <strong className="text-amber-700">৳২৫০ ক্যাশ রিওয়ার্ড ব্যালেন্স</strong>!
                </div>
              </div>
            )}

            {/* User referral invite prompt */}
            <div className="w-full p-4 rounded-2xl bg-gradient-to-r from-red-50 to-amber-50 border border-red-100 text-left text-xs space-y-2">
              <span className="font-bold text-red-700 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-500" /> আপনার নিজের রেফারেল কোড দিয়ে বন্ধুদের জানান
              </span>
              <p className="text-neutral-600">
                আপনার বন্ধুদের স্বপ্ন কুঠিরের সাথে পরিচয় করিয়ে দিন। তারা পাবে ১৫% ছাড় আর আপনি প্রতি অর্ডারে পাবেন ৳২৫০!
              </p>
              <button
                onClick={() => {
                  setIsCartOpen(false);
                  setOrderCompleteResult(null);
                  setIsReferralModalOpen(true);
                }}
                className="w-full py-2.5 rounded-xl bg-neutral-900 text-white font-bold hover:bg-neutral-800 transition text-center"
              >
                আমার রেফারেল কোড দেখুন ও শেয়ার করুন
              </button>
            </div>

            <button
              onClick={() => {
                setIsCartOpen(false);
                setOrderCompleteResult(null);
              }}
              className="text-xs text-neutral-500 hover:text-neutral-900 font-semibold underline"
            >
              শপিং এ ফিরে যান
            </button>
          </div>
        ) : isCheckoutStep ? (
          /* 2. CHECKOUT DETAILS FORM */
          <div className="flex-1 overflow-y-auto p-6 space-y-5">
            <button
              onClick={() => setIsCheckoutStep(false)}
              className="text-xs font-semibold text-neutral-500 hover:text-neutral-900 flex items-center gap-1 mb-2"
            >
              ← কার্ট এ ফিরে যান
            </button>

            <div className="space-y-1">
              <h4 className="text-base font-bold text-neutral-900">ডেলিভারির ঠিকানা ও তথ্য</h4>
              <p className="text-xs text-neutral-500">আপনার সঠিক তথ্য প্রদান করুন, যাতে পণ্যটি দ্রুত পৌঁছে যায়।</p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-neutral-700 block mb-1">আপনার পূর্ণ নাম *</label>
                <div className="flex items-center border border-neutral-300 rounded-xl px-3 py-2 bg-neutral-50 focus-within:bg-white focus-within:border-neutral-900">
                  <User className="w-4 h-4 text-neutral-400 mr-2" />
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="যেমন: আরিফুর রহমান"
                    className="w-full bg-transparent text-xs outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-neutral-700 block mb-1">মোবাইল নম্বর *</label>
                <div className="flex items-center border border-neutral-300 rounded-xl px-3 py-2 bg-neutral-50 focus-within:bg-white focus-within:border-neutral-900">
                  <Phone className="w-4 h-4 text-neutral-400 mr-2" />
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="01XXXXXXXXX"
                    className="w-full bg-transparent text-xs outline-none font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-neutral-700 block mb-1">সম্পূর্ণ ডেলিভারি ঠিকানা *</label>
                <div className="flex items-start border border-neutral-300 rounded-xl px-3 py-2 bg-neutral-50 focus-within:bg-white focus-within:border-neutral-900">
                  <MapPin className="w-4 h-4 text-neutral-400 mr-2 mt-0.5" />
                  <textarea
                    rows={2}
                    required
                    value={customerAddress}
                    onChange={(e) => setCustomerAddress(e.target.value)}
                    placeholder="বাসা/হোল্ডিং, রোড, এরিয়া, জেলা"
                    className="w-full bg-transparent text-xs outline-none resize-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-neutral-700 block mb-1">ইমেইল (ঐচ্ছিক)</label>
                <div className="flex items-center border border-neutral-300 rounded-xl px-3 py-2 bg-neutral-50 focus-within:bg-white focus-within:border-neutral-900">
                  <Mail className="w-4 h-4 text-neutral-400 mr-2" />
                  <input
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="example@mail.com"
                    className="w-full bg-transparent text-xs outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Order Summary Mini Box */}
            <div className="bg-neutral-50 rounded-2xl p-4 border border-neutral-200 text-xs space-y-2">
              <div className="font-bold text-neutral-900 mb-1">অর্ডার বিল সামারি</div>
              <div className="flex justify-between text-neutral-600">
                <span>আইটেম মূল্য ({cart.length} টি):</span>
                <span>৳{subtotal}</span>
              </div>
              {appliedReferral && (
                <div className="flex justify-between text-red-600 font-semibold">
                  <span>রেফারেল ছাড় ({appliedReferral.code}):</span>
                  <span>-৳{referralDiscount}</span>
                </div>
              )}
              {rewardsDeduction > 0 && (
                <div className="flex justify-between text-amber-600 font-semibold">
                  <span>রিওয়ার্ড ব্যালেন্স ছাড়:</span>
                  <span>-৳{rewardsDeduction}</span>
                </div>
              )}
              <div className="flex justify-between text-neutral-600">
                <span>হোম ডেলিভারি চার্জ:</span>
                <span>৳{deliveryFee}</span>
              </div>
              <div className="flex justify-between font-bold text-neutral-900 pt-2 border-t border-neutral-200 text-sm">
                <span>মোট ক্যাশ অন ডেলিভারি:</span>
                <span className="text-red-600">৳{total}</span>
              </div>
            </div>

            <button
              onClick={handlePlaceOrder}
              disabled={orderProcessing}
              className="w-full py-4 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-bold text-sm transition shadow-lg flex items-center justify-center gap-2"
            >
              {orderProcessing ? (
                <span>অর্ডার প্রসেস হচ্ছে...</span>
              ) : (
                <>
                  <span>অর্ডার কনফার্ম করুন (ক্যাশ অন ডেলিভারি)</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        ) : (
          /* 3. CART ITEMS & REFERRAL APPLICATION VIEW */
          <>
            {/* Cart Items List */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar">
              {cart.length === 0 ? (
                <div className="py-20 text-center flex flex-col items-center justify-center">
                  <div className="w-16 h-16 bg-neutral-100 rounded-full flex items-center justify-center mb-4 text-neutral-400">
                    <ShoppingBag className="w-8 h-8" />
                  </div>
                  <p className="text-neutral-900 font-bold mb-1">আপনার কার্ট খালি</p>
                  <p className="text-neutral-500 text-xs max-w-xs">আমাদের প্রিমিয়াম এক্সপোর্ট কালেকশন ঘুরে দেখুন এবং কার্টে যোগ করুন।</p>
                </div>
              ) : (
                cart.map(item => (
                  <div key={item.id} className="flex gap-4 p-4 rounded-2xl bg-neutral-50 border border-neutral-100 items-center">
                    <img 
                      src={item.product.image} 
                      alt={item.product.title} 
                      className="w-20 h-20 object-cover rounded-xl"
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-sm text-neutral-900 truncate">{item.product.title}</h4>
                      <p className="text-xs text-neutral-500 mt-0.5">Size: {item.size} • Color: {item.color}</p>
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-sm font-bold text-neutral-900">{item.product.price}</span>
                        <span className="text-xs font-semibold text-neutral-600 bg-white px-2 py-0.5 rounded-md border border-neutral-200">Qty: {item.quantity}</span>
                      </div>
                    </div>
                    <button 
                      onClick={() => removeFromCart(item.id)}
                      className="w-8 h-8 rounded-lg bg-neutral-200 text-neutral-600 flex items-center justify-center hover:bg-red-50 hover:text-red-600 transition-colors"
                      title="মুছে ফেলুন"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* Cart Summary, Referral Code & Checkout */}
            {cart.length > 0 && (
              <div className="p-6 border-t border-neutral-200 bg-neutral-50 space-y-4">
                
                {/* 1. Referral Code Section */}
                <div className="bg-white p-3.5 rounded-2xl border border-neutral-200/80 shadow-sm space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-neutral-800 flex items-center gap-1.5">
                      <Tag className="w-3.5 h-3.5 text-red-600" />
                      বন্ধুর রেফারেল কোড আছে? (১৫% ছাড়)
                    </span>
                    {appliedReferral && (
                      <button
                        onClick={removeReferralCode}
                        className="text-[11px] text-red-600 hover:underline font-semibold"
                      >
                        রিমুভ করুন
                      </button>
                    )}
                  </div>

                  {appliedReferral ? (
                    <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Check className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                        <div>
                          <span className="font-mono font-bold text-emerald-900">{appliedReferral.code}</span>
                          <span className="text-emerald-700 block text-[11px]">
                            {appliedReferral.referrerName}-এর কোড সক্রিয় • ১৫% ছাড়!
                          </span>
                        </div>
                      </div>
                      <span className="font-bold text-emerald-700">-৳{referralDiscount}</span>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="রেফারেল কোড (যেমন: SWAPNO-ARIF-78)"
                        value={referralInput}
                        onChange={(e) => setReferralInput(e.target.value.toUpperCase())}
                        className="flex-1 px-3 py-2 text-xs border border-neutral-300 rounded-xl outline-none font-mono focus:border-red-500 uppercase"
                      />
                      <button
                        onClick={handleApplyReferral}
                        className="px-4 py-2 bg-neutral-900 text-white text-xs font-bold rounded-xl hover:bg-neutral-800 transition"
                      >
                        প্রয়োগ করুন
                      </button>
                    </div>
                  )}

                  {referralFeedback && !appliedReferral && (
                    <p className={`text-[11px] ${referralFeedback.success ? "text-emerald-600" : "text-red-500"} flex items-center gap-1`}>
                      <AlertCircle className="w-3 h-3" />
                      {referralFeedback.message}
                    </p>
                  )}
                </div>

                {/* 2. Rewards Wallet Balance Toggle */}
                {availableRewards > 0 && (
                  <div className="bg-amber-50/70 border border-amber-200/80 p-3.5 rounded-2xl flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-xl bg-amber-200/80 text-amber-900 flex items-center justify-center font-bold">
                        <Coins className="w-4 h-4 text-amber-700" />
                      </div>
                      <div>
                        <span className="font-bold text-amber-950 block">রিওয়ার্ড ওয়ালেট ব্যালেন্স: ৳{availableRewards}</span>
                        <span className="text-[11px] text-amber-800">
                          {useRewardBalance ? `৳${rewardsDeduction} ব্যালেন্স ব্যবহার হচ্ছে` : "এই অর্ডারে রিওয়ার্ড ব্যবহার করতে টিক দিন"}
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
                      <div className="w-9 h-5 bg-neutral-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-neutral-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-amber-600"></div>
                    </label>
                  </div>
                )}

                {/* 3. Cost Breakdown */}
                <div className="space-y-1.5 text-xs text-neutral-600 pt-1">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span>৳{subtotal}</span>
                  </div>
                  {appliedReferral && (
                    <div className="flex justify-between text-red-600 font-semibold">
                      <span>Referral Discount (15%)</span>
                      <span>-৳{referralDiscount}</span>
                    </div>
                  )}
                  {rewardsDeduction > 0 && (
                    <div className="flex justify-between text-amber-600 font-semibold">
                      <span>Rewards Balance Applied</span>
                      <span>-৳{rewardsDeduction}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>Delivery Charge</span>
                    <span>৳{deliveryFee}</span>
                  </div>
                  <div className="flex justify-between font-bold text-neutral-900 text-sm pt-2 border-t border-neutral-200">
                    <span>Total Amount</span>
                    <span className="text-base text-red-600">৳{total}</span>
                  </div>
                </div>

                {/* 4. Proceed to Checkout Button */}
                <button 
                  onClick={() => setIsCheckoutStep(true)}
                  className="w-full py-4 rounded-2xl bg-neutral-900 text-white font-bold text-sm hover:bg-neutral-800 transition-colors shadow-lg flex items-center justify-center gap-2"
                >
                  <span>Proceed to Checkout</span>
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
