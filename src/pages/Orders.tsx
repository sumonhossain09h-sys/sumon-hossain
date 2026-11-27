import React from "react";
import { useShop } from "../context/ShopContext";
import {
  Package,
  ChevronRight,
  ShoppingBag,
  Clock,
  CheckCircle,
  Truck,
  XCircle,
  ArrowRight,
  User,
  ExternalLink
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

export default function Orders() {
  const { userOrders, currentUser, loginWithGoogle } = useShop();
  const navigate = useNavigate();

  if (!currentUser) {
    return (
      <div className="min-h-[82vh] py-16 px-4 flex items-center justify-center">
        <div className="max-w-md w-full bg-[#10121A] p-8 rounded-2xl shadow-2xl text-center border border-white/[0.08]">
          <div className="w-16 h-16 bg-gradient-to-br from-rose-500/20 to-amber-500/20 border border-rose-500/30 rounded-2xl flex items-center justify-center mx-auto mb-5 text-amber-400">
            <User className="w-8 h-8" />
          </div>
          <h1 className="text-xl font-serif font-bold text-white mb-2">লগইন প্রয়োজন</h1>
          <p className="text-xs text-zinc-400 mb-6 leading-relaxed">
            আপনার আগের সমস্ত অর্ডারের ইতিহাস ও লাইভ স্ট্যাটাস দেখতে অনুগ্রহ করে লগইন করুন।
          </p>
          <button
            onClick={loginWithGoogle}
            className="w-full bg-gradient-to-r from-rose-600 via-red-600 to-amber-500 hover:brightness-110 text-white font-semibold py-3 rounded-xl transition-all flex items-center justify-center gap-2 text-sm cursor-pointer shadow-lg shadow-rose-950/50"
          >
            <span>Google দিয়ে লগইন করুন</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    const s = status.toLowerCase();
    if (s.includes("সম্পন্ন") || s === "delivered") {
      return "bg-emerald-500/15 text-emerald-300 border-emerald-500/30";
    }
    if (s.includes("বাতিল") || s === "cancelled") {
      return "bg-rose-500/15 text-rose-300 border-rose-500/30";
    }
    if (s.includes("পথে") || s === "shipped") {
      return "bg-sky-500/15 text-sky-300 border-sky-500/30";
    }
    return "bg-amber-500/15 text-amber-300 border-amber-500/30";
  };

  const getStatusIcon = (status: string) => {
    const s = status.toLowerCase();
    if (s.includes("সম্পন্ন") || s === "delivered") return <CheckCircle className="w-3.5 h-3.5" />;
    if (s.includes("বাতিল") || s === "cancelled") return <XCircle className="w-3.5 h-3.5" />;
    if (s.includes("পথে") || s === "shipped") return <Truck className="w-3.5 h-3.5" />;
    return <Clock className="w-3.5 h-3.5" />;
  };

  return (
    <div className="min-h-[82vh] py-10 sm:py-14 px-4">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Profile Header */}
        <div className="bg-[#10121A] p-6 sm:p-7 rounded-2xl border border-white/[0.08] shadow-xl flex flex-col sm:flex-row items-center gap-5">
          <div className="relative">
            {currentUser.photoURL ? (
              <img
                src={currentUser.photoURL}
                alt={currentUser.displayName || ""}
                referrerPolicy="no-referrer"
                className="w-16 h-16 rounded-xl object-cover border border-white/15"
              />
            ) : (
              <div className="w-16 h-16 bg-gradient-to-br from-rose-500/20 to-amber-500/20 rounded-xl flex items-center justify-center text-amber-300 font-serif font-bold text-xl border border-white/15">
                {currentUser.displayName?.[0] || currentUser.email?.[0]}
              </div>
            )}
            <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-emerald-500 border-2 border-[#10121A] rounded-full" />
          </div>

          <div className="flex-1 text-center sm:text-left">
            <h1 className="text-xl font-serif font-bold text-white">
              {currentUser.displayName || "সম্মানিত গ্রাহক"}
            </h1>
            <p className="text-zinc-400 text-xs flex items-center justify-center sm:justify-start gap-1.5 mt-1 font-mono tabular-nums">
              <ShoppingBag className="w-3.5 h-3.5 text-amber-400" />
              মোট অর্ডার সংখ্যা: {userOrders.length} টি
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/order-status"
              className="px-4 py-2.5 bg-white/[0.06] hover:bg-white/[0.12] text-amber-300 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5 border border-white/10"
            >
              <span>আইডি দিয়ে ট্র্যাক করুন</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Orders List */}
        <div className="space-y-4">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-base font-serif font-bold text-white">অর্ডারের ইতিহাস</h2>
            <span className="text-xs text-zinc-500">সর্বশেষ আপডেটকৃত</span>
          </div>

          {userOrders.length === 0 ? (
            <div className="bg-[#10121A] p-10 rounded-2xl text-center border border-white/[0.08] shadow-xl">
              <div className="w-14 h-14 bg-white/[0.05] border border-white/10 rounded-2xl flex items-center justify-center mx-auto mb-3 text-amber-400">
                <ShoppingBag className="w-7 h-7" />
              </div>
              <h3 className="text-base font-serif font-bold text-white mb-1">এখনো কোনো অর্ডার নেই</h3>
              <p className="text-xs text-zinc-400 mb-5 max-w-sm mx-auto leading-relaxed">
                আমাদের প্রিমিয়াম এক্সপোর্ট কোয়ালিটির পোশাক কালেকশন থেকে আপনার পছন্দেরটি বেছে নিন।
              </p>
              <Link
                to="/"
                className="inline-flex items-center gap-2 bg-gradient-to-r from-rose-600 via-red-600 to-amber-500 text-white text-xs font-semibold px-5 py-2.5 rounded-xl hover:brightness-110 transition-all shadow-lg shadow-rose-950/50"
              >
                <span>কালেকশন দেখুন</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {userOrders.map((order, idx) => (
                <motion.div
                  key={order.orderId}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.04 }}
                  onClick={() => navigate(`/order-status?id=${order.orderId}`)}
                  className="bg-[#10121A] hover:bg-[#141724] p-5 rounded-2xl border border-white/[0.08] hover:border-rose-500/40 transition-all cursor-pointer group shadow-lg"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                      <div className="w-11 h-11 bg-white/[0.05] border border-white/10 rounded-xl flex items-center justify-center text-amber-400 group-hover:bg-gradient-to-br group-hover:from-rose-600 group-hover:to-amber-500 group-hover:text-white transition-all">
                        <Package className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <span className="font-semibold text-white text-sm font-mono tabular-nums">
                            অর্ডার #{order.orderId}
                          </span>
                          <span
                            className={`text-[10px] px-2.5 py-0.5 rounded-md border font-semibold flex items-center gap-1 ${getStatusColor(
                              order.statusBengali || order.status
                            )}`}
                          >
                            {getStatusIcon(order.statusBengali || order.status)}
                            {order.statusBengali || order.status}
                          </span>
                        </div>
                        <p className="text-xs text-zinc-400">
                          তারিখ:{" "}
                          {new Date(order.createdAt).toLocaleDateString("bn-BD", {
                            day: "numeric",
                            month: "long",
                            year: "numeric"
                          })}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-5 border-t border-white/[0.06] sm:border-t-0 pt-3 sm:pt-0">
                      <div className="text-right">
                        <p className="text-[10px] text-zinc-500 uppercase tracking-wider">মোট মূল্য</p>
                        <p className="text-base font-serif font-bold text-amber-300 tabular-nums">
                          {order.total}
                        </p>
                      </div>
                      <div className="w-8 h-8 rounded-full bg-white/[0.05] border border-white/10 flex items-center justify-center text-zinc-400 group-hover:bg-rose-600 group-hover:border-rose-500 group-hover:text-white transition-all">
                        <ChevronRight className="w-4 h-4" />
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>

        {/* Redbird Support note */}
        <div className="bg-[#10121A] p-6 rounded-2xl border border-white/[0.08] flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="space-y-1 text-center sm:text-left">
            <h3 className="text-sm font-serif font-bold text-white">
              রেডবার্ড ইন্টারন্যাশনাল কাস্টমার সাপোর্ট
            </h3>
            <p className="text-xs text-zinc-400 max-w-md leading-relaxed">
              অর্ডার বা সাইজ সংক্রান্ত যেকোনো বিষয়ে আমাদের সাথে যোগাযোগ করুন। আমরা ৭ দিনের ফ্রি রিপ্লেসমেন্ট প্রদান করি।
            </p>
          </div>
          <div className="flex gap-2">
            <Link
              to="/"
              className="bg-gradient-to-r from-rose-600 via-red-600 to-amber-500 hover:brightness-110 text-white font-semibold px-5 py-2.5 rounded-xl text-xs transition-all shadow-lg shadow-rose-950/50"
            >
              শপিংয়ে ফিরুন
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
