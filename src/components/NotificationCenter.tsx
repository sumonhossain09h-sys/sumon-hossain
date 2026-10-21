import React, { useState, useEffect, useRef } from "react";
import { 
  Bell, Check, Trash2, Settings, ExternalLink, Sparkles, 
  ShoppingBag, Tag, Truck, AlertCircle, X, ShieldCheck, 
  Volume2, ToggleLeft, ToggleRight, ArrowRight
} from "lucide-react";
import { useShop } from "../context/ShopContext";
import { 
  AppNotification, 
  NotificationTopics, 
  subscribeToAppNotifications, 
  markNotificationAsRead,
  subscribeToNotificationPreferences
} from "../lib/firebase";
import { 
  getOrCreateDeviceId, 
  getStoredPreferences, 
  updatePushPreferences, 
  requestNotificationPermission, 
  triggerNativeNotification,
  registerServiceWorker
} from "../lib/pushNotifications";
import { useNavigate } from "react-router-dom";

export default function NotificationCenter() {
  const { currentUser } = useShop();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [filterType, setFilterType] = useState<"all" | "new_launch" | "sale" | "order_status">("all");
  
  // Opt-in preferences
  const [enabled, setEnabled] = useState(true);
  const [topics, setTopics] = useState<NotificationTopics>({
    newLaunches: true,
    promotions: true,
    orderUpdates: true,
    priceAlerts: true
  });
  const [permissionState, setPermissionState] = useState<NotificationPermission>("default");
  const [testSent, setTestSent] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const currentUserId = currentUser?.uid || getOrCreateDeviceId();

  // Load initial settings and subscribe
  useEffect(() => {
    // Check browser notification permission
    if (typeof window !== "undefined" && "Notification" in window) {
      setPermissionState(Notification.permission);
    }
    
    // Register service worker for web push
    registerServiceWorker();

    // Stored prefs
    const stored = getStoredPreferences();
    setEnabled(stored.enabled);
    setTopics(stored.topics);

    // Subscribe to Firestore preferences if user is signed in
    const unsubPrefs = subscribeToNotificationPreferences(currentUserId, (sub) => {
      if (sub) {
        setEnabled(sub.enabled);
        setTopics(sub.topics);
      }
    });

    // Subscribe to real-time broadcast and order notifications
    const unsubNotifs = subscribeToAppNotifications((notifs) => {
      setNotifications(notifs);
    });

    return () => {
      unsubPrefs();
      unsubNotifs();
    };
  }, [currentUserId]);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  // Calculate unread count
  const unreadCount = notifications.filter(n => !(n.readBy || []).includes(currentUserId)).length;

  // Filtered notifications
  const filteredNotifications = notifications.filter(n => {
    if (filterType === "all") return true;
    return n.type === filterType;
  });

  // Handle Mark as Read
  const handleItemClick = async (notif: AppNotification) => {
    await markNotificationAsRead(notif.id, currentUserId);
    if (notif.targetUrl) {
      setIsOpen(false);
      if (notif.targetUrl.startsWith("http")) {
        window.open(notif.targetUrl, "_blank");
      } else {
        navigate(notif.targetUrl);
      }
    }
  };

  const handleMarkAllRead = async () => {
    for (const notif of notifications) {
      if (!(notif.readBy || []).includes(currentUserId)) {
        await markNotificationAsRead(notif.id, currentUserId);
      }
    }
  };

  // Toggle preferences and save
  const handleTopicToggle = async (key: keyof NotificationTopics) => {
    const updatedTopics = { ...topics, [key]: !topics[key] };
    setTopics(updatedTopics);
    await updatePushPreferences(currentUserId, currentUser?.email || undefined, enabled, updatedTopics);
  };

  const handleMasterToggle = async () => {
    const updatedEnabled = !enabled;
    setEnabled(updatedEnabled);
    await updatePushPreferences(currentUserId, currentUser?.email || undefined, updatedEnabled, topics);
  };

  // Request browser permission
  const handleRequestPermission = async () => {
    const perm = await requestNotificationPermission();
    setPermissionState(perm);
    if (perm === "granted") {
      await updatePushPreferences(currentUserId, currentUser?.email || undefined, true, topics);
      triggerNativeNotification(
        "🎉 স্বপ্ন কুঠির পুশ নোটিফিকেশন সক্রিয়!",
        "ধন্যবাদ! নতুন প্রডাক্ট ড্রপ ও আপনার অর্ডারের সকল আপডেট এখন তাৎক্ষণিক পাবেন।"
      );
    }
  };

  // Send Test Push
  const handleSendTestPush = async () => {
    setTestSent(true);
    triggerNativeNotification(
      "📦 আপনার অর্ডার #ORD-SK-8821 ডেলিভারির জন্য প্রস্তুত!",
      "স্বপ্ন কুঠির থেকে আপনার পার্সেলটি সফলভাবে প্যাক করা হয়েছে এবং কুরিয়ারে হস্তান্তর করা হয়েছে।",
      "/orders"
    );
    setTimeout(() => setTestSent(false), 3000);
  };

  // Format relative time in Bengali
  const formatTimeAgo = (isoString: string) => {
    const diffMs = Date.now() - new Date(isoString).getTime();
    const diffSec = Math.floor(diffMs / 1000);
    const diffMin = Math.floor(diffSec / 60);
    const diffHours = Math.floor(diffMin / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffSec < 60) return "এইমাত্র";
    if (diffMin < 60) return `${diffMin} মিনিট আগে`;
    if (diffHours < 24) return `${diffHours} ঘণ্টা আগে`;
    return `${diffDays} দিন আগে`;
  };

  const getNotifIcon = (type: string) => {
    switch (type) {
      case "new_launch":
        return <ShoppingBag className="w-4 h-4 text-purple-600" />;
      case "sale":
        return <Tag className="w-4 h-4 text-rose-600" />;
      case "order_status":
        return <Truck className="w-4 h-4 text-emerald-600" />;
      default:
        return <Sparkles className="w-4 h-4 text-amber-500" />;
    }
  };

  const getNotifBadgeColor = (type: string) => {
    switch (type) {
      case "new_launch":
        return "bg-purple-100 text-purple-800 border-purple-200";
      case "sale":
        return "bg-rose-100 text-rose-800 border-rose-200";
      case "order_status":
        return "bg-emerald-100 text-emerald-800 border-emerald-200";
      default:
        return "bg-neutral-100 text-neutral-800 border-neutral-200";
    }
  };

  const getNotifTypeLabel = (type: string) => {
    switch (type) {
      case "new_launch":
        return "নতুন ড্রপ";
      case "sale":
        return "স্পেশাল অফার";
      case "order_status":
        return "অর্ডার স্ট্যাটাস";
      default:
        return "ঘোষণা";
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      
      {/* Header Bell Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2.5 rounded-full bg-neutral-100 hover:bg-neutral-200 text-neutral-700 transition-colors flex items-center justify-center"
        title="নোটিফিকেশন ও অফার"
        aria-label="Notifications"
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-rose-600 text-white text-[10px] font-extrabold flex items-center justify-center shadow-md animate-pulse">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {/* Notification Dropdown Drawer */}
      {isOpen && (
        <div className="absolute right-0 sm:right-auto sm:left-1/2 sm:-translate-x-1/2 md:translate-x-0 md:left-auto md:right-0 mt-3 w-[360px] sm:w-[410px] bg-white rounded-3xl shadow-2xl border border-neutral-200 z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
          
          {/* Top Header */}
          <div className="p-4 sm:p-5 bg-gradient-to-r from-neutral-900 to-neutral-800 text-white flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-rose-500/20 border border-rose-400/30 flex items-center justify-center text-rose-400">
                <Bell className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-sm leading-tight flex items-center gap-2">
                  <span>নোটিফিকেশন</span>
                  {unreadCount > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-rose-500 text-[10px] font-extrabold">
                      {unreadCount} নতুন
                    </span>
                  )}
                </h3>
                <p className="text-[11px] text-neutral-300">নতুন প্রডাক্ট, অফার ও লাইভ অর্ডার আপডেট</p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => setIsSettingsOpen(true)}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-neutral-200 transition-colors"
                title="নোটিফিকেশন পছন্দ ও অপ্ট-ইন সেটিংস"
              >
                <Settings className="w-4 h-4" />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-neutral-200 transition-colors"
                title="বন্ধ করুন"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Category Tabs */}
          <div className="flex items-center gap-1 px-3 py-2 bg-neutral-50 border-b border-neutral-200 overflow-x-auto text-xs font-semibold">
            {[
              { id: "all", label: "সবগুলো" },
              { id: "order_status", label: "📦 অর্ডার" },
              { id: "new_launch", label: "👗 নতুন ড্রপ" },
              { id: "sale", label: "🔥 অফার" }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setFilterType(tab.id as any)}
                className={`px-3 py-1.5 rounded-xl whitespace-nowrap transition-all text-xs font-bold ${
                  filterType === tab.id
                    ? "bg-neutral-900 text-white shadow-sm"
                    : "text-neutral-600 hover:text-neutral-900 hover:bg-neutral-200/60"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Notification List Container */}
          <div className="max-h-[380px] overflow-y-auto divide-y divide-neutral-100">
            {filteredNotifications.length === 0 ? (
              <div className="py-12 px-6 text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-neutral-100 text-neutral-400 flex items-center justify-center mx-auto">
                  <Bell className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-neutral-800">কোনো নোটিফিকেশন নেই</h4>
                  <p className="text-xs text-neutral-400 max-w-xs mx-auto mt-1">
                    নতুন প্রোডাক্ট লঞ্চ, ফ্ল্যাশ সেল এবং আপনার অর্ডারের লাইভ আপডেট এখানে দেখতে পাবেন।
                  </p>
                </div>
              </div>
            ) : (
              filteredNotifications.map((notif) => {
                const isRead = (notif.readBy || []).includes(currentUserId);
                return (
                  <div
                    key={notif.id}
                    onClick={() => handleItemClick(notif)}
                    className={`p-4 transition-all cursor-pointer flex gap-3.5 items-start hover:bg-neutral-50 ${
                      isRead ? "opacity-75 bg-white" : "bg-sky-50/30"
                    }`}
                  >
                    <div className="w-9 h-9 rounded-xl bg-neutral-100 flex items-center justify-center shrink-0 mt-0.5 border border-neutral-200">
                      {getNotifIcon(notif.type)}
                    </div>

                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full border ${getNotifBadgeColor(notif.type)}`}>
                          {getNotifTypeLabel(notif.type)}
                        </span>
                        <span className="text-[10px] text-neutral-400 whitespace-nowrap">
                          {formatTimeAgo(notif.createdAt)}
                        </span>
                      </div>

                      <h4 className={`text-xs font-bold leading-snug ${isRead ? "text-neutral-800" : "text-neutral-950"}`}>
                        {notif.title}
                      </h4>

                      <p className="text-[11px] text-neutral-600 line-clamp-2 leading-relaxed">
                        {notif.body}
                      </p>

                      {notif.targetUrl && (
                        <div className="pt-1 flex items-center gap-1 text-[11px] font-bold text-sky-600">
                          <span>বিস্তারিত দেখুন</span>
                          <ArrowRight className="w-3 h-3" />
                        </div>
                      )}
                    </div>

                    {!isRead && (
                      <span className="w-2 h-2 rounded-full bg-rose-600 shrink-0 mt-2" />
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* Footer Action Bar */}
          <div className="p-3 bg-neutral-50 border-t border-neutral-200 flex items-center justify-between text-xs">
            <button
              onClick={handleMarkAllRead}
              className="text-neutral-600 hover:text-neutral-900 font-semibold flex items-center gap-1.5 transition-colors"
            >
              <Check className="w-3.5 h-3.5 text-emerald-600" />
              <span>সবগুলো পঠিত মার্ক করুন</span>
            </button>

            <button
              onClick={() => setIsSettingsOpen(true)}
              className="text-rose-700 hover:text-rose-800 font-bold flex items-center gap-1 transition-colors"
            >
              <span>পছন্দসমূহ</span>
              <Settings className="w-3.5 h-3.5" />
            </button>
          </div>

        </div>
      )}

      {/* Push Notification Opt-In & Preferences Modal */}
      {isSettingsOpen && (
        <div className="fixed inset-0 bg-neutral-950/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-neutral-200 space-y-6 animate-in zoom-in-95 duration-200">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-neutral-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-rose-50 text-rose-600 border border-rose-200 flex items-center justify-center">
                  <Bell className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-neutral-900">পুশ নোটিফিকেশন পছন্দসমূহ</h3>
                  <p className="text-xs text-neutral-500">আপনার পছন্দমতো অ্যালার্ট কাস্টমাইজ করুন</p>
                </div>
              </div>
              <button
                onClick={() => setIsSettingsOpen(false)}
                className="w-8 h-8 rounded-full bg-neutral-100 hover:bg-neutral-200 text-neutral-600 flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Browser Permission Status Banner */}
            <div className={`p-4 rounded-2xl border text-xs space-y-2 ${
              permissionState === "granted"
                ? "bg-emerald-50 border-emerald-200 text-emerald-950"
                : permissionState === "denied"
                ? "bg-rose-50 border-rose-200 text-rose-950"
                : "bg-amber-50 border-amber-200 text-amber-950"
            }`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 font-bold">
                  {permissionState === "granted" ? (
                    <>
                      <ShieldCheck className="w-4 h-4 text-emerald-600" />
                      <span>ব্রাউজার পুশ পারমিশন সক্রিয়</span>
                    </>
                  ) : permissionState === "denied" ? (
                    <>
                      <AlertCircle className="w-4 h-4 text-rose-600" />
                      <span>ব্রাউজারে পারমিশন ব্লক করা আছে</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-4 h-4 text-amber-600" />
                      <span>ব্রাউজার পারমিশন এখনও অনুমতি দেওয়া হয়নি</span>
                    </>
                  )}
                </div>

                {permissionState !== "granted" && (
                  <button
                    onClick={handleRequestPermission}
                    className="px-3 py-1.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white font-bold text-[11px] transition-colors shadow-sm"
                  >
                    অনুমতি দিন (Allow)
                  </button>
                )}
              </div>
              <p className="text-[11px] opacity-80 leading-relaxed">
                {permissionState === "granted"
                  ? "আপনার ডিভাইসে ব্যাকগ্রাউন্ড ও লক-স্ক্রিনেও তাৎক্ষণিক নোটিফিকেশন প্রদর্শিত হবে।"
                  : "ব্রাউজার পারমিশন চালু করলে কোনো অ্যাপ ওপেন না থাকলেও নতুন সেল ও অর্ডারের আপডেট পাবেন।"}
              </p>
            </div>

            {/* Master Push Switch */}
            <div className="flex items-center justify-between p-4 rounded-2xl bg-neutral-50 border border-neutral-200">
              <div>
                <h4 className="text-xs font-bold text-neutral-900">পুশ নোটিফিকেশন সার্ভিস</h4>
                <p className="text-[11px] text-neutral-500">সকল ধরনের নোটিফিকেশন চালু বা বন্ধ রাখুন</p>
              </div>
              <button
                onClick={handleMasterToggle}
                className={`w-12 h-7 rounded-full p-1 transition-colors ${
                  enabled ? "bg-rose-600" : "bg-neutral-300"
                }`}
              >
                <div className={`w-5 h-5 rounded-full bg-white transition-transform ${
                  enabled ? "translate-x-5" : "translate-x-0"
                }`} />
              </button>
            </div>

            {/* Topics Checklist */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-neutral-500 uppercase tracking-wider">
                যেসব বিষয়ে নোটিফিকেশন পেতে চান:
              </h4>

              <div className="space-y-2">
                {[
                  {
                    key: "newLaunches",
                    title: "নতুন প্রডাক্ট ও কালেকশন লঞ্চ",
                    desc: "মেনস এক্সপোর্ট, প্রিমিয়াম শাড়ি ও নতুন ডিজাইন ড্রপস",
                    icon: <ShoppingBag className="w-4 h-4 text-purple-600" />
                  },
                  {
                    key: "promotions",
                    title: "স্পেশাল অফার ও ফ্ল্যাশ সেল",
                    desc: "ঈদ ডিসকাউন্ট, কুপন ড্রপ ও ফ্ল্যাট সেল অফার",
                    icon: <Tag className="w-4 h-4 text-rose-600" />
                  },
                  {
                    key: "orderUpdates",
                    title: "লাইভ অর্ডার স্ট্যাটাস ও শিপিং",
                    desc: "অর্ডার কনফার্মেশন, প্যাকিং, কুরিয়ার হ্যান্ডওভার ও ডেলিভারি",
                    icon: <Truck className="w-4 h-4 text-emerald-600" />
                  },
                  {
                    key: "priceAlerts",
                    title: "প্রাইজ ড্রপ ও স্টক অ্যালার্ট",
                    desc: "উইশলিস্টে রাখা পণ্যের মূল্য কমলে বা স্টকে ফিরলে এলার্ট",
                    icon: <Sparkles className="w-4 h-4 text-amber-600" />
                  }
                ].map((item) => {
                  const isChecked = topics[item.key as keyof NotificationTopics];
                  return (
                    <div
                      key={item.key}
                      onClick={() => handleTopicToggle(item.key as keyof NotificationTopics)}
                      className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                        isChecked 
                          ? "bg-neutral-50/80 border-neutral-300 text-neutral-900" 
                          : "bg-white border-neutral-200 text-neutral-400 opacity-60"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-white border border-neutral-200 flex items-center justify-center shrink-0">
                          {item.icon}
                        </div>
                        <div>
                          <p className="text-xs font-bold leading-tight">{item.title}</p>
                          <p className="text-[11px] text-neutral-500 mt-0.5">{item.desc}</p>
                        </div>
                      </div>

                      <div className={`w-5 h-5 rounded-md flex items-center justify-center border transition-colors ${
                        isChecked ? "bg-neutral-900 border-neutral-900 text-white" : "border-neutral-300 bg-white"
                      }`}>
                        {isChecked && <Check className="w-3.5 h-3.5" />}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Test Push Button */}
            <div className="pt-2 border-t border-neutral-100 flex items-center justify-between gap-3">
              <button
                onClick={handleSendTestPush}
                disabled={testSent}
                className="px-4 py-2.5 rounded-xl border border-neutral-300 hover:bg-neutral-100 text-neutral-800 text-xs font-bold flex items-center gap-2 transition-all disabled:opacity-50"
              >
                <Volume2 className="w-3.5 h-3.5 text-rose-600" />
                <span>{testSent ? "✓ টেস্ট পাঠানো হয়েছে" : "টেস্ট পুশ পাঠান"}</span>
              </button>

              <button
                onClick={() => setIsSettingsOpen(false)}
                className="px-5 py-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-bold transition-all shadow-sm"
              >
                সংরক্ষণ করুন
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
