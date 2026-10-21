import React from "react";
import { Bell, X, Sparkles, Check } from "lucide-react";
import { useNotifications } from "../context/NotificationContext";

export default function NotificationOptInBanner() {
  const {
    isSupported,
    permission,
    isSubscribed,
    isOptInBannerDismissed,
    dismissOptInBanner,
    requestPermissionAndSubscribe,
    setIsDrawerOpen
  } = useNotifications();

  if (!isSupported || isSubscribed || isOptInBannerDismissed || permission === "denied") {
    return null;
  }

  const handleAccept = async () => {
    await requestPermissionAndSubscribe();
  };

  return (
    <div className="fixed bottom-6 right-4 sm:right-6 z-40 max-w-sm w-[calc(100vw-2rem)] animate-in slide-in-from-bottom-5 duration-300">
      <div className="bg-neutral-900 text-white rounded-3xl p-5 shadow-2xl border border-white/15 relative overflow-hidden backdrop-blur-xl">
        {/* Glow accent */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-red-600/20 rounded-full blur-2xl pointer-events-none" />

        {/* Close Button */}
        <button
          onClick={dismissOptInBanner}
          className="absolute top-3.5 right-3.5 p-1 rounded-full text-neutral-400 hover:text-white hover:bg-white/10 transition-colors"
          title="বন্ধ করুন"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-red-600 to-rose-700 flex items-center justify-center shrink-0 shadow-lg shadow-red-600/30">
            <Bell className="w-5 h-5 text-white animate-bounce" />
          </div>

          <div className="space-y-1 pr-4">
            <div className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-300 uppercase tracking-wider">
              <Sparkles className="w-3 h-3" />
              <span>রিয়েল-টাইম পুশ অ্যালার্ট</span>
            </div>
            <h4 className="text-sm font-bold leading-snug">
              স্বপ্ন কুঠিরের নোটিফিকেশন চালু করবেন?
            </h4>
            <p className="text-xs text-neutral-300 leading-relaxed">
              নতুন জামদানি ও কটন কালেকশন লঞ্চ, ফ্ল্যাশ সেল এবং আপনার অর্ডারের তাৎক্ষণিক আপডেট ব্রাউজারে সাথে সাথে পান।
            </p>

            <div className="flex items-center gap-2 pt-3">
              <button
                onClick={handleAccept}
                className="flex-1 py-2 px-3.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold transition-all shadow-md flex items-center justify-center gap-1.5"
              >
                <Check className="w-3.5 h-3.5" />
                <span>অনুমতি দিন</span>
              </button>

              <button
                onClick={dismissOptInBanner}
                className="py-2 px-3 rounded-xl bg-white/10 hover:bg-white/20 text-neutral-300 hover:text-white text-xs font-medium transition-colors"
              >
                পরে
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
