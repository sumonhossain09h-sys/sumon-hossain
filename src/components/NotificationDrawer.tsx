import React, { useState } from "react";
import {
  Bell, X, CheckCheck, Trash2, Sparkles, Flame, Truck,
  Settings, Volume2, ShieldCheck, Check,
  AlertCircle, ChevronRight, Inbox, Clock
} from "lucide-react";
import { useNotifications } from "../context/NotificationContext";
import { useNavigate } from "react-router-dom";

export default function NotificationDrawer() {
  const {
    isDrawerOpen,
    setIsDrawerOpen,
    notifications,
    unreadCount,
    permission,
    isSubscribed,
    topics,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    updateTopicPreference,
    toggleAllNotifications,
    triggerTestPush,
    requestPermissionAndSubscribe
  } = useNotifications();

  const [activeTab, setActiveTab] = useState<"inbox" | "settings">("inbox");
  const [filterType, setFilterType] = useState<"all" | "new_launch" | "sale" | "order_status">("all");
  const [testSent, setTestSent] = useState(false);
  const navigate = useNavigate();

  if (!isDrawerOpen) return null;

  const filteredNotifications = notifications.filter((n) => {
    if (filterType === "all") return true;
    return n.type === filterType;
  });

  const handleActionClick = (notif: any) => {
    markAsRead(notif.id);
    setIsDrawerOpen(false);
    if (notif.targetUrl) {
      if (notif.targetUrl.startsWith("/#")) {
        window.location.hash = notif.targetUrl.replace("/#", "");
      } else {
        navigate(notif.targetUrl);
      }
    }
  };

  const handleTestClick = async () => {
    await triggerTestPush();
    setTestSent(true);
    setTimeout(() => setTestSent(false), 3000);
  };

  const formatTimeAgo = (isoString: string) => {
    try {
      const diff = Date.now() - new Date(isoString).getTime();
      const mins = Math.floor(diff / 60000);
      if (mins < 1) return "এইমাত্র";
      if (mins < 60) return `${mins} মিনিট আগে`;
      const hours = Math.floor(mins / 60);
      if (hours < 24) return `${hours} ঘণ্টা আগে`;
      const days = Math.floor(hours / 24);
      return `${days} দিন আগে`;
    } catch {
      return "কিছুক্ষণ আগে";
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden animate-in fade-in duration-200">
      {/* Backdrop */}
      <div
        onClick={() => setIsDrawerOpen(false)}
        className="absolute inset-0 bg-black/75 backdrop-blur-sm transition-opacity"
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-[#0D0F16] text-zinc-100 shadow-2xl flex flex-col border-l border-white/10">
          {/* Header */}
          <div className="px-6 py-5 border-b border-white/[0.08] flex items-center justify-between bg-[#090B11]">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-rose-500/20 to-amber-500/20 border border-rose-500/30 flex items-center justify-center text-amber-400">
                  <Bell className="w-5 h-5" />
                </div>
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center border-2 border-[#090B11] tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </div>
              <div>
                <h2 className="font-serif font-bold text-lg text-white leading-tight">নোটিফিকেশন সেন্টার</h2>
                <p className="text-[11px] text-zinc-400">অর্ডার ট্র্যাকিং, সেল ও নতুন কালেকশন অ্যালার্ট</p>
              </div>
            </div>

            <button
              onClick={() => setIsDrawerOpen(false)}
              className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Tab Switcher */}
          <div className="flex border-b border-white/[0.08] bg-[#10121A] px-6 pt-3 gap-3">
            <button
              onClick={() => setActiveTab("inbox")}
              className={`pb-3 px-3 text-xs font-bold flex items-center gap-1.5 border-b-2 transition-all cursor-pointer ${
                activeTab === "inbox"
                  ? "border-rose-500 text-rose-400"
                  : "border-transparent text-zinc-400 hover:text-white"
              }`}
            >
              <Inbox className="w-4 h-4" />
              <span>ইনবক্স</span>
              {unreadCount > 0 && (
                <span className="ml-1 px-1.5 py-0.2 bg-rose-500/20 text-rose-300 border border-rose-500/30 text-[10px] rounded-full font-extrabold tabular-nums">
                  {unreadCount}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab("settings")}
              className={`pb-3 px-3 text-xs font-bold flex items-center gap-1.5 border-b-2 transition-all cursor-pointer ${
                activeTab === "settings"
                  ? "border-rose-500 text-rose-400"
                  : "border-transparent text-zinc-400 hover:text-white"
              }`}
            >
              <Settings className="w-4 h-4" />
              <span>পুশ সেটিংস ও পছন্দ</span>
            </button>
          </div>

          {/* TAB 1: INBOX */}
          {activeTab === "inbox" && (
            <div className="flex-1 flex flex-col overflow-hidden">
              {/* Filter Tabs & Actions */}
              <div className="px-6 py-3 border-b border-white/[0.08] flex items-center justify-between gap-2 bg-[#0D0F16]">
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
                  <button
                    onClick={() => setFilterType("all")}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap transition-all cursor-pointer border ${
                      filterType === "all"
                        ? "bg-white text-zinc-950 border-white"
                        : "bg-white/[0.04] text-zinc-400 border-white/10 hover:text-white"
                    }`}
                  >
                    সকল ({notifications.length})
                  </button>
                  <button
                    onClick={() => setFilterType("order_status")}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap transition-all cursor-pointer border ${
                      filterType === "order_status"
                        ? "bg-emerald-600 text-white border-emerald-500"
                        : "bg-emerald-500/10 text-emerald-300 border-emerald-500/25 hover:bg-emerald-500/20"
                    }`}
                  >
                    অর্ডার
                  </button>
                  <button
                    onClick={() => setFilterType("sale")}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap transition-all cursor-pointer border ${
                      filterType === "sale"
                        ? "bg-rose-600 text-white border-rose-500"
                        : "bg-rose-500/10 text-rose-300 border-rose-500/25 hover:bg-rose-500/20"
                    }`}
                  >
                    অফার
                  </button>
                  <button
                    onClick={() => setFilterType("new_launch")}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap transition-all cursor-pointer border ${
                      filterType === "new_launch"
                        ? "bg-indigo-600 text-white border-indigo-500"
                        : "bg-indigo-500/10 text-indigo-300 border-indigo-500/25 hover:bg-indigo-500/20"
                    }`}
                  >
                    নতুন লঞ্চ
                  </button>
                </div>

                {unreadCount > 0 && (
                  <button
                    onClick={markAllAsRead}
                    className="text-[11px] font-bold text-zinc-400 hover:text-amber-300 flex items-center gap-1 shrink-0 cursor-pointer"
                    title="সব পড়া হয়েছে হিসেবে মার্ক করুন"
                  >
                    <CheckCheck className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">সব পড়ুন</span>
                  </button>
                )}
              </div>

              {/* Notification Cards List */}
              <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-3">
                {filteredNotifications.length === 0 ? (
                  <div className="py-16 text-center text-zinc-500 space-y-3">
                    <div className="w-12 h-12 rounded-2xl bg-white/[0.05] border border-white/10 text-zinc-400 flex items-center justify-center mx-auto">
                      <Bell className="w-6 h-6" />
                    </div>
                    <p className="text-sm font-semibold text-zinc-200">কোনো নোটিফিকেশন নেই</p>
                    <p className="text-xs text-zinc-400 max-w-xs mx-auto leading-relaxed">
                      নতুন কালেকশন বা আপনার অর্ডারের তথ্য আসা মাত্রই এখানে দেখতে পাবেন।
                    </p>
                  </div>
                ) : (
                  filteredNotifications.map((notif) => {
                    const isUnread = !notif.readBy || notif.readBy.length === 0;
                    return (
                      <div
                        key={notif.id}
                        className={`p-4 rounded-2xl transition-all relative group border ${
                          isUnread
                            ? "bg-[#141724] border-white/15 shadow-lg"
                            : "bg-[#10121A]/70 border-white/[0.06] hover:bg-[#141724] hover:border-white/15"
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          {/* Category Icon */}
                          <div
                            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${
                              notif.type === "new_launch"
                                ? "bg-indigo-500/15 text-indigo-300 border-indigo-500/30"
                                : notif.type === "sale"
                                ? "bg-rose-500/15 text-rose-300 border-rose-500/30"
                                : notif.type === "order_status"
                                ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                                : "bg-amber-500/15 text-amber-300 border-amber-500/30"
                            }`}
                          >
                            {notif.type === "new_launch" && <Sparkles className="w-4 h-4" />}
                            {notif.type === "sale" && <Flame className="w-4 h-4" />}
                            {notif.type === "order_status" && <Truck className="w-4 h-4" />}
                            {notif.type === "system" && <Bell className="w-4 h-4" />}
                          </div>

                          {/* Content */}
                          <div className="flex-1 min-w-0 pr-6">
                            <div className="flex items-center gap-2 mb-1">
                              <span
                                className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md border ${
                                  notif.type === "new_launch"
                                    ? "bg-indigo-500/10 text-indigo-300 border-indigo-500/25"
                                    : notif.type === "sale"
                                    ? "bg-rose-500/10 text-rose-300 border-rose-500/25"
                                    : notif.type === "order_status"
                                    ? "bg-emerald-500/10 text-emerald-300 border-emerald-500/25"
                                    : "bg-amber-500/10 text-amber-300 border-amber-500/25"
                                }`}
                              >
                                {notif.type === "new_launch" && "নতুন কালেকশন"}
                                {notif.type === "sale" && "মেগা সেল"}
                                {notif.type === "order_status" && "অর্ডার আপডেট"}
                                {notif.type === "system" && "সিস্টেম বার্তা"}
                              </span>

                              <span className="text-[10px] text-zinc-500 flex items-center gap-1">
                                <Clock className="w-2.5 h-2.5" />
                                {formatTimeAgo(notif.createdAt)}
                              </span>
                            </div>

                            <h4 className="text-xs font-bold text-white leading-snug mb-1">
                              {notif.title}
                            </h4>
                            <p className="text-xs text-zinc-400 leading-relaxed mb-3">
                              {notif.body}
                            </p>

                            {notif.targetUrl && (
                              <button
                                onClick={() => handleActionClick(notif)}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-gradient-to-r from-rose-600 to-amber-500 hover:brightness-110 text-white text-[11px] font-bold transition-all shadow-sm cursor-pointer"
                              >
                                <span>বিস্তারিত দেখুন</span>
                                <ChevronRight className="w-3 h-3" />
                              </button>
                            )}
                          </div>

                          {/* Right Controls: Unread Dot & Delete */}
                          <div className="absolute top-4 right-4 flex items-center gap-2">
                            {isUnread && (
                              <span
                                className="w-2 h-2 rounded-full bg-rose-500 shrink-0"
                                title="অপঠিত নোটিফিকেশন"
                              />
                            )}
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                deleteNotification(notif.id);
                              }}
                              className="opacity-0 group-hover:opacity-100 p-1 rounded-md text-zinc-500 hover:text-rose-400 transition-opacity cursor-pointer"
                              title="মুছুন"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* TAB 2: SETTINGS & OPT-IN PREFERENCES */}
          {activeTab === "settings" && (
            <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-6">
              {/* Permission & Master Opt-in Card */}
              <div className="p-5 rounded-2xl bg-gradient-to-br from-[#161925] to-[#11131C] text-white space-y-4 border border-white/10 shadow-xl">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white">ব্রাউজার পুশ নোটিফিকেশন</h4>
                      <p className="text-[11px] text-zinc-400">ডিভাইস পর্যায়ে সরাসরি বার্তা প্রাপ্তি</p>
                    </div>
                  </div>

                  {permission === "granted" ? (
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/35 flex items-center gap-1 shrink-0">
                      <Check className="w-3 h-3" /> সক্রিয়
                    </span>
                  ) : permission === "denied" ? (
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/35 flex items-center gap-1 shrink-0">
                      <AlertCircle className="w-3 h-3" /> ব্রাউজারে ব্লক
                    </span>
                  ) : (
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/35 shrink-0">
                      অনুমতি বাকি
                    </span>
                  )}
                </div>

                <p className="text-xs text-zinc-300 leading-relaxed">
                  স্বপ্ন কুঠিরের নতুন পোশাক লঞ্চ, মেগা সেল অফার এবং আপনার অর্ডারের তাৎক্ষণিক আপডেট ব্রাউজার স্ক্রিনে সাথে সাথে পেতে পুশ নোটিফিকেশন চালু রাখুন।
                </p>

                {permission !== "granted" ? (
                  <button
                    onClick={requestPermissionAndSubscribe}
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-rose-600 via-red-600 to-amber-500 hover:brightness-110 text-white text-xs font-bold transition-all flex items-center justify-center gap-2 shadow-lg cursor-pointer"
                  >
                    <Bell className="w-4 h-4" />
                    <span>পুশ নোটিফিকেশন অনুমতি দিন (Enable Push)</span>
                  </button>
                ) : (
                  <div className="flex items-center justify-between pt-2 border-t border-white/10">
                    <span className="text-xs font-medium text-zinc-300">পুশ স্ট্যাটাস সক্রিয় রাখুন:</span>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isSubscribed}
                        onChange={(e) => toggleAllNotifications(e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-zinc-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-zinc-400 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500" />
                    </label>
                  </div>
                )}
              </div>

              {/* Topics Selection Preferences */}
              <div className="space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                  কোন কোন বিষয়ের নোটিফিকেশন পেতে চান?
                </h4>

                <div className="space-y-3">
                  {/* Topic 1: Launches */}
                  <label className="p-4 rounded-2xl border border-white/10 bg-[#121520] hover:border-indigo-500/40 flex items-start justify-between gap-3 cursor-pointer transition-all">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 flex items-center justify-center shrink-0 mt-0.5">
                        <Sparkles className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-white">নতুন প্রোডাক্ট ও কালেকশন লঞ্চ</div>
                        <div className="text-[11px] text-zinc-400 mt-0.5 leading-relaxed">
                          নতুন জামদানি, কটন শাড়ি, থ্রি-পিস ও প্রিমিয়াম কালেকশন আসা মাত্রই সরাসরি অ্যালার্ট।
                        </div>
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={topics.newLaunches}
                      onChange={(e) => updateTopicPreference("newLaunches", e.target.checked)}
                      className="w-4 h-4 accent-rose-500 rounded mt-1 cursor-pointer"
                    />
                  </label>

                  {/* Topic 2: Ongoing Sales & Promos */}
                  <label className="p-4 rounded-2xl border border-white/10 bg-[#121520] hover:border-rose-500/40 flex items-start justify-between gap-3 cursor-pointer transition-all">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 flex items-center justify-center shrink-0 mt-0.5">
                        <Flame className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-white">ফ্ল্যাশ সেল ও স্পেশাল প্রোমো অফার</div>
                        <div className="text-[11px] text-zinc-400 mt-0.5 leading-relaxed">
                          মেগা সেল, ফ্ল্যাশ ডিসকাউন্ট ও ভিআইপি কুপন কোডের দ্রুততম বিজ্ঞপ্তি।
                        </div>
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={topics.promotions}
                      onChange={(e) => updateTopicPreference("promotions", e.target.checked)}
                      className="w-4 h-4 accent-rose-500 rounded mt-1 cursor-pointer"
                    />
                  </label>

                  {/* Topic 3: Order Updates */}
                  <label className="p-4 rounded-2xl border border-white/10 bg-[#121520] hover:border-emerald-500/40 flex items-start justify-between gap-3 cursor-pointer transition-all">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 flex items-center justify-center shrink-0 mt-0.5">
                        <Truck className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-white">অর্ডার কনফার্মেশন ও শিপিং ট্র্যাকিং</div>
                        <div className="text-[11px] text-zinc-400 mt-0.5 leading-relaxed">
                          অর্ডার গ্রহণ, ওয়্যারহাউস প্যাকেজিং, কুরিয়ার হ্যান্ডওভার এবং ডেলিভারি আপডেট।
                        </div>
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={topics.orderUpdates}
                      onChange={(e) => updateTopicPreference("orderUpdates", e.target.checked)}
                      className="w-4 h-4 accent-rose-500 rounded mt-1 cursor-pointer"
                    />
                  </label>
                </div>
              </div>

              {/* Test Push Notification Trigger */}
              <div className="p-4 rounded-2xl bg-[#121520] border border-white/10 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-white">
                  <Volume2 className="w-4 h-4 text-amber-400" />
                  <span>নোটিফিকেশন যাচাইকরণ</span>
                </div>
                <p className="text-[11px] text-zinc-400 leading-relaxed">
                  আপনার ডিভাইসে পুশ নোটিফিকেশন ও মৃদু চাইম সাউন্ড টেস্ট করতে নিচের বাটনে চাপুন।
                </p>

                <button
                  onClick={handleTestClick}
                  className="w-full py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-white border border-white/15 text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Bell className="w-3.5 h-3.5 text-rose-400" />
                  <span>{testSent ? "✓ টেস্ট পাঠানো হয়েছে!" : "টেস্ট পুশ নোটিফিকেশন পাঠান"}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
