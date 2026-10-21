import React, { useState, useEffect } from "react";
import { 
  Bell, Send, Sparkles, Flame, Truck, Users, CheckCircle2, 
  Trash2, ExternalLink, RefreshCw, Smartphone, Eye, AlertCircle
} from "lucide-react";
import { 
  AppNotification, 
  NotificationSubscription,
  subscribeToAllNotificationSubscriptions,
  subscribeToAppNotifications,
  broadcastAppNotification,
  deleteAppNotification
} from "../lib/firebase";
import { useNotifications } from "../context/NotificationContext";

export default function NotificationBroadcaster() {
  const { triggerTestPush } = useNotifications();
  const [subscribers, setSubscribers] = useState<NotificationSubscription[]>([]);
  const [sentNotifications, setSentNotifications] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  // Form State
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [type, setType] = useState<"new_launch" | "sale" | "order_status" | "system">("new_launch");
  const [targetUrl, setTargetUrl] = useState("/#products");

  useEffect(() => {
    const unsubSubs = subscribeToAllNotificationSubscriptions((list) => {
      setSubscribers(list);
    });

    const unsubNotifs = subscribeToAppNotifications((list) => {
      setSentNotifications(list);
    });

    return () => {
      unsubSubs();
      unsubNotifs();
    };
  }, []);

  const handleQuickTemplate = (templateType: "launch" | "sale" | "order") => {
    if (templateType === "launch") {
      setType("new_launch");
      setTitle("✨ নতুন এক্সক্লুসিভ জামদানি ও কটন কালেকশন লঞ্চ!");
      setBody("স্বপ্ন কুঠিরের নতুন প্রিমিয়াম সামার কালেকশন এখন লাইভ। ১০০% পিওর ফেব্রিক ও আকর্ষনীয় ডিজাইনের নতুন শাড়ি দেখতে এখনই ভিজিট করুন।");
      setTargetUrl("/#products");
    } else if (templateType === "sale") {
      setType("sale");
      setTitle("🔥 মেগা ফ্ল্যাশ সেল: সকল পোশাকে ৩০% পর্যন্ত বিশেষ ছাড়!");
      setBody("সীমিত সময়ের জন্য বিশেষ ছাড় চলছে। চেকআউটে SWAPNO10 প্রোমো কোড ব্যবহার করে অতিরিক্ত ডিসকাউন্ট বুঝে নিন।");
      setTargetUrl("/#products");
    } else if (templateType === "order") {
      setType("order_status");
      setTitle("🚚 ২৪ ঘণ্টায় সুপার ফাস্ট এক্সপ্রেস ডেলিভারি সক্রিয়!");
      setBody("আপনার পছন্দের পোশাক অর্ডার করুন এখনই—ঢাকা সিটিতে ২৪ ঘণ্টায় এবং সারাদেশে ২-৩ দিনের মধ্যে হোম ডেলিভারি নিশ্চিত।");
      setTargetUrl("/#voice-stylist");
    }
  };

  const handleBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;

    setLoading(true);
    setSuccessMessage("");

    try {
      await broadcastAppNotification({
        title: title.trim(),
        body: body.trim(),
        type,
        targetUrl: targetUrl.trim() || "/#products",
        targetAudience: "all"
      });

      setSuccessMessage("✓ পুশ নোটিফিকেশন সফলভাবে সকল গ্রাহকদের কাছে ব্রডকাস্ট করা হয়েছে!");
      setTitle("");
      setBody("");
      setTimeout(() => setSuccessMessage(""), 4000);
    } catch (err: any) {
      alert("ব্রডকাস্ট ব্যর্থ হয়েছে: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  // Metrics
  const activeSubsCount = subscribers.filter(s => s.enabled && s.permission === "granted").length;
  const launchSubscribersCount = subscribers.filter(s => s.topics?.newLaunches).length;
  const promoSubscribersCount = subscribers.filter(s => s.topics?.promotions).length;
  const orderSubscribersCount = subscribers.filter(s => s.topics?.orderUpdates).length;

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-neutral-900 via-rose-950 to-neutral-900 text-white rounded-3xl p-6 sm:p-8 border border-rose-800/40 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-rose-600/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-rose-500/20 border border-rose-400/30 text-xs font-bold text-rose-300">
              <Bell className="w-3.5 h-3.5" />
              <span>Web Push & Customer Engagement Center</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold">
              পুশ নোটিফিকেশন ব্রডকাস্ট ও ট্র্যাকিং প্যানেল
            </h2>
            <p className="text-sm text-neutral-300 max-w-2xl leading-relaxed">
              গ্রাহকদের ডিভাইসে সরাসরি নতুন প্রোডাক্ট লঞ্চ, মেগা সেল, প্রোমো কোড ও অর্ডারের আপডেট পাঠাতে তাৎক্ষণিক ব্রডকাস্ট তৈরি করুন।
            </p>
          </div>

          <button
            onClick={triggerTestPush}
            className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold flex items-center gap-2 transition-all border border-white/20 self-start md:self-auto"
          >
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span>অ্যাডমিন টেস্ট পুশ</span>
          </button>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="bg-white p-5 rounded-2xl border border-neutral-200 shadow-xs">
          <div className="w-8 h-8 rounded-xl bg-neutral-100 text-neutral-800 flex items-center justify-center mb-3">
            <Users className="w-4 h-4" />
          </div>
          <div className="text-2xl font-bold text-neutral-900">{Math.max(activeSubsCount, 1)}</div>
          <div className="text-xs text-neutral-500 font-medium mt-1">সক্রিয় পুশ সাবস্ক্রাইবার ডিভাইস</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-neutral-200 shadow-xs">
          <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-3">
            <Sparkles className="w-4 h-4" />
          </div>
          <div className="text-2xl font-bold text-neutral-900">{Math.max(launchSubscribersCount, 1)}</div>
          <div className="text-xs text-neutral-500 font-medium mt-1">নতুন কালেকশন অ্যালার্ট সাবস্ক্রাইবার</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-neutral-200 shadow-xs">
          <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center mb-3">
            <Flame className="w-4 h-4" />
          </div>
          <div className="text-2xl font-bold text-neutral-900">{Math.max(promoSubscribersCount, 1)}</div>
          <div className="text-xs text-neutral-500 font-medium mt-1">মেগা সেল ও অফার সাবস্ক্রাইবার</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-neutral-200 shadow-xs">
          <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3">
            <Truck className="w-4 h-4" />
          </div>
          <div className="text-2xl font-bold text-neutral-900">{Math.max(orderSubscribersCount, 1)}</div>
          <div className="text-xs text-neutral-500 font-medium mt-1">অর্ডার আপডেট অ্যালার্ট সাবস্ক্রাইবার</div>
        </div>

      </div>

      {/* Main Broadcast Studio: Composer & Live Device Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Composer Form */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border border-neutral-200 shadow-xs space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-neutral-900 flex items-center gap-2">
              <Send className="w-5 h-5 text-red-600" />
              <span>নতুন পুশ নোটিফিকেশন ব্রডকাস্ট কম্পোজার</span>
            </h3>
          </div>

          {/* 1-Click Quick Templates */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-neutral-500 uppercase tracking-wider block">
              দ্রুত রেডি টেমপ্লেট নির্বাচন করুন (১-ক্লিক):
            </label>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => handleQuickTemplate("launch")}
                className="px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold transition-all flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>নতুন পোশাক লঞ্চ</span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickTemplate("sale")}
                className="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold transition-all flex items-center gap-1.5"
              >
                <Flame className="w-3.5 h-3.5" />
                <span>মেগা ফ্ল্যাশ সেল (৩০% ছাড়)</span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickTemplate("order")}
                className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-bold transition-all flex items-center gap-1.5"
              >
                <Truck className="w-3.5 h-3.5" />
                <span>২৪ ঘণ্টায় ডেলিভারি নোটিশ</span>
              </button>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleBroadcast} className="space-y-4">
            {/* Category Select */}
            <div>
              <label className="text-xs font-bold text-neutral-700 uppercase tracking-wider block mb-1.5">
                নোটিফিকেশন ক্যাটাগরি:
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <button
                  type="button"
                  onClick={() => setType("new_launch")}
                  className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all border ${
                    type === "new_launch" 
                      ? "bg-indigo-600 text-white border-indigo-600 shadow-xs" 
                      : "bg-white text-neutral-700 border-neutral-200 hover:bg-neutral-50"
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>নতুন লঞ্চ</span>
                </button>

                <button
                  type="button"
                  onClick={() => setType("sale")}
                  className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all border ${
                    type === "sale" 
                      ? "bg-rose-600 text-white border-rose-600 shadow-xs" 
                      : "bg-white text-neutral-700 border-neutral-200 hover:bg-neutral-50"
                  }`}
                >
                  <Flame className="w-3.5 h-3.5" />
                  <span>মেগা সেল</span>
                </button>

                <button
                  type="button"
                  onClick={() => setType("order_status")}
                  className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all border ${
                    type === "order_status" 
                      ? "bg-emerald-600 text-white border-emerald-600 shadow-xs" 
                      : "bg-white text-neutral-700 border-neutral-200 hover:bg-neutral-50"
                  }`}
                >
                  <Truck className="w-3.5 h-3.5" />
                  <span>অর্ডার ট্র্যাকিং</span>
                </button>

                <button
                  type="button"
                  onClick={() => setType("system")}
                  className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all border ${
                    type === "system" 
                      ? "bg-amber-600 text-white border-amber-600 shadow-xs" 
                      : "bg-white text-neutral-700 border-neutral-200 hover:bg-neutral-50"
                  }`}
                >
                  <Bell className="w-3.5 h-3.5" />
                  <span>সিস্টেম নোটিশ</span>
                </button>
              </div>
            </div>

            {/* Title */}
            <div>
              <label className="text-xs font-bold text-neutral-700 uppercase tracking-wider block mb-1.5">
                নোটিফিকেশন শিরোনাম (Title):
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="যেমন: ✨ নতুন সামার সিল্ক কালেকশন ২০২৬ লঞ্চ হয়েছে!"
                maxLength={100}
                required
                className="w-full px-4 py-2.5 rounded-xl border border-neutral-300 text-sm font-medium focus:border-red-600 outline-none shadow-xs"
              />
            </div>

            {/* Body */}
            <div>
              <label className="text-xs font-bold text-neutral-700 uppercase tracking-wider block mb-1.5">
                বিস্তারিত বার্তা (Body Message):
              </label>
              <textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="গ্রাহক তার স্ক্রিনে যে বিস্তারিত বার্তাটি দেখতে পাবেন..."
                rows={3}
                maxLength={300}
                required
                className="w-full px-4 py-2.5 rounded-xl border border-neutral-300 text-sm font-medium focus:border-red-600 outline-none shadow-xs resize-none"
              />
            </div>

            {/* Target URL */}
            <div>
              <label className="text-xs font-bold text-neutral-700 uppercase tracking-wider block mb-1.5">
                ক্লিক করলে যে লিংকে যাবে (Action Target URL):
              </label>
              <input
                type="text"
                value={targetUrl}
                onChange={(e) => setTargetUrl(e.target.value)}
                placeholder="/#products অথবা /trial"
                className="w-full px-4 py-2.5 rounded-xl border border-neutral-300 text-xs font-mono focus:border-red-600 outline-none shadow-xs"
              />
            </div>

            {/* Success Alert */}
            {successMessage && (
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs font-bold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{successMessage}</span>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading || !title.trim() || !body.trim()}
              className="w-full py-3.5 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-bold text-sm transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>ব্রডকাস্ট পাঠানো হচ্ছে...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>এখনই পুশ নোটিফিকেশন ব্রডকাস্ট করুন</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Live Device Preview Box */}
        <div className="lg:col-span-5 bg-neutral-900 rounded-3xl p-6 sm:p-8 text-white border border-white/10 shadow-xl flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-2">
                <Smartphone className="w-5 h-5 text-amber-300" />
                <h4 className="text-sm font-bold uppercase tracking-wider">রিয়েল-টাইম প্রিভিউ (Live Device View)</h4>
              </div>
              <span className="text-[10px] bg-white/10 px-2 py-0.5 rounded-full text-neutral-300">Android &amp; Desktop</span>
            </div>

            <p className="text-xs text-neutral-400">
              গ্রাহকের ফোন বা কম্পিউটারে নোটিফিকেশনটি দেখতে ঠিক এরকম লাগবে:
            </p>

            {/* Native OS Push Notification Simulation Card */}
            <div className="p-4 rounded-2xl bg-neutral-800/90 border border-white/15 shadow-2xl backdrop-blur-md space-y-2.5">
              <div className="flex items-center justify-between text-[11px] text-neutral-400">
                <div className="flex items-center gap-1.5">
                  <div className="w-4 h-4 rounded bg-red-600 flex items-center justify-center text-[9px] font-bold text-white">
                    S
                  </div>
                  <span className="font-semibold text-neutral-200">SWAPNOKUTIR • Chrome</span>
                </div>
                <span>এইমাত্র</span>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-neutral-700 shrink-0 overflow-hidden border border-white/10 flex items-center justify-center">
                  <img 
                    src="https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=100&auto=format&fit=crop&q=80" 
                    alt="Logo" 
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <h5 className="text-xs font-bold text-white leading-tight truncate">
                    {title.trim() || "✨ নতুন প্রিমিয়াম কটন ও সিল্ক কালেকশন"}
                  </h5>
                  <p className="text-[11px] text-neutral-300 mt-1 leading-snug line-clamp-2">
                    {body.trim() || "স্বপ্ন কুঠিরের নতুন সামার কালেকশন এখন লাইভ! আকর্ষণীয় ডিজাইন ও ১০০% পিওর ফেব্রিক দেখতে ক্লিক করুন।"}
                  </p>
                </div>
              </div>

              <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[10px] text-neutral-400">
                <span className="font-mono truncate max-w-[200px]">{targetUrl || "/#products"}</span>
                <span className="text-red-400 font-bold flex items-center gap-1">
                  ভিউ করুন <ExternalLink className="w-3 h-3" />
                </span>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-2 text-xs text-neutral-300">
            <div className="flex items-center gap-1.5 font-bold text-amber-300 text-xs">
              <Sparkles className="w-4 h-4" />
              <span>স্মার্ট অডিয়েন্স ফিল্টারিং</span>
            </div>
            <p className="text-[11px] text-neutral-400 leading-relaxed">
              সিস্টেম স্বয়ংক্রিয়ভাবে গ্রাহকের পছন্দের বিষয় (Topic Preferences) যাচাই করে। যে গ্রাহক যে বিষয়ে আগ্রহী, শুধু তার কাছেই নির্দিষ্ট পুশ নোটিফিকেশন পৌঁছে যায়।
            </p>
          </div>
        </div>

      </div>

      {/* Sent Notifications History */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-neutral-200 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-neutral-900">পূর্বে প্রেরিত নোটিফিকেশন ইতিহাস</h3>
            <p className="text-xs text-neutral-500">ব্রডকাস্ট ও ট্রানজেকশনাল নোটিফিকেশন লগ</p>
          </div>
          <span className="text-xs font-bold text-neutral-500 bg-neutral-100 px-3 py-1 rounded-full">
            মোট প্রেরিত: {sentNotifications.length}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-neutral-50 text-neutral-500 uppercase font-semibold border-b border-neutral-200">
              <tr>
                <th className="p-3">টাইপ</th>
                <th className="p-3">শিরোনাম</th>
                <th className="p-3">বার্তা</th>
                <th className="p-3">টার্গেট লিংক</th>
                <th className="p-3">তারিখ ও সময়</th>
                <th className="p-3 text-right">অ্যাকশন</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {sentNotifications.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-neutral-400">
                    এখনও কোনো নোটিফিকেশন ব্রডকাস্ট করা হয়নি।
                  </td>
                </tr>
              ) : (
                sentNotifications.slice(0, 10).map((notif) => (
                  <tr key={notif.id} className="hover:bg-neutral-50 transition-colors">
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        notif.type === "new_launch" 
                          ? "bg-indigo-50 text-indigo-700" 
                          : notif.type === "sale" 
                          ? "bg-rose-50 text-rose-700" 
                          : notif.type === "order_status"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-amber-50 text-amber-700"
                      }`}>
                        {notif.type}
                      </span>
                    </td>
                    <td className="p-3 font-bold text-neutral-900 max-w-xs truncate">{notif.title}</td>
                    <td className="p-3 text-neutral-600 max-w-sm truncate">{notif.body}</td>
                    <td className="p-3 font-mono text-neutral-500">{notif.targetUrl || "/"}</td>
                    <td className="p-3 text-neutral-400 whitespace-nowrap">
                      {new Date(notif.createdAt).toLocaleString("bn-BD")}
                    </td>
                    <td className="p-3 text-right">
                      <button
                        onClick={() => deleteAppNotification(notif.id)}
                        className="p-1.5 text-neutral-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="মুছুন"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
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
