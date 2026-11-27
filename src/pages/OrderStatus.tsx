import React, { useState, useEffect } from "react";
import { useShop } from "../context/ShopContext";
import {
  Package,
  Truck,
  CheckCircle,
  Search,
  ArrowRight,
  MapPin,
  Calendar,
  Clock,
  ExternalLink,
  ArrowLeft
} from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

export default function OrderStatus() {
  const { trackOrder } = useShop();
  const [searchParams] = useSearchParams();
  const [orderId, setOrderId] = useState(searchParams.get("id") || "");
  const [loading, setLoading] = useState(false);
  const [trackingResult, setTrackingResult] = useState<any>(null);
  const [error, setError] = useState("");

  const fetchTracking = async (id: string) => {
    if (!id.trim()) return;
    setLoading(true);
    setError("");
    setTrackingResult(null);

    try {
      const result = await trackOrder(id.trim());
      if (result.success) {
        setTrackingResult(result);
      } else {
        setError(result.message || "অর্ডারটি খুঁজে পাওয়া যায়নি।");
      }
    } catch {
      setError("একটি ত্রুটি হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const idFromUrl = searchParams.get("id");
    if (idFromUrl) {
      fetchTracking(idFromUrl);
    }
  }, [searchParams]);

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault();
    fetchTracking(orderId);
  };

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case "pending":
      case "packaging":
        return <Package className="w-5 h-5 text-amber-400" />;
      case "shipped":
        return <Truck className="w-5 h-5 text-sky-400" />;
      case "delivered":
        return <CheckCircle className="w-5 h-5 text-emerald-400" />;
      default:
        return <Package className="w-5 h-5 text-amber-400" />;
    }
  };

  const getProgressPercent = (status: string) => {
    if (status.includes("সম্পন্ন")) return "100%";
    if (status.includes("পথে")) return "75%";
    if (status.includes("পার্টনার")) return "60%";
    if (status.includes("প্রস্তুত")) return "40%";
    return "25%";
  };

  return (
    <div className="min-h-[82vh] py-10 sm:py-14 px-4">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/[0.08] pb-6">
          <div>
            <Link
              to="/"
              className="inline-flex items-center text-zinc-400 hover:text-amber-300 transition-colors mb-3 text-xs font-medium"
            >
              <ArrowLeft className="w-3.5 h-3.5 mr-1.5" />
              হোম পেজে ফিরে যান
            </Link>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-serif font-bold text-white tracking-tight">
              লাইভ অর্ডার ট্র্যাকিং
            </h1>
            <p className="text-xs sm:text-sm text-zinc-400 mt-1.5 max-w-xl leading-relaxed">
              রেডবার্ড ইন্টারন্যাশনালের সেন্ট্রাল ওয়্যারহাউস থেকে আপনার পার্সেলটির বর্তমান অবস্থান যাচাই করুন।
            </p>
          </div>

          <div className="bg-[#10121A] px-4 py-3 rounded-xl border border-white/[0.08] flex items-center gap-3 self-start md:self-auto shadow-lg">
            <div className="w-9 h-9 bg-gradient-to-br from-rose-500/20 to-amber-500/20 border border-rose-500/30 rounded-lg flex items-center justify-center text-amber-400">
              <Truck className="w-4 h-4" />
            </div>
            <div>
              <p className="text-[10px] text-zinc-500 uppercase tracking-wider font-semibold">ওয়ারহাউস পার্টনার</p>
              <p className="text-xs font-bold graphic-text-gradient">Redbird International</p>
            </div>
          </div>
        </div>

        {/* Search Bar */}
        <div className="bg-[#10121A] p-6 sm:p-7 rounded-2xl border border-white/[0.08] shadow-xl">
          <form onSubmit={handleTrack} className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-zinc-500">
                <Search className="w-4 h-4" />
              </div>
              <input
                type="text"
                placeholder="আপনার অর্ডার আইডি লিখুন (যেমন: ORD-SK-1234)"
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
                className="w-full pl-11 pr-4 py-3 bg-[#090B11] border border-white/10 rounded-xl focus:border-rose-500/60 focus:ring-1 focus:ring-rose-500/30 transition-all outline-none text-zinc-100 placeholder:text-zinc-600 text-sm font-mono"
                required
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="bg-gradient-to-r from-rose-600 via-red-600 to-amber-500 hover:brightness-110 disabled:opacity-60 text-white font-semibold px-6 py-3 rounded-xl transition-all flex items-center justify-center gap-2 text-sm cursor-pointer shrink-0 shadow-lg shadow-rose-950/50"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <span>ট্র্যাক করুন</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {error && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 p-3.5 bg-rose-500/10 text-rose-300 rounded-xl border border-rose-500/30 text-xs font-medium flex items-center gap-2.5"
            >
              <div className="w-2 h-2 bg-rose-500 rounded-full shrink-0" />
              <span>{error}</span>
            </motion.div>
          )}
        </div>

        {/* Results Section */}
        <AnimatePresence mode="wait">
          {trackingResult ? (
            <motion.div
              key="result"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              {/* Status Banner */}
              <div className="bg-gradient-to-br from-[#141722] via-[#10121A] to-[#1A1219] p-6 sm:p-8 rounded-2xl text-zinc-100 border border-white/10 relative overflow-hidden shadow-2xl">
                <div className="absolute -top-20 -right-20 w-64 h-64 bg-rose-500/15 rounded-full blur-3xl pointer-events-none" />
                <div className="relative z-10 space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="px-3 py-1 bg-emerald-500/15 rounded-md text-xs font-semibold uppercase tracking-wider text-emerald-300 border border-emerald-500/30">
                      লাইভ পার্সেল স্ট্যাটাস
                    </span>
                    <span className="text-zinc-400 flex items-center gap-1.5 text-xs font-mono tabular-nums">
                      <Clock className="w-3.5 h-3.5 text-amber-400" />
                      সর্বশেষ আপডেট: {trackingResult.details.lastUpdate}
                    </span>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-white/[0.06] rounded-xl flex items-center justify-center border border-white/10">
                      {getStatusIcon(trackingResult.status)}
                    </div>
                    <div>
                      <h2 className="text-2xl sm:text-3xl font-serif font-bold text-white">
                        {trackingResult.status}
                      </h2>
                      <p className="text-xs text-zinc-400 mt-1 font-sans">
                        অর্ডার আইডি:{" "}
                        <span className="font-mono text-amber-300 font-semibold">{orderId}</span>
                      </p>
                    </div>
                  </div>

                  {/* Horizontal Progress Bar */}
                  <div className="pt-2">
                    <div className="relative h-2 bg-white/[0.08] rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: getProgressPercent(trackingResult.status) }}
                        transition={{ duration: 0.7, ease: "easeOut" }}
                        className="absolute inset-y-0 left-0 bg-gradient-to-r from-rose-500 via-amber-400 to-emerald-400 rounded-full"
                      />
                    </div>
                    <div className="flex justify-between mt-3 text-[11px] text-zinc-400 font-medium">
                      <span>অর্ডার গ্রহণ</span>
                      <span>প্যাকেজিং</span>
                      <span>শিপমেন্ট পথে</span>
                      <span>ডেলিভারি সম্পন্ন</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-5 border-t border-white/[0.08]">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-white/[0.06] border border-white/10 rounded-lg flex items-center justify-center text-rose-400">
                        <MapPin className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-[10px] text-zinc-500 uppercase tracking-wider">বর্তমান অবস্থান</p>
                        <p className="text-sm font-semibold text-white">{trackingResult.details.location}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-white/[0.06] border border-white/10 rounded-lg flex items-center justify-center text-amber-400">
                        <Calendar className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-[10px] text-zinc-500 uppercase tracking-wider">সম্ভাব্য ডেলিভারি</p>
                        <p className="text-sm font-semibold text-white">{trackingResult.details.estimate}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Tracking Timeline */}
              <div className="bg-[#10121A] p-6 sm:p-8 rounded-2xl border border-white/[0.08] shadow-xl">
                <h3 className="text-lg font-serif font-bold text-white mb-6 flex items-center gap-2.5">
                  <span>পার্সেল অগ্রগতি বিবরণ</span>
                  <span className="px-2 py-0.5 bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 rounded text-[10px] font-mono">
                    LIVE
                  </span>
                </h3>

                <div className="relative space-y-8 pl-1">
                  <div className="absolute left-[19px] top-3 bottom-3 w-0.5 bg-white/10" />

                  {trackingResult.details.history && trackingResult.details.history.length > 0 ? (
                    trackingResult.details.history.map((step: any, idx: number) => (
                      <div key={idx} className="relative flex gap-4">
                        <div
                          className={`relative z-10 w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${
                            idx === 0
                              ? "bg-gradient-to-br from-rose-600 to-amber-500 text-white border-amber-400/50 shadow-lg shadow-rose-950/50"
                              : "bg-[#151824] text-zinc-500 border-white/10"
                          }`}
                        >
                          {idx === 0 ? <CheckCircle className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
                        </div>
                        <div className="pt-0.5 flex-1">
                          <h4
                            className={`text-sm font-semibold ${
                              idx === 0 ? "text-white" : "text-zinc-300"
                            }`}
                          >
                            {step.statusBengali || step.status}
                          </h4>
                          <p className="text-zinc-500 text-xs my-1 flex items-center gap-2">
                            <span>
                              {new Date(step.timestamp).toLocaleDateString("bn-BD", {
                                day: "numeric",
                                month: "long",
                                year: "numeric"
                              })}
                            </span>
                            <span>·</span>
                            <span>{step.location}</span>
                          </p>
                          {step.message && (
                            <p className="text-zinc-300 bg-[#0B0D14] p-3 rounded-lg border border-white/[0.06] text-xs leading-relaxed mt-2">
                              {step.message}
                            </p>
                          )}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-6 text-zinc-500 text-xs italic">
                      শিপিংয়ের বিস্তারিত ট্র্যাকিং তথ্য প্রস্তুত হচ্ছে...
                    </div>
                  )}
                </div>
              </div>

              {/* Redbird Assurance Note */}
              <div className="bg-[#10121A] p-6 rounded-2xl border border-white/[0.08] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-white font-serif">
                    Redbird International কোয়ালিটি নিশ্চয়তা
                  </h4>
                  <p className="text-xs text-zinc-400 max-w-xl leading-relaxed">
                    আমাদের আন্তর্জাতিক মানের কারখানা ও ওয়্যারহাউস থেকে প্রতিটি পার্সেল ৪-পয়েন্ট কিউসি ইন্সপেকশন শেষে সরবরাহ করা হয়। ডেলিভারিম্যানের সামনে চেক করে নেওয়ার সুবিধা সবসময় প্রযোজ্য।
                  </p>
                </div>
                <a
                  href="https://www.redbird-international.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2.5 bg-white/[0.06] hover:bg-white/[0.12] text-amber-300 border border-white/10 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-colors shrink-0"
                >
                  <span>রেডবার্ড প্রোফাইল</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="placeholder"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="py-14 text-center bg-[#10121A] rounded-2xl border border-white/[0.08]"
            >
              <div className="w-16 h-16 bg-white/[0.05] border border-white/10 rounded-2xl flex items-center justify-center mx-auto mb-4 text-amber-400">
                <Package className="w-8 h-8" />
              </div>
              <h3 className="text-base font-bold text-white mb-1.5 font-serif">অর্ডার ট্র্যাকিং কোড লিখুন</h3>
              <p className="text-xs text-zinc-400 max-w-xs mx-auto leading-relaxed">
                অর্ডার নিশ্চিতকরণের এসএমএস বা কার্ট রসিদে প্রাপ্ত আইডি দিয়ে সহজে পার্সেল ট্র্যাক করুন।
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
