// Push Notification & Service Worker Manager for Swapnokutir
import { 
  NotificationSubscription, 
  NotificationTopics, 
  saveNotificationSubscription 
} from "./firebase";

export const DEFAULT_TOPICS: NotificationTopics = {
  newLaunches: true,
  promotions: true,
  orderUpdates: true,
  priceAlerts: true
};

// Generates or retrieves an anonymous or persistent device/client ID
export function getOrCreateDeviceId(): string {
  let deviceId = localStorage.getItem("swapnokutir_device_id");
  if (!deviceId) {
    deviceId = `dev_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
    localStorage.setItem("swapnokutir_device_id", deviceId);
  }
  return deviceId;
}

// Get saved user notification preferences
export function getStoredPreferences(): { enabled: boolean; topics: NotificationTopics } {
  try {
    const raw = localStorage.getItem("swapnokutir_notif_prefs");
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (e) {
    // fallback
  }
  return {
    enabled: true,
    topics: DEFAULT_TOPICS
  };
}

// Save preferences locally and sync to Firestore
export async function updatePushPreferences(
  userId: string,
  userEmail: string | undefined,
  enabled: boolean,
  topics: NotificationTopics
): Promise<void> {
  const prefs = { enabled, topics };
  localStorage.setItem("swapnokutir_notif_prefs", JSON.stringify(prefs));

  const permission = typeof window !== "undefined" && "Notification" in window 
    ? Notification.permission 
    : "default";

  const subscription: NotificationSubscription = {
    userId,
    userEmail: userEmail || "",
    device: typeof navigator !== "undefined" ? navigator.userAgent : "Web Browser",
    permission: permission as "granted" | "denied" | "default",
    enabled,
    topics,
    updatedAt: new Date().toISOString()
  };

  await saveNotificationSubscription(subscription);
}

// Register service worker
let swRegistration: ServiceWorkerRegistration | null = null;

export async function registerServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) {
    return null;
  }

  try {
    const reg = await navigator.serviceWorker.register("/sw.js", { scope: "/" });
    swRegistration = reg;
    return reg;
  } catch (error) {
    console.warn("Service Worker registration notice:", error);
    return null;
  }
}

// Request notification permission from browser
export async function requestNotificationPermission(): Promise<NotificationPermission> {
  if (typeof window === "undefined" || !("Notification" in window)) {
    return "denied";
  }

  try {
    const permission = await Notification.requestPermission();
    return permission;
  } catch (err) {
    console.warn("Error requesting notification permission:", err);
    return "denied";
  }
}

// Trigger a native notification in the user's browser/OS
export async function triggerNativeNotification(
  title: string,
  body: string,
  url: string = "/",
  icon: string = "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=192&auto=format&fit=crop&q=80",
  tag: string = "swapnokutir-alert"
) {
  if (typeof window === "undefined" || !("Notification" in window)) return;
  if (Notification.permission !== "granted") return;

  const options: NotificationOptions = {
    body,
    icon,
    badge: icon,
    tag,
    data: { url },
    silent: false
  };

  // Try service worker first for rich action buttons & background reliability
  if (swRegistration && "showNotification" in swRegistration) {
    try {
      await swRegistration.showNotification(title, options);
      return;
    } catch (e) {
      // fallback to constructor
    }
  }

  // Fallback to standard Window Notification
  try {
    const notif = new Notification(title, options);
    notif.onclick = () => {
      window.focus();
      window.location.href = url;
      notif.close();
    };
  } catch (e) {
    console.warn("Native notification display notice:", e);
  }
}
