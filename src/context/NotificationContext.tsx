import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from "react";
import { CheckCircle2, X, Copy, Check, Sparkles } from "lucide-react";
import { 
  AppNotification, 
  NotificationSubscription, 
  NotificationTopics,
  saveNotificationSubscription,
  subscribeToNotificationPreferences,
  subscribeToAppNotifications,
  broadcastAppNotification,
  markNotificationAsRead,
  deleteAppNotification
} from "../lib/firebase";

// Web Audio API Pleasant Notification Chime
function playNotificationSound() {
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    const now = ctx.currentTime;

    // Tone 1 (E5 - 659.25 Hz)
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = "sine";
    osc1.frequency.setValueAtTime(659.25, now);
    gain1.gain.setValueAtTime(0, now);
    gain1.gain.linearRampToValueAtTime(0.18, now + 0.04);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.start(now);
    osc1.stop(now + 0.36);

    // Tone 2 (A5 - 880 Hz)
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = "sine";
    osc2.frequency.setValueAtTime(880, now + 0.12);
    gain2.gain.setValueAtTime(0, now + 0.12);
    gain2.gain.linearRampToValueAtTime(0.22, now + 0.16);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.start(now + 0.12);
    osc2.stop(now + 0.56);
  } catch {
    // Graceful fallback if autoplay restrictions prevent audio
  }
}

// Generate persistent anonymous client ID
function getOrCreateClientId(): string {
  const STORAGE_KEY = "swapno_client_device_id";
  let id = localStorage.getItem(STORAGE_KEY);
  if (!id) {
    id = "dev_" + Math.random().toString(36).substring(2, 10) + "_" + Date.now().toString(36);
    localStorage.setItem(STORAGE_KEY, id);
  }
  return id;
}

const DEFAULT_TOPICS: NotificationTopics = {
  newLaunches: true,
  promotions: true,
  orderUpdates: true,
  priceAlerts: true
};

const DEFAULT_NOTIFICATIONS: AppNotification[] = [
  {
    id: "init_launch_1",
    title: "✨ নতুন প্রিমিয়াম কটন ও সিল্ক কালেকশন",
    body: "স্বপ্ন কুঠিরের নতুন সামার কালেকশন এখন লাইভ! আকর্ষণীয় ডিজাইন ও ১০০% পিওর ফেব্রিক দেখতে ক্লিক করুন।",
    type: "new_launch",
    targetUrl: "/#products",
    createdAt: new Date(Date.now() - 3600000 * 3).toISOString()
  },
  {
    id: "init_sale_1",
    title: "🔥 ফ্ল্যাশ সেল: প্রিমিয়াম শাড়িতে ২৫% স্পেশাল ছাড়",
    body: "সীমিত সময়ের জন্য কুপন কোড SWAPNO10 ব্যবহারে অতিরিক্ত ছাড় উপভোগ করুন।",
    type: "sale",
    targetUrl: "/#products",
    createdAt: new Date(Date.now() - 3600000 * 18).toISOString()
  },
  {
    id: "init_order_1",
    title: "🚚 দেশজুড়ে দ্রুততম ক্যাশ অন ডেলিভারি চালু",
    body: "ঢাকা সিটিতে ২৪ ঘণ্টা এবং সারাদেশে ২-৩ দিনের মধ্যে হোম ডেলিভারি ও রিয়েল-টাইম অর্ডার ট্র্যাকিং।",
    type: "order_status",
    targetUrl: "/#voice-stylist",
    createdAt: new Date(Date.now() - 3600000 * 36).toISOString()
  }
];

interface NotificationContextType {
  isSupported: boolean;
  permission: NotificationPermission;
  isSubscribed: boolean;
  topics: NotificationTopics;
  notifications: AppNotification[];
  unreadCount: number;
  isDrawerOpen: boolean;
  isOptInBannerDismissed: boolean;
  setIsDrawerOpen: (open: boolean) => void;
  dismissOptInBanner: () => void;
  requestPermissionAndSubscribe: () => Promise<boolean>;
  updateTopicPreference: (topic: keyof NotificationTopics, enabled: boolean) => Promise<void>;
  toggleAllNotifications: (enabled: boolean) => Promise<void>;
  markAsRead: (notificationId: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  deleteNotification: (notificationId: string) => Promise<void>;
  triggerTestPush: () => Promise<void>;
  notifyOrderConfirmed: (orderId: string, total: number | string) => Promise<void>;
  notifyOrderStatusUpdate: (orderId: string, status: string) => Promise<void>;
  notifyNewProductLaunch: (productTitle: string, price: number | string, productId?: number) => Promise<void>;
  notifyOngoingSale: (saleTitle: string, discountText: string) => Promise<void>;
  successToast: { title: string; message: string; couponCode?: string } | null;
  showSuccessToast: (title: string, message: string, couponCode?: string) => void;
  hideSuccessToast: () => void;
  notifyNewsletterSubscribed: (email: string, couponCode?: string) => Promise<void>;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export function NotificationProvider({ children }: { children: React.ReactNode }) {
  const [isSupported, setIsSupported] = useState(false);
  const [permission, setPermission] = useState<NotificationPermission>("default");
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [topics, setTopics] = useState<NotificationTopics>(() => {
    try {
      const saved = localStorage.getItem("swapno_notification_topics");
      return saved ? JSON.parse(saved) : DEFAULT_TOPICS;
    } catch {
      return DEFAULT_TOPICS;
    }
  });

  const [notifications, setNotifications] = useState<AppNotification[]>(() => {
    try {
      const saved = localStorage.getItem("swapno_cached_notifications");
      return saved ? JSON.parse(saved) : DEFAULT_NOTIFICATIONS;
    } catch {
      return DEFAULT_NOTIFICATIONS;
    }
  });

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isOptInBannerDismissed, setIsOptInBannerDismissed] = useState(() => {
    return localStorage.getItem("swapno_dismissed_optin") === "true";
  });

  const clientId = getOrCreateClientId();

  // Register service worker and detect permission
  useEffect(() => {
    const supported = typeof window !== "undefined" && "Notification" in window;
    setIsSupported(supported);

    if (supported) {
      setPermission(Notification.permission);
      setIsSubscribed(Notification.permission === "granted");

      // Register /sw.js
      if ("serviceWorker" in navigator) {
        navigator.serviceWorker.register("/sw.js").then((reg) => {
          console.log("[Notification] Service Worker registered with scope:", reg.scope);
        }).catch((err) => {
          console.log("[Notification] Service worker registration notice:", err);
        });
      }
    }
  }, []);

  // Sync with Firestore preferences and notifications
  useEffect(() => {
    const unsubPrefs = subscribeToNotificationPreferences(clientId, (sub) => {
      if (sub) {
        if (sub.topics) {
          setTopics(sub.topics);
          localStorage.setItem("swapno_notification_topics", JSON.stringify(sub.topics));
        }
        setIsSubscribed(sub.enabled && sub.permission === "granted");
      }
    });

    const unsubNotifs = subscribeToAppNotifications((remoteNotifs) => {
      if (remoteNotifs && remoteNotifs.length > 0) {
        setNotifications(prev => {
          // Merge remote notifs with local custom triggered ones, deduplicated by id
          const map = new Map<string, AppNotification>();
          [...remoteNotifs, ...prev].forEach(n => map.set(n.id, n));
          const merged = Array.from(map.values()).sort(
            (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
          localStorage.setItem("swapno_cached_notifications", JSON.stringify(merged.slice(0, 50)));
          return merged;
        });
      }
    });

    return () => {
      unsubPrefs();
      unsubNotifs();
    };
  }, [clientId]);

  // Calculate unread count
  const unreadCount = notifications.filter(
    n => !n.readBy || !n.readBy.includes(clientId)
  ).length;

  // Deliver browser native push
  const showNativeNotification = useCallback(async (
    title: string, 
    options: { body: string; icon?: string; url?: string; tag?: string }
  ) => {
    playNotificationSound();

    if (!("Notification" in window) || Notification.permission !== "granted") {
      return;
    }

    const defaultIcon = "/assets/redbird-logo.jpg";
    const notificationPayload = {
      body: options.body,
      icon: options.icon || defaultIcon,
      badge: defaultIcon,
      tag: options.tag || `swapno_${Date.now()}`,
      vibrate: [200, 100, 200],
      data: {
        url: options.url || "/",
        date: Date.now()
      }
    };

    try {
      if ("serviceWorker" in navigator) {
        const registration = await navigator.serviceWorker.ready;
        if (registration && "showNotification" in registration) {
          await registration.showNotification(title, notificationPayload as any);
          return;
        }
      }

      // Fallback to desktop Notification constructor
      const n = new Notification(title, notificationPayload);
      n.onclick = () => {
        window.focus();
        if (options.url) window.location.href = options.url;
        n.close();
      };
    } catch (e) {
      console.log("[Notification] Native display fallback notice:", e);
    }
  }, []);

  // Request permission & subscribe
  const requestPermissionAndSubscribe = async (): Promise<boolean> => {
    if (!("Notification" in window)) {
      showSuccessToast("বিজ্ঞপ্তি", "আপনার ব্রাউজারে ওয়েব পুশ নোটিফিকেশন সাপোর্ট করে না।");
      return false;
    }

    try {
      const result = await Notification.requestPermission();
      setPermission(result);

      const granted = result === "granted";
      setIsSubscribed(granted);

      const subRecord: NotificationSubscription = {
        userId: clientId,
        device: navigator.userAgent.substring(0, 150),
        permission: result,
        enabled: granted,
        topics,
        updatedAt: new Date().toISOString()
      };

      await saveNotificationSubscription(subRecord);

      if (granted) {
        setIsOptInBannerDismissed(true);
        localStorage.setItem("swapno_dismissed_optin", "true");

        // Welcome Notification
        const welcomeTitle = "🎉 পুশ নোটিফিকেশন চালু হয়েছে!";
        const welcomeBody = "স্বপ্ন কুঠিরে স্বাগতম! এখন থেকে নতুন কালেকশন, সেল এবং আপনার অর্ডারের সকল তাৎক্ষণিক আপডেট পাবেন।";
        
        showNativeNotification(welcomeTitle, {
          body: welcomeBody,
          url: "/#products"
        });

        // Add to in-app stream
        const welcomeNotif: AppNotification = {
          id: `welcome_${Date.now()}`,
          title: welcomeTitle,
          body: welcomeBody,
          type: "system",
          targetUrl: "/#products",
          createdAt: new Date().toISOString(),
          readBy: [clientId]
        };

        setNotifications(prev => [welcomeNotif, ...prev]);
        return true;
      }
      return false;
    } catch (err) {
      console.error("Error requesting notification permission:", err);
      return false;
    }
  };

  // Update specific topic preference
  const updateTopicPreference = async (topic: keyof NotificationTopics, enabled: boolean) => {
    const updated: NotificationTopics = {
      ...topics,
      [topic]: enabled
    };
    setTopics(updated);
    localStorage.setItem("swapno_notification_topics", JSON.stringify(updated));

    const subRecord: NotificationSubscription = {
      userId: clientId,
      device: navigator.userAgent.substring(0, 150),
      permission,
      enabled: isSubscribed,
      topics: updated,
      updatedAt: new Date().toISOString()
    };
    await saveNotificationSubscription(subRecord);
  };

  // Toggle master push subscription
  const toggleAllNotifications = async (enabled: boolean) => {
    if (enabled && permission !== "granted") {
      await requestPermissionAndSubscribe();
      return;
    }

    setIsSubscribed(enabled);
    const subRecord: NotificationSubscription = {
      userId: clientId,
      device: navigator.userAgent.substring(0, 150),
      permission,
      enabled,
      topics,
      updatedAt: new Date().toISOString()
    };
    await saveNotificationSubscription(subRecord);
  };

  const dismissOptInBanner = () => {
    setIsOptInBannerDismissed(true);
    localStorage.setItem("swapno_dismissed_optin", "true");
  };

  // Mark single as read
  const markAsRead = async (notificationId: string) => {
    setNotifications(prev => prev.map(n => {
      if (n.id === notificationId) {
        const currentRead = n.readBy || [];
        if (!currentRead.includes(clientId)) {
          return { ...n, readBy: [...currentRead, clientId] };
        }
      }
      return n;
    }));
    await markNotificationAsRead(notificationId, clientId);
  };

  // Mark all as read
  const markAllAsRead = async () => {
    setNotifications(prev => prev.map(n => ({
      ...n,
      readBy: Array.from(new Set([...(n.readBy || []), clientId]))
    })));
    notifications.forEach(n => {
      markNotificationAsRead(n.id, clientId);
    });
  };

  // Delete notification
  const deleteNotification = async (notificationId: string) => {
    setNotifications(prev => prev.filter(n => n.id !== notificationId));
    await deleteAppNotification(notificationId);
  };

  // Trigger test push
  const triggerTestPush = async () => {
    const testTitle = "🔔 টেস্ট পুশ নোটিফিকেশন সফল!";
    const testBody = "আপনার ব্রাউজার ও ডিভাইসে স্বপ্ন কুঠিরের পুশ নোটিফিকেশন সিস্টেম নিখুঁতভাবে সক্রিয় রয়েছে।";

    showNativeNotification(testTitle, {
      body: testBody,
      url: "/"
    });

    const newNotif: AppNotification = {
      id: `test_${Date.now()}`,
      title: testTitle,
      body: testBody,
      type: "system",
      targetUrl: "/",
      createdAt: new Date().toISOString(),
      readBy: []
    };

    setNotifications(prev => [newNotif, ...prev]);
  };

  // 1. Order Confirmed Notification
  const notifyOrderConfirmed = async (orderId: string, total: number | string) => {
    const title = `🛍️ অর্ডার সফলভাবে গৃহীত হয়েছে (#${orderId})`;
    const body = `ধন্যবাদ! আপনার ৳${total} টাকার অর্ডার নিশ্চিত করা হয়েছে। শীঘ্রই কুরিয়ারে হস্তান্তর করা হবে।`;

    if (topics.orderUpdates) {
      showNativeNotification(title, {
        body,
        url: "/#voice-stylist"
      });
    }

    const notifData: Omit<AppNotification, "id" | "createdAt"> = {
      title,
      body,
      type: "order_status",
      targetUrl: "/#voice-stylist",
      orderId,
      targetAudience: clientId
    };

    const notifId = await broadcastAppNotification(notifData);
    setNotifications(prev => [{
      ...notifData,
      id: notifId,
      createdAt: new Date().toISOString(),
      readBy: []
    }, ...prev]);
  };

  // 2. Order Status / Shipping Update
  const notifyOrderStatusUpdate = async (orderId: string, status: string) => {
    const statusMap: Record<string, { title: string; body: string }> = {
      shipped: {
        title: `🚚 অর্ডার শিপিং হয়েছে (#${orderId})`,
        body: `আপনার অর্ডারটি রেড বাটি এক্সপ্রেস কুরিয়ারে হ্যান্ডওভার করা হয়েছে। রাইডার আপনার সাথে যোগাযোগ করবেন।`
      },
      delivered: {
        title: `✅ অর্ডার সফলভাবে ডেলিভারি সম্পন্ন (#${orderId})`,
        body: `স্বপ্ন কুঠির থেকে কেনাকাটা করার জন্য ধন্যবাদ! আপনার পোশাকের রিভিউ দিন ও পয়েন্ট জিতে নিন।`
      },
      confirmed: {
        title: `📦 অর্ডার প্রসেসিং শুরু (#${orderId})`,
        body: `আপনার অর্ডারটি আমাদের ওয়্যারহাউসে প্যাকেজিং শুরু হয়েছে।`
      }
    };

    const content = statusMap[status] || {
      title: `📦 অর্ডার আপডেট (#${orderId})`,
      body: `আপনার অর্ডারের বর্তমান অবস্থা: ${status}।`
    };

    if (topics.orderUpdates) {
      showNativeNotification(content.title, {
        body: content.body,
        url: "/"
      });
    }

    const notifData: Omit<AppNotification, "id" | "createdAt"> = {
      title: content.title,
      body: content.body,
      type: "order_status",
      targetUrl: "/",
      orderId,
      targetAudience: "all"
    };

    const notifId = await broadcastAppNotification(notifData);
    setNotifications(prev => [{
      ...notifData,
      id: notifId,
      createdAt: new Date().toISOString(),
      readBy: []
    }, ...prev]);
  };

  // 3. New Product Launch Notification
  const notifyNewProductLaunch = async (productTitle: string, price: number | string, productId?: number) => {
    const title = `✨ নতুন পোশাক কালেকশন: ${productTitle}`;
    const body = `স্বপ্ন কুঠিরে যুক্ত হলো নতুন এক্সক্লুসিভ কালেকশন! মাত্র ৳${price}-এ প্রি-বুক করুন।`;

    if (topics.newLaunches) {
      showNativeNotification(title, {
        body,
        url: productId ? `/#product-${productId}` : "/#products"
      });
    }

    const notifData: Omit<AppNotification, "id" | "createdAt"> = {
      title,
      body,
      type: "new_launch",
      targetUrl: productId ? `/#product-${productId}` : "/#products",
      productId,
      targetAudience: "all"
    };

    const notifId = await broadcastAppNotification(notifData);
    setNotifications(prev => [{
      ...notifData,
      id: notifId,
      createdAt: new Date().toISOString(),
      readBy: []
    }, ...prev]);
  };

  // 4. Ongoing Sale Notification
  const notifyOngoingSale = async (saleTitle: string, discountText: string) => {
    const title = `🔥 মেগা সেল অ্যালার্ট: ${saleTitle}`;
    const body = `বিশেষ অফার মিস করবেন না! ${discountText} উপভোগ করতে এখনই ভিজিট করুন।`;

    if (topics.promotions) {
      showNativeNotification(title, {
        body,
        url: "/#products"
      });
    }

    const notifData: Omit<AppNotification, "id" | "createdAt"> = {
      title,
      body,
      type: "sale",
      targetUrl: "/#products",
      targetAudience: "all"
    };

    const notifId = await broadcastAppNotification(notifData);
    setNotifications(prev => [{
      ...notifData,
      id: notifId,
      createdAt: new Date().toISOString(),
      readBy: []
    }, ...prev]);
  };

  // 5. Newsletter Subscription Notification & Success Toast
  const [successToast, setSuccessToast] = useState<{ title: string; message: string; couponCode?: string } | null>(null);
  const [isToastCopied, setIsToastCopied] = useState(false);
  const toastTimerRef = useRef<NodeJS.Timeout | null>(null);

  const showSuccessToast = useCallback((title: string, message: string, couponCode?: string) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setSuccessToast({ title, message, couponCode });
    setIsToastCopied(false);
    toastTimerRef.current = setTimeout(() => {
      setSuccessToast(null);
    }, 6000);
  }, []);

  const hideSuccessToast = useCallback(() => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setSuccessToast(null);
  }, []);

  const notifyNewsletterSubscribed = async (email: string, couponCode: string = "SWAPNO10") => {
    playNotificationSound();

    const title = "🎉 নিউজলেটার সাবস্ক্রিপশন সফল!";
    const body = `স্বাগতম! ${email} সফলভাবে নিবন্ধিত হয়েছে। আপনার ১০% ওয়েলকাম কুপন কোড: ${couponCode}`;

    showNativeNotification(title, {
      body,
      url: "/#products-section"
    });

    const notifData: Omit<AppNotification, "id" | "createdAt"> = {
      title,
      body,
      type: "sale",
      targetUrl: "/#products-section",
      targetAudience: clientId
    };

    const notifId = await broadcastAppNotification(notifData);
    setNotifications(prev => [{
      ...notifData,
      id: notifId,
      createdAt: new Date().toISOString(),
      readBy: []
    }, ...prev]);

    showSuccessToast(title, body, couponCode);
  };

  const copyToastCoupon = (code: string) => {
    if (!code) return;
    navigator.clipboard.writeText(code);
    setIsToastCopied(true);
    setTimeout(() => setIsToastCopied(false), 2500);
  };

  return (
    <NotificationContext.Provider value={{
      isSupported,
      permission,
      isSubscribed,
      topics,
      notifications,
      unreadCount,
      isDrawerOpen,
      isOptInBannerDismissed,
      setIsDrawerOpen,
      dismissOptInBanner,
      requestPermissionAndSubscribe,
      updateTopicPreference,
      toggleAllNotifications,
      markAsRead,
      markAllAsRead,
      deleteNotification,
      triggerTestPush,
      notifyOrderConfirmed,
      notifyOrderStatusUpdate,
      notifyNewProductLaunch,
      notifyOngoingSale,
      successToast,
      showSuccessToast,
      hideSuccessToast,
      notifyNewsletterSubscribed
    }}>
      {children}

      {/* Floating Global Success Toast from Notification Provider */}
      {successToast && (
        <div className="fixed bottom-6 right-6 z-50 max-w-sm sm:max-w-md bg-neutral-900/95 backdrop-blur-2xl text-white p-4 rounded-3xl shadow-2xl border border-purple-500/40 animate-in slide-in-from-bottom-5 duration-300">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-600 flex items-center justify-center text-white shrink-0 shadow-md">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-xs sm:text-sm text-white flex items-center gap-1.5">
                  <span>{successToast.title}</span>
                  <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-spin" />
                </h4>
                <button
                  onClick={hideSuccessToast}
                  className="text-neutral-400 hover:text-white p-1 rounded-lg text-xs"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-neutral-300 mt-1 leading-relaxed">
                {successToast.message}
              </p>
              {successToast.couponCode && (
                <div className="mt-2.5 flex items-center justify-between gap-2 p-2 rounded-xl bg-black/60 border border-purple-500/30">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] text-amber-400 font-bold uppercase tracking-wider">কুপন:</span>
                    <span className="font-mono text-xs font-black text-white tracking-widest">
                      {successToast.couponCode}
                    </span>
                  </div>
                  <button
                    onClick={() => copyToastCoupon(successToast.couponCode!)}
                    className="px-2.5 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 text-neutral-950 font-bold text-[10px] flex items-center gap-1 transition-colors"
                  >
                    {isToastCopied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    <span>{isToastCopied ? "কপি হয়েছে!" : "কপি"}</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error("useNotifications must be used within a NotificationProvider");
  }
  return context;
}
