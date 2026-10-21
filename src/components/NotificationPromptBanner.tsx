import React, { useState, useEffect } from "react";
import { Bell, X, Sparkles, Check, ShieldCheck, ArrowRight } from "lucide-react";
import { 
  requestNotificationPermission, 
  updatePushPreferences, 
  getOrCreateDeviceId,
  triggerNativeNotification,
  DEFAULT_TOPICS
} from "../lib/pushNotifications";
import { useShop } from "../context/ShopContext";

export default function NotificationPromptBanner() {
  const { currentUser } = useShop();
  const [isVisible, setIsVisible] = useState(false);
  const [isActivating, setIsActivating] = useState(false);

  useEffect(() => {
    // Only prompt if browser supports Notification and permission is 'default'
    if (typeof window === "undefined" || !("Notification" in window)) return;
    
    const dismissed = localStorage.getItem("swapnokutir_notif_prompt_dismissed");
    if (dismissed) return;

    if (Notification.permission === "default") {
      // Delay slightly so it doesn't pop immediately on load
      const timer = setTimeout(() => {
        setIsVisible(true);
      }, 3500);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleDismiss = () => {
    setIsVisible(false);
    localStorage.setItem("swapnokutir_notif_prompt_dismissed", "true");
  };

  const handleEnable = async () => {
    setIsActivating(true);
    const perm = await requestNotificationPermission();
    setIsActivating(false);
    setIsVisible(false);
    localStorage.setItem("swapnokutir_notif_prompt_dismissed", "true");

    if (perm === "granted") {
      const deviceId = currentUser?.uid || getOrCreateDeviceId();
      await updatePushPreferences(deviceId, currentUser?.email || undefined, true, DEFAULT_TOPICS);
      
      triggerNativeNotification(
        "🎉 স্বাগতম স্বপ্ন কুঠিরে!",
        "নতুন কালেকশন ড্রপ, স্পেশাল অফার এবং আপনার অর্ডারের লাইভ ট্র্যাকিং সবার আগে আপনার ডিভাইসে পৌঁছাবে।"
      );
    }
  };

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-6 left-4 right-4 sm:left-auto sm:right-6 sm:max-w-md z-40 animate-in slide-in-from-bottom-5 duration-300">
      <div className="bg-neutral-900/95 backdrop-blur-md text-white p-5 rounded-3xl shadow-2xl border border-white/15 relative overflow-hidden">
        {/* Glow accent */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-rose-500/15 rounded-full blur-2xl pointer-events-none" />

        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-rose-500 to-amber-500 flex items-center justify-center shrink-0 shadow-lg shadow-rose-500/25">
            <Bell className="w-5 h-5 text-white animate-bounce" />
          </div>

          <div className="flex-1 space-y-1.5 pr-4">
            <div className="flex items-center gap-1.5 text-rose-400 text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              <span>রিয়েল-টাইম পুশ অ্যালার্ট</span>
            </div>
            <h4 className="text-sm font-bold leading-snug">
              নতুন ড্রপ, সেল অফার ও লাইভ অর্ডার আপডেট পেতে চান?
            </h4>
            <p className="text-xs text-neutral-300 leading-relaxed">
              স্বপ্ন কুঠিরের নতুন প্রডাক্ট লঞ্চ, মেগা ডিসকাউন্ট এবং আপনার অর্ডারের প্যাকিং ও ডেলিভারি স্ট্যাটাস সরাসরি নোটিফিকেশনে পান।
            </p>

            <div className="flex items-center gap-2 pt-2.5">
              <button
                onClick={handleEnable}
                disabled={isActivating}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-rose-600 to-rose-500 hover:from-rose-500 hover:to-rose-400 text-white text-xs font-bold flex items-center gap-1.5 transition-all shadow-md active:scale-95 disabled:opacity-50"
              >
                <Check className="w-3.5 h-3.5" />
                <span>{isActivating ? "সক্রিয় হচ্ছে..." : "অনুমতি দিন (Opt-in)"}</span>
              </button>

              <button
                onClick={handleDismiss}
                className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-neutral-300 hover:text-white text-xs font-medium transition-colors"
              >
                পরে স্মরণ করান
              </button>
            </div>
          </div>

          <button
            onClick={handleDismiss}
            className="absolute top-3 right-3 text-neutral-400 hover:text-white p-1 rounded-lg transition-colors"
            title="বন্ধ করুন"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
