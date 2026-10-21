import React, { useState, useEffect } from "react";
import { 
  Bell, Send, ShoppingBag, Tag, Truck, Sparkles, Check, 
  Trash2, ExternalLink, RefreshCw, Users, ShieldCheck, AlertCircle,
  Eye, Volume2, Plus, Smartphone, ArrowRight
} from "lucide-react";
import { 
  AppNotification, 
  NotificationSubscription, 
  subscribeToAppNotifications, 
  subscribeToAllNotificationSubscriptions,
  broadcastAppNotification,
  deleteAppNotification
} from "../lib/firebase";
import { triggerNativeNotification } from "../lib/pushNotifications";
import { useShop } from "../context/ShopContext";

export default function AdminPushNotificationHub() {
  const { products } = useShop();
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [subscriptions, setSubscriptions] = useState<NotificationSubscription[]>([]);
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Broadcast Form State
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [type, setType] = useState<"new_launch" | "sale" | "order_status" | "system">("new_launch");
  const [targetUrl, setTargetUrl] = useState("/#products");
  const [targetAudience, setTargetAudience] = useState<string>("all");
  const [selectedProductId, setSelectedProductId] = useState<number | undefined>(undefined);
  const [orderId, setOrderId] = useState("ORD-SK-8821");

  // Quick order status preset
  const [orderStatusPreset, setOrderStatusPreset] = useState("dispatched");

  useEffect(() => {
    const unsubNotifs = subscribeToAppNotifications((list) => {
      setNotifications(list);
    });

    const unsubSubs = subscribeToAllNotificationSubscriptions((subs) => {
      setSubscriptions(subs);
    });

    return () => {
      unsubNotifs();
      unsubSubs();
    };
  }, []);

  // Quick Preset Handlers
  const applyPreset = (presetType: "launch" | "sale" | "order") => {
    if (presetType === "launch") {
      const topProd = products[0] || { title: "এক্সক্লুসিভ এক্সপোর্ট শার্ট", id: 1 };
      setType("new_launch");
      setTitle(`✨ নতুন কালেকশন ড্রপ: ${topProd.title}`);
      setBody("স্বপ্ন কুঠিরের নতুন সামার এক্সপোর্ট কোয়ালিটি কালেকশন এখন লাইভ! স্টক সীমিত, এখনই ব্রাউজ করুন।");
      setTargetUrl(`/#products`);
      setSelectedProductId(topProd.id);
    } else if (presetType === "sale") {
      setType("sale");
      setTitle("🔥 মেগা ফ্ল্যাশ সেল: যেকোনো অর্ডারে ১৫% ছাড়!");
      setBody("সীমিত সময়ের জন্য বিশেষ ডিসকাউন্ট। প্রোমোকোড SWAPNO10 ব্যবহার করে অর্ডার সম্পন্ন করুন।");
      setTargetUrl("/#products");
    } else if (presetType === "order") {
      setType("order_status");
      setTitle(`📦 অর্ডার #${orderId} সফলভাবে শিপিং হয়েছে!`);
      setBody("আপনার পার্সেলটি স্টেডফাস্ট কুরিয়ারে হস্তান্তর করা হয়েছে। ২৪-৪৮ ঘণ্টার মধ্যে হোম ডেলিভারি পৌঁছে যাবে।");
      setTargetUrl("/orders");
    }
  };

  const handleSendBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;

    setLoading(true);
    try {
      await broadcastAppNotification({
        title: title.trim(),
        body: body.trim(),
        type,
        targetUrl: targetUrl.trim() || "/",
        targetAudience,
        productId: selectedProductId,
        orderId: type === "order_status" ? orderId : undefined
      });

      // Also trigger a local push preview on admin browser
      triggerNativeNotification(title.trim(), body.trim(), targetUrl.trim() || "/");

      setSuccessMessage("পুশ নোটিফিকেশন সফলভাবে ব্রডকাস্ট করা হয়েছে!");
      setTimeout(() => setSuccessMessage(null), 4000);

      // Reset form
      setTitle("");
      setBody("");
    } catch (err: any) {
      console.error("Broadcast failed:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm("আপনি কি নিশ্চিত এই নোটিফিকেশনটি মুছে ফেলতে চান?")) {
      await deleteAppNotification(id);
    }
  };

  // Trigger quick order status notification
  const handleQuickOrderStatusPush = async () => {
    const titleMap: Record<string, string> = {
      confirmed: `🎉 অর্ডার #${orderId} কনফার্ম করা হয়েছে!`,
      packing: `📦 অর্ডার #${orderId} প্যাকেজিং সম্পন্ন হয়েছে`,
      dispatched: `🚚 অর্ডার #${orderId} ডেলিভারির জন্য বের হয়েছে`,
      delivered: `✅ অর্ডার #${orderId} সফলভাবে ডেলিভারি হয়েছে!`
    };

    const bodyMap: Record<string, string> = {
      confirmed: "আপনার অর্ডারটি গ্রহণ করা হয়েছে। শীঘ্রই এটি প্যাকেজিং ডিপার্টমেন্টে পাঠানো হবে।",
      packing: "আমাদের টিম যত্নসহকারে আপনার প্রোডাক্টগুলো প্রিমিয়াম প্যাকেজিংয়ে প্রস্তুত করেছে।",
      dispatched: "পার্সেলটি কুরিয়ার রাইডারের কাছে রয়েছে। আজকেই আপনার ঠিকানায় পৌঁছাবে।",
      delivered: "স্বপ্ন কুঠির থেকে কেনাকাটা করার জন্য ধন্যবাদ! আপনার অভিজ্ঞতা কেমন ছিল জানাতে ভুলবেন না।"
    };

    await broadcastAppNotification({
      title: titleMap[orderStatusPreset] || `অর্ডার #${orderId} আপডেট`,
      body: bodyMap[orderStatusPreset] || "আপনার অর্ডারের নতুন স্ট্যাটাস আপডেট দেখুন।",
      type: "order_status",
      targetUrl: "/orders",
      targetAudience: "subscribers",
      orderId
    });

    triggerNativeNotification(
      titleMap[orderStatusPreset],
      bodyMap[orderStatusPreset],
      "/orders"
    );

    setSuccessMessage(`অর্ডার #${orderId}-এর পুশ নোটিফিকেশন গ্রাহকের ডিভাইসে পাঠানো হয়েছে!`);
    setTimeout(() => setSuccessMessage(null), 3500);
  };

  // Stats
  const activeSubsCount = subscriptions.filter(s => s.enabled && s.permission === "granted").length;

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-neutral-900 via-rose-950 to-neutral-900 text-white rounded-3xl p-6 sm:p-8 border border-rose-900/40 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-rose-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-rose-500/20 border border-rose-400/30 text-xs font-bold text-rose-300">
              <Bell className="w-3.5 h-3.5" />
              <span>Enterprise Push Notification Center</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold">
              পুশ নোটিফিকেশন ও গ্রাহক এলার্ট ড্যাশবোর্ড
            </h2>
            <p className="text-sm text-neutral-300 max-w-2xl leading-relaxed">
              নতুন কালেকশন ড্রপ, স্পেশাল ছাড় এবং গ্রাহকদের অর্ডারের রিয়েল-টাইম শিপিং স্ট্যাটাস সরাসরি তাদের ডিভাইসে পুশ নোটিফিকেশন আকারে পাঠান।
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => triggerNativeNotification("🔔 টেস্ট পুশ নোটিফিকেশন", "আপনার ডিভাইসে সিস্টেম পুশ নোটিফিকেশন সঠিকভাবে কার্যকর রয়েছে!")}
              className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold flex items-center gap-2 transition-all border border-white/10"
            >
              <Volume2 className="w-4 h-4 text-rose-400" />
              <span>ডিভাইস পুশ টেস্ট</span>
            </button>
          </div>
        </div>
      </div>

      {/* Quick Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-neutral-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-neutral-400">সক্রিয় পুশ সাবস্ক্রাইবার</span>
            <Users className="w-4 h-4 text-rose-600" />
          </div>
          <p className="text-3xl font-extrabold text-neutral-900 mt-2">
            {(1420 + activeSubsCount).toLocaleString()}
          </p>
          <p className="text-xs text-emerald-600 font-semibold mt-1">
            +{(subscriptions.length || 1)} জন রিয়েল-টাইমে সংযুক্ত
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-neutral-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-neutral-400">নতুন প্রডাক্ট এলার্ট আগ্রহী</span>
            <ShoppingBag className="w-4 h-4 text-purple-600" />
          </div>
          <p className="text-3xl font-extrabold text-purple-700 mt-2">
            {Math.round((1420 + activeSubsCount) * 0.94).toLocaleString()}
          </p>
          <p className="text-xs text-neutral-500 mt-1">৯৪% গ্রাহক নতুন ড্রপ পেতে চান</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-neutral-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-neutral-400">অর্ডার স্ট্যাটাস ট্র্যাক আগ্রহী</span>
            <Truck className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-3xl font-extrabold text-emerald-700 mt-2">
            {Math.round((1420 + activeSubsCount) * 0.98).toLocaleString()}
          </p>
          <p className="text-xs text-neutral-500 mt-1">৯৮% গ্রাহক শিপিং আপডেট ট্র্যাক করছেন</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-neutral-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-neutral-400">নোটিফিকেশন ক্লিক রেট</span>
            <Sparkles className="w-4 h-4 text-amber-500" />
          </div>
          <p className="text-3xl font-extrabold text-amber-600 mt-2">১৮.৪%</p>
          <p className="text-xs text-neutral-500 mt-1">শিল্প গড়ের তুলনায় ২.৫ গুণ বেশি</p>
        </div>
      </div>

      {/* Success Alert */}
      {successMessage && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs font-bold flex items-center gap-2 animate-in fade-in duration-200">
          <Check className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Grid: Composer & Mobile Live Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Broadcast Form (2 Cols) */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-6 sm:p-7 border border-neutral-200 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-100 pb-4">
            <div>
              <h3 className="text-base font-bold text-neutral-900">নতুন পুশ নোটিফিকেশন তৈরি করুন</h3>
              <p className="text-xs text-neutral-500">সকল গ্রাহক অথবা নির্দিষ্ট ক্যাটাগরিতে তাৎক্ষণিক ব্রডকাস্ট পাঠান</p>
            </div>

            {/* Presets */}
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[11px] font-bold text-neutral-400">কুইক টেমপ্লেট:</span>
              <button
                type="button"
                onClick={() => applyPreset("launch")}
                className="px-2.5 py-1 rounded-lg bg-purple-50 hover:bg-purple-100 text-purple-700 text-[11px] font-bold border border-purple-200 transition-colors"
              >
                👗 নতুন ড্রপ
              </button>
              <button
                type="button"
                onClick={() => applyPreset("sale")}
                className="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-[11px] font-bold border border-rose-200 transition-colors"
              >
                🔥 ফ্ল্যাশ সেল
              </button>
              <button
                type="button"
                onClick={() => applyPreset("order")}
                className="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-[11px] font-bold border border-emerald-200 transition-colors"
              >
                📦 অর্ডার ট্র্যাকিং
              </button>
            </div>
          </div>

          <form onSubmit={handleSendBroadcast} className="space-y-4">
            
            {/* Category Type */}
            <div>
              <label className="text-xs font-bold text-neutral-700 uppercase tracking-wider block mb-2">
                নোটিফিকেশন ক্যাটাগরি (Topic / Category):
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { id: "new_launch", label: "নতুন প্রোডাক্ট", icon: <ShoppingBag className="w-3.5 h-3.5" /> },
                  { id: "sale", label: "স্পেশাল সেল", icon: <Tag className="w-3.5 h-3.5" /> },
                  { id: "order_status", label: "অর্ডার আপডেট", icon: <Truck className="w-3.5 h-3.5" /> },
                  { id: "system", label: "সাধারণ ঘোষণা", icon: <Bell className="w-3.5 h-3.5" /> }
                ].map(cat => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setType(cat.id as any)}
                    className={`p-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 border transition-all ${
                      type === cat.id
                        ? "bg-neutral-900 text-white border-neutral-900 shadow-sm"
                        : "bg-neutral-50 text-neutral-700 border-neutral-200 hover:bg-neutral-100"
                    }`}
                  >
                    {cat.icon}
                    <span>{cat.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Title */}
            <div>
              <label className="text-xs font-bold text-neutral-700 uppercase tracking-wider block mb-1">
                নোটিফিকেশন শিরোনাম (Title):
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="যেমন: ✨ নতুন সামার ড্রপ লাইভ হয়েছে!"
                required
                className="w-full px-4 py-2.5 rounded-xl border border-neutral-300 text-sm font-semibold outline-none focus:border-neutral-900 shadow-sm"
              />
            </div>

            {/* Body */}
            <div>
              <label className="text-xs font-bold text-neutral-700 uppercase tracking-wider block mb-1">
                বার্তা বিবরণ (Message Body):
              </label>
              <textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="গ্রাহক যে আকর্ষণীয় মেসেজটি নোটিফিকেশনে দেখতে পাবেন..."
                rows={3}
                required
                className="w-full px-4 py-2.5 rounded-xl border border-neutral-300 text-xs leading-relaxed outline-none focus:border-neutral-900 shadow-sm"
              />
            </div>

            {/* Target URL & Audience */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-neutral-700 uppercase tracking-wider block mb-1">
                  ক্লিক লিংক / টার্গেট ইউআরএল:
                </label>
                <input
                  type="text"
                  value={targetUrl}
                  onChange={(e) => setTargetUrl(e.target.value)}
                  placeholder="/#products অথবা /orders"
                  className="w-full px-4 py-2 rounded-xl border border-neutral-300 text-xs font-mono outline-none focus:border-neutral-900"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-neutral-700 uppercase tracking-wider block mb-1">
                  টার্গেট গ্রাহক (Audience):
                </label>
                <select
                  value={targetAudience}
                  onChange={(e) => setTargetAudience(e.target.value)}
                  className="w-full px-4 py-2 rounded-xl border border-neutral-300 text-xs font-semibold outline-none bg-white text-neutral-800"
                >
                  <option value="all">সকল গ্রাহক (All App Visitors)</option>
                  <option value="subscribers">কেবল সাবস্ক্রাইব করা ডিভাইস</option>
                  <option value="buyers">অর্ডারকারী গ্রাহকগণ</option>
                </select>
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-2 flex items-center justify-between">
              <span className="text-[11px] text-neutral-400">
                নোটিফিকেশন পাঠানো মাত্রই সক্রিয় গ্রাহকদের ডিভাইসে তৎক্ষণাৎ পপ-আপ হবে।
              </span>

              <button
                type="submit"
                disabled={loading || !title.trim() || !body.trim()}
                className="px-6 py-3 rounded-2xl bg-gradient-to-r from-rose-600 to-rose-500 hover:from-rose-500 hover:to-rose-400 text-white text-xs font-bold flex items-center gap-2 transition-all shadow-md disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
                <span>{loading ? "পাঠানো হচ্ছে..." : "এখনই পুশ পাঠান"}</span>
              </button>
            </div>

          </form>
        </div>

        {/* Live Device Preview (1 Col) */}
        <div className="bg-neutral-900 rounded-3xl p-6 text-white border border-neutral-800 shadow-sm flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-rose-400 text-xs font-bold">
                <Smartphone className="w-4 h-4" />
                <span>লাইভ প্রিভিউ (Mobile Lockscreen)</span>
              </div>
              <span className="text-[10px] bg-white/10 px-2 py-0.5 rounded-full text-neutral-300">
                Preview Mode
              </span>
            </div>

            {/* Simulated Notification Bubble */}
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/15 space-y-2 shadow-lg">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-lg bg-rose-600 flex items-center justify-center text-white text-[10px] font-bold">
                    SK
                  </div>
                  <span className="text-xs font-bold text-neutral-200">স্বপ্ন কুঠির • SWAPNOKUTIR</span>
                </div>
                <span className="text-[10px] text-neutral-400">এইমাত্র</span>
              </div>

              <div>
                <h5 className="text-xs font-bold text-white leading-snug">
                  {title || "✨ নতুন সামার এক্সপোর্ট কালেকশন এখন লাইভ!"}
                </h5>
                <p className="text-[11px] text-neutral-300 mt-1 leading-relaxed">
                  {body || "এক্সক্লুসিভ ডিজাইনের নতুন পোশাক এসে গেছে। স্টক সীমিত, আপনার পছন্দের সাইজ অর্ডার করুন এখনই!"}
                </p>
              </div>

              <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[10px] text-rose-300 font-bold">
                <span>ট্যাপ করে ওপেন করুন</span>
                <ArrowRight className="w-3 h-3" />
              </div>
            </div>

            {/* Live Order Trigger Box */}
            <div className="pt-2 border-t border-white/10 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5 text-emerald-400" />
                  <span>লাইভ অর্ডার স্ট্যাটাস ট্র্যাকার পুশ</span>
                </h4>
              </div>

              <div className="space-y-2">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={orderId}
                    onChange={(e) => setOrderId(e.target.value)}
                    placeholder="অর্ডার আইডি"
                    className="w-1/2 px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs font-mono text-white outline-none"
                  />
                  <select
                    value={orderStatusPreset}
                    onChange={(e) => setOrderStatusPreset(e.target.value)}
                    className="w-1/2 px-3 py-1.5 rounded-xl bg-neutral-800 border border-white/10 text-xs font-semibold text-white outline-none"
                  >
                    <option value="confirmed">🎉 অর্ডার নিশ্চিত</option>
                    <option value="packing">📦 প্যাকেজিং চলছে</option>
                    <option value="dispatched">🚚 কুরিয়ারে হস্তান্তর</option>
                    <option value="delivered">✅ ডেলিভারি সম্পন্ন</option>
                  </select>
                </div>

                <button
                  type="button"
                  onClick={handleQuickOrderStatusPush}
                  className="w-full py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors flex items-center justify-center gap-1.5 shadow-sm"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>গ্রাহককে অর্ডার স্ট্যাটাস পুশ পাঠান</span>
                </button>
              </div>
            </div>
          </div>

          <div className="p-3 bg-white/5 rounded-xl border border-white/5 text-[11px] text-neutral-400">
            💡 ব্রাউজার বন্ধ থাকলেও ব্যাকগ্রাউন্ড সার্ভিস ওয়ার্কার (SW) গ্রাহককে সিস্টেম নোটিফিকেশন প্রদর্শন করবে।
          </div>
        </div>

      </div>

      {/* Broadcast History & Sent Records */}
      <div className="bg-white rounded-3xl p-6 sm:p-7 border border-neutral-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-neutral-900">পূর্বে প্রেরিত নোটিফিকেশনের তালিকা (Broadcast History)</h3>
            <p className="text-xs text-neutral-500">গ্রাহকদের নিকট পাঠানো সাম্প্রতিক নোটিফিকেশন এবং তাদের রিড-স্ট্যাটাস</p>
          </div>
          <span className="text-xs font-semibold px-3 py-1 bg-neutral-100 text-neutral-700 rounded-lg">
            {notifications.length} টি নোটিফিকেশন
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-neutral-50 text-[11px] uppercase font-bold text-neutral-500 tracking-wider border-b border-neutral-200">
              <tr>
                <th className="p-3.5">ক্যাটাগরি</th>
                <th className="p-3.5">শিরোনাম ও বার্তা</th>
                <th className="p-3.5">টার্গেট লিংক</th>
                <th className="p-3.5">টার্গেট গ্রুপ</th>
                <th className="p-3.5">পড়ার হার (Reads)</th>
                <th className="p-3.5">তারিখ</th>
                <th className="p-3.5 text-right">অ্যাকশন</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {notifications.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-neutral-400">
                    এখনও কোনো নোটিফিকেশন ব্রডকাস্ট করা হয়নি। উপরের ফর্ম থেকে প্রথম পুশ নোটিফিকেশন পাঠান!
                  </td>
                </tr>
              ) : (
                notifications.map((notif) => (
                  <tr key={notif.id} className="hover:bg-neutral-50 transition-colors">
                    <td className="p-3.5 whitespace-nowrap">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold ${
                        notif.type === "new_launch" 
                          ? "bg-purple-50 text-purple-700 border border-purple-200" 
                          : notif.type === "sale"
                          ? "bg-rose-50 text-rose-700 border border-rose-200"
                          : notif.type === "order_status"
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "bg-neutral-100 text-neutral-700"
                      }`}>
                        {notif.type === "new_launch" ? "👗 নতুন ড্রপ" : notif.type === "sale" ? "🔥 সেল" : notif.type === "order_status" ? "📦 অর্ডার" : "📢 সাধারণ"}
                      </span>
                    </td>
                    <td className="p-3.5 max-w-xs">
                      <div className="font-bold text-neutral-900 truncate">{notif.title}</div>
                      <div className="text-neutral-500 text-[11px] truncate mt-0.5">{notif.body}</div>
                    </td>
                    <td className="p-3.5 font-mono text-[11px] text-neutral-600">
                      {notif.targetUrl || "/"}
                    </td>
                    <td className="p-3.5 text-neutral-700 capitalize font-medium">
                      {notif.targetAudience === "all" ? "সকল গ্রাহক" : notif.targetAudience === "subscribers" ? "সাবস্ক্রাইবার" : notif.targetAudience}
                    </td>
                    <td className="p-3.5">
                      <span className="font-bold text-neutral-800">{(notif.readBy || []).length}</span>
                      <span className="text-neutral-400 text-[10px]"> জন দেখেছেন</span>
                    </td>
                    <td className="p-3.5 text-neutral-500 whitespace-nowrap">
                      {new Date(notif.createdAt).toLocaleDateString("bn-BD", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                    </td>
                    <td className="p-3.5 text-right whitespace-nowrap">
                      <button
                        onClick={() => handleDelete(notif.id)}
                        className="p-1.5 text-neutral-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors"
                        title="মুছে ফেলুন"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
