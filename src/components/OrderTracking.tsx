import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Search, Package, MapPin, Truck, CheckCircle2, X, AlertCircle } from "lucide-react";
import { useShop } from "../context/ShopContext";

interface OrderTrackingProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function OrderTracking({ isOpen, onClose }: OrderTrackingProps) {
  const { trackOrder } = useShop();
  const [orderId, setOrderId] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [trackingResult, setTrackingResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderId.trim()) return;

    setIsSearching(true);
    setError(null);
    setTrackingResult(null);

    try {
      const result = await trackOrder(orderId.trim());
      if (result.success) {
        setTrackingResult(result);
      } else {
        setError(result.message || "অর্ডার আইডিটি খুঁজে পাওয়া যায়নি।");
      }
    } catch {
      setError("সিস্টেমে ত্রুটি হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।");
    } finally {
      setIsSearching(false);
    }
  };

  const steps = [
    { label: "অর্ডার নিশ্চিত হয়েছে", icon: <Package className="w-4 h-4" /> },
    { label: "প্যাকেজিং হচ্ছে", icon: <Package className="w-4 h-4" /> },
    { label: "শিপমেন্টের জন্য প্রস্তুত", icon: <Truck className="w-4 h-4" /> },
    { label: "ডেলিভারি পথে আছে", icon: <MapPin className="w-4 h-4" /> },
    { label: "ডেলিভারি সম্পন্ন", icon: <CheckCircle2 className="w-4 h-4" /> },
  ];

  const currentStepIndex = trackingResult
    ? steps.findIndex(s => s.label === trackingResult.status)
    : -1;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="bg-[#0D0F16] text-zinc-100 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl border border-white/15 flex flex-col relative"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 sm:p-8 border-b border-white/10 flex items-center justify-between bg-[#121520]">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-rose-600 to-amber-500 flex items-center justify-center text-white">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-serif font-bold text-white">অর্ডার ট্র্যাকিং</h2>
              <p className="text-xs text-zinc-400 font-medium">আপনার পার্সেলের বর্তমান অবস্থান জানতে অর্ডার আইডি লিখুন</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/[0.06] hover:bg-white/[0.12] text-zinc-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          <form onSubmit={handleSearch} className="relative">
            <input
              type="text"
              placeholder="অর্ডার আইডি লিখুন (যেমন: ORD-SK-1234)"
              value={orderId}
              onChange={(e) => setOrderId(e.target.value)}
              className="w-full pl-11 pr-28 py-3.5 bg-[#151824] border border-white/15 rounded-xl text-sm font-medium text-white placeholder:text-zinc-500 focus:outline-none focus:border-amber-400 transition-colors font-mono"
            />
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
            <button
              type="submit"
              disabled={isSearching || !orderId.trim()}
              className="absolute right-1.5 top-1.5 bottom-1.5 px-4 bg-gradient-to-r from-rose-600 to-amber-600 text-white rounded-lg text-xs font-semibold hover:opacity-95 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {isSearching ? "খোঁজা হচ্ছে..." : "ট্র্যাক করুন"}
            </button>
          </form>

          <div className="min-h-[180px] flex flex-col justify-center">
            {isSearching ? (
              <div className="flex flex-col items-center justify-center space-y-3">
                <div className="w-12 h-12 bg-[#151824] rounded-full flex items-center justify-center border border-white/10">
                  <Package className="w-6 h-6 text-amber-400" />
                </div>
                <p className="text-xs font-medium text-zinc-400">অর্ডার তথ্য অনুসন্ধান করা হচ্ছে...</p>
              </div>
            ) : trackingResult ? (
              <div className="space-y-6">
                <div className="bg-[#151824] border border-white/10 rounded-xl p-4 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block mb-0.5">বর্তমান অবস্থা</span>
                    <h3 className="text-base font-bold text-amber-300">{trackingResult.status}</h3>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block mb-0.5">সম্ভাব্য সময়</span>
                    <p className="text-xs font-medium text-zinc-200">{trackingResult.details?.estimate || "২৪-৪৮ ঘণ্টার মধ্যে"}</p>
                  </div>
                </div>

                <div className="relative space-y-5 pl-2">
                  <div className="absolute left-[19px] top-3 bottom-3 w-0.5 bg-white/10" />

                  {steps.map((step, idx) => {
                    const isCompleted = idx <= currentStepIndex;
                    const isCurrent = idx === currentStepIndex;

                    return (
                      <div key={idx} className="flex items-start gap-3.5 relative">
                        <div className={`z-10 w-7 h-7 rounded-full flex items-center justify-center text-xs transition-colors ${
                          isCompleted
                            ? "bg-gradient-to-br from-emerald-500 to-emerald-600 text-white"
                            : "bg-[#151824] border border-white/15 text-zinc-500"
                        }`}>
                          {isCompleted ? <CheckCircle2 className="w-4 h-4" /> : step.icon}
                        </div>
                        <div className="pt-0.5 flex-1">
                          <h4 className={`text-xs font-medium ${isCompleted ? "text-white font-semibold" : "text-zinc-500"}`}>
                            {step.label}
                          </h4>
                          {isCurrent && (
                            <p className="text-[11px] text-amber-400 mt-0.5">সর্বশেষ আপডেট: {trackingResult.details?.lastUpdate || "আজ"}</p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : error ? (
              <div className="flex flex-col items-center justify-center text-center space-y-2 p-6 bg-rose-950/40 border border-rose-500/30 rounded-xl">
                <AlertCircle className="w-8 h-8 text-rose-400" />
                <div>
                  <p className="text-xs font-semibold text-rose-200">{error}</p>
                  <p className="text-[11px] text-rose-300/80 mt-0.5">অনুগ্রহ করে আপনার সঠিক অর্ডার আইডি লিখুন।</p>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center text-center space-y-2 py-6 text-zinc-500">
                <Package className="w-12 h-12 text-zinc-600" />
                <p className="text-xs text-zinc-400 max-w-[260px]">অর্ডার সম্পর্কে জানতে ওপরে আপনার অর্ডার আইডি লিখুন।</p>
              </div>
            )}
          </div>
        </div>

        <div className="p-4 bg-[#121520] border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs">
          <p className="text-zinc-400">
            Redbird International × স্বপ্নকুঠির ডেলিভারি সার্ভিস
          </p>
          <Link
            to="/order-status"
            onClick={onClose}
            className="text-amber-400 hover:text-amber-300 font-medium underline"
          >
            ফুল স্ক্রিন ট্র্যাকিং পেজ
          </Link>
        </div>
      </div>
    </div>
  );
}
