import { initializeApp, getApps } from "firebase/app";
import { 
  getAuth, 
  GoogleAuthProvider, 
  signInWithPopup, 
  signOut, 
  onAuthStateChanged, 
  User 
} from "firebase/auth";
import { 
  getFirestore, 
  initializeFirestore,
  collection, 
  addDoc, 
  setDoc,
  updateDoc,
  deleteDoc,
  getDoc,
  getDocs, 
  query, 
  where, 
  orderBy, 
  serverTimestamp,
  doc,
  getDocFromServer,
  onSnapshot
} from "firebase/firestore";
import firebaseConfig from "../../firebase-applet-config.json";

const app = !getApps().length ? initializeApp(firebaseConfig) : getApps()[0];

export const auth = getAuth(app);

// Use initializeFirestore with experimentalAutoDetectLongPolling to ensure connectivity in iframe previews/proxies
let firestoreDb: ReturnType<typeof getFirestore>;
try {
  firestoreDb = initializeFirestore(app, {
    experimentalAutoDetectLongPolling: true,
  }, firebaseConfig.firestoreDatabaseId);
} catch {
  firestoreDb = getFirestore(app, firebaseConfig.firestoreDatabaseId);
}
export const db = firestoreDb;

// Operation types for standard ABAC security error diagnosis
export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errMessage = error instanceof Error ? error.message : String(error);
  const isPermissionError = 
    errMessage.toLowerCase().includes("missing or insufficient permissions") ||
    errMessage.toLowerCase().includes("permission-denied");

  const errInfo: FirestoreErrorInfo = {
    error: errMessage,
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };

  if (isPermissionError) {
    console.error('Firestore Permission Error: ', JSON.stringify(errInfo));
    throw new Error(JSON.stringify(errInfo));
  } else {
    console.warn(`Firestore [${operationType}] note on ${path}:`, errMessage);
  }
}

// Google Auth Provider configured with Workspace scopes
export const googleProvider = new GoogleAuthProvider();
googleProvider.addScope("https://www.googleapis.com/auth/drive");
googleProvider.addScope("https://www.googleapis.com/auth/spreadsheets");
googleProvider.addScope("https://www.googleapis.com/auth/calendar");

let cachedAccessToken: string | null = null;

export const signInWithGoogle = async () => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (credential?.accessToken) {
      cachedAccessToken = credential.accessToken;
    }
    return { user: result.user, accessToken: cachedAccessToken };
  } catch (error) {
    console.error("Google Sign-In Error:", error);
    throw error;
  }
};

export const logoutFirebase = async () => {
  cachedAccessToken = null;
  await signOut(auth);
};

export const getCachedAccessToken = () => cachedAccessToken;

// Test connection to Firestore
export const testFirestoreConnection = async () => {
  try {
    await getDocFromServer(doc(db, "test", "connection"));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error("Please check your Firebase configuration.");
    } else {
      console.log("Firestore connection check note:", error);
    }
  }
};

// Firestore helper functions for saving orders and trial logs
export const saveOrderToFirestore = async (order: any) => {
  const orderId = order.orderId;
  try {
    await setDoc(doc(db, "orders", orderId), {
      ...order,
      timestamp: serverTimestamp(),
    });
    return orderId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `orders/${orderId}`);
    throw error;
  }
};

export const fetchOrderFromFirestore = async (orderId: string): Promise<any | null> => {
  try {
    const docSnap = await getDoc(doc(db, "orders", orderId));
    if (docSnap.exists()) {
      return docSnap.data();
    }
    return null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `orders/${orderId}`);
    return null;
  }
};

export const subscribeToUserOrders = (userId: string, callback: (orders: any[]) => void) => {
  if (!userId) return () => {};
  try {
    const q = query(
      collection(db, "orders"),
      where("userId", "==", userId),
      orderBy("createdAt", "desc")
    );
    return onSnapshot(q, (snapshot) => {
      const list: any[] = [];
      snapshot.forEach((doc) => {
        list.push({ ...doc.data(), id: doc.id });
      });
      callback(list);
    }, (err) => {
      handleFirestoreError(err, OperationType.GET, "orders");
    });
  } catch (e) {
    console.log("Firestore orders listener fallback:", e);
    return () => {};
  }
};

export const saveFittingLogToFirestore = async (fittingData: {
  userId?: string;
  userEmail?: string;
  productName: string;
  size: string;
  notes: string;
}) => {
  try {
    const docRef = await addDoc(collection(db, "virtual_fittings"), {
      ...fittingData,
      createdAt: serverTimestamp(),
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, "virtual_fittings");
    throw error;
  }
};

// ============================================
// Customer Review & Rating System (Firestore)
// ============================================

export const saveReviewToFirestore = async (review: any) => {
  const reviewId = review.id || `rev-${Date.now()}`;
  try {
    const cleanReview = {
      ...review,
      id: reviewId,
      updatedAt: serverTimestamp(),
    };
    await setDoc(doc(db, "reviews", reviewId), cleanReview);
    return reviewId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `reviews/${reviewId}`);
    return review.id;
  }
};

export const updateReviewInFirestore = async (reviewId: string, updates: any) => {
  try {
    const ref = doc(db, "reviews", reviewId);
    await updateDoc(ref, {
      ...updates,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `reviews/${reviewId}`);
  }
};

export const deleteReviewFromFirestore = async (reviewId: string) => {
  try {
    await deleteDoc(doc(db, "reviews", reviewId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `reviews/${reviewId}`);
  }
};

export const fetchReviewsFromFirestore = async (): Promise<any[]> => {
  try {
    const querySnapshot = await getDocs(collection(db, "reviews"));
    const list: any[] = [];
    querySnapshot.forEach((doc) => {
      list.push(doc.data());
    });
    return list;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, "reviews");
    return [];
  }
};

export const subscribeToFirestoreReviews = (callback: (reviews: any[]) => void) => {
  try {
    const q = query(collection(db, "reviews"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list: any[] = [];
      snapshot.forEach((doc) => {
        list.push(doc.data());
      });
      if (list.length > 0) {
        callback(list);
      }
    }, (err) => {
      handleFirestoreError(err, OperationType.GET, "reviews");
    });
    return unsubscribe;
  } catch (e) {
    console.log("Firestore realtime listener fallback:", e);
    return () => {};
  }
};

// ============================================
// Customer Referral & Rewards System (Firestore)
// ============================================

export const saveReferralProfileToFirestore = async (profile: any) => {
  const profileId = profile.userId || profile.id;
  try {
    await setDoc(doc(db, "referral_profiles", profileId), {
      ...profile,
      updatedAt: new Date().toISOString(),
      timestamp: serverTimestamp(),
    }, { merge: true });
    return profileId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `referral_profiles/${profileId}`);
    return profile.userId;
  }
};

export const fetchReferralProfileFromFirestore = async (userId: string) => {
  try {
    const docSnap = await getDoc(doc(db, "referral_profiles", userId));
    if (docSnap.exists()) {
      return docSnap.data();
    }
    return null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `referral_profiles/${userId}`);
    return null;
  }
};

export const saveReferralRecordToFirestore = async (referral: any) => {
  const refId = referral.id || `ref-${Date.now()}`;
  try {
    await setDoc(doc(db, "referrals", refId), {
      ...referral,
      id: refId,
      timestamp: serverTimestamp(),
    });
    return refId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `referrals/${refId}`);
    return referral.id;
  }
};

export const saveRewardRedemptionToFirestore = async (redemption: any) => {
  const redId = redemption.id || `rdm-${Date.now()}`;
  try {
    await setDoc(doc(db, "reward_redemptions", redId), {
      ...redemption,
      id: redId,
      timestamp: serverTimestamp(),
    });
    return redId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `reward_redemptions/${redId}`);
    return redemption.id;
  }
};

export const subscribeToReferralProfiles = (callback: (profiles: any[]) => void) => {
  try {
    const q = query(collection(db, "referral_profiles"));
    return onSnapshot(q, (snapshot) => {
      const list: any[] = [];
      snapshot.forEach((doc) => list.push(doc.data()));
      callback(list);
    }, (err) => {
      handleFirestoreError(err, OperationType.GET, "referral_profiles");
    });
  } catch (e) {
    return () => {};
  }
};

export const subscribeToReferrals = (callback: (referrals: any[]) => void) => {
  try {
    const q = query(collection(db, "referrals"));
    return onSnapshot(q, (snapshot) => {
      const list: any[] = [];
      snapshot.forEach((doc) => list.push(doc.data()));
      callback(list);
    }, (err) => {
      handleFirestoreError(err, OperationType.GET, "referrals");
    });
  } catch (e) {
    return () => {};
  }
};

export const subscribeToRewardRedemptions = (callback: (redemptions: any[]) => void) => {
  try {
    const q = query(collection(db, "reward_redemptions"));
    return onSnapshot(q, (snapshot) => {
      const list: any[] = [];
      snapshot.forEach((doc) => list.push(doc.data()));
      callback(list);
    }, (err) => {
      handleFirestoreError(err, OperationType.GET, "reward_redemptions");
    });
  } catch (e) {
    return () => {};
  }
};

// ============================================
// Newsletter Subscription System (Firestore)
// ============================================

export const saveNewsletterSubscriberToFirestore = async (subscriber: {
  email: string;
  preferences?: string[];
  couponCode?: string;
  source?: string;
}) => {
  const safeId = subscriber.email.toLowerCase().replace(/[^a-zA-Z0-9_-]/g, "_");
  const docId = `sub_${safeId}`;
  try {
    await setDoc(doc(db, "newsletter_subscribers", docId), {
      ...subscriber,
      email: subscriber.email.toLowerCase(),
      subscribedAt: serverTimestamp(),
      isActive: true,
    }, { merge: true });
    return docId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `newsletter_subscribers/${docId}`);
    return docId;
  }
};

export const subscribeToNewsletterSubscribers = (callback: (subscribers: any[]) => void) => {
  try {
    const q = query(collection(db, "newsletter_subscribers"));
    return onSnapshot(q, (snapshot) => {
      const list: any[] = [];
      snapshot.forEach((doc) => list.push(doc.data()));
      callback(list);
    }, (err) => {
      handleFirestoreError(err, OperationType.GET, "newsletter_subscribers");
    });
  } catch (e) {
    return () => {};
  }
};

// ============================================
// Push & In-App Notification System (Firestore)
// ============================================

export interface NotificationTopics {
  newLaunches: boolean;
  promotions: boolean;
  orderUpdates: boolean;
  priceAlerts: boolean;
}

export interface NotificationSubscription {
  id?: string;
  userId: string;
  userEmail?: string;
  device: string;
  permission: "granted" | "denied" | "default";
  enabled: boolean;
  topics: NotificationTopics;
  updatedAt: string;
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  type: "new_launch" | "sale" | "order_status" | "system";
  targetUrl?: string;
  targetAudience?: string; // "all", "subscribers", or userId
  orderId?: string;
  productId?: number;
  icon?: string;
  readBy?: string[];
  createdAt: string;
}

export const saveNotificationSubscription = async (subscription: NotificationSubscription): Promise<string> => {
  const docId = `sub_${subscription.userId.replace(/[^a-zA-Z0-9_-]/g, "_")}`;
  try {
    const dataToSave = {
      ...subscription,
      id: docId,
      updatedAt: new Date().toISOString()
    };
    await setDoc(doc(db, "notification_subscriptions", docId), dataToSave, { merge: true });
    return docId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `notification_subscriptions/${docId}`);
    return docId;
  }
};

export const subscribeToNotificationPreferences = (
  userId: string,
  callback: (sub: NotificationSubscription | null) => void
) => {
  if (!userId) return () => {};
  const docId = `sub_${userId.replace(/[^a-zA-Z0-9_-]/g, "_")}`;
  try {
    return onSnapshot(doc(db, "notification_subscriptions", docId), (snapshot) => {
      if (snapshot.exists()) {
        callback(snapshot.data() as NotificationSubscription);
      } else {
        callback(null);
      }
    }, (err) => {
      handleFirestoreError(err, OperationType.GET, `notification_subscriptions/${docId}`);
    });
  } catch (e) {
    return () => {};
  }
};

export const subscribeToAllNotificationSubscriptions = (
  callback: (subscriptions: NotificationSubscription[]) => void
) => {
  try {
    const q = query(collection(db, "notification_subscriptions"));
    return onSnapshot(q, (snapshot) => {
      const list: NotificationSubscription[] = [];
      snapshot.forEach((docSnap) => {
        list.push(docSnap.data() as NotificationSubscription);
      });
      callback(list);
    }, (err) => {
      handleFirestoreError(err, OperationType.GET, "notification_subscriptions");
    });
  } catch (e) {
    return () => {};
  }
};

export const subscribeToAppNotifications = (
  callback: (notifications: AppNotification[]) => void
) => {
  try {
    const q = query(collection(db, "notifications"));
    return onSnapshot(q, (snapshot) => {
      const list: AppNotification[] = [];
      snapshot.forEach((docSnap) => {
        list.push({ id: docSnap.id, ...docSnap.data() } as AppNotification);
      });
      // Sort newest first
      list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      callback(list);
    }, (err) => {
      handleFirestoreError(err, OperationType.GET, "notifications");
    });
  } catch (e) {
    return () => {};
  }
};

export const broadcastAppNotification = async (
  notification: Omit<AppNotification, "id" | "createdAt">
): Promise<string> => {
  const notifId = `notif_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  try {
    const docData: AppNotification = {
      ...notification,
      id: notifId,
      readBy: [],
      createdAt: new Date().toISOString()
    };
    await setDoc(doc(db, "notifications", notifId), docData);
    return notifId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `notifications/${notifId}`);
    return notifId;
  }
};

export const markNotificationAsRead = async (
  notificationId: string,
  userId: string
) => {
  if (!notificationId || !userId) return;
  try {
    const notifRef = doc(db, "notifications", notificationId);
    const snap = await getDoc(notifRef);
    if (snap.exists()) {
      const currentReadBy: string[] = snap.data()?.readBy || [];
      if (!currentReadBy.includes(userId)) {
        await updateDoc(notifRef, {
          readBy: [...currentReadBy, userId]
        });
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `notifications/${notificationId}`);
  }
};

export const deleteAppNotification = async (notificationId: string) => {
  if (!notificationId) return;
  try {
    await deleteDoc(doc(db, "notifications", notificationId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `notifications/${notificationId}`);
  }
};





export const saveWishlistToFirestore = async (userId: string, productIds: number[]) => {
  if (!userId) return;
  try {
    const docRef = doc(db, "wishlists", userId);
    await setDoc(docRef, {
      userId,
      productIds,
      updatedAt: new Date().toISOString()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `wishlists/${userId}`);
  }
};

export const subscribeToWishlist = (
  userId: string,
  callback: (productIds: number[]) => void
) => {
  if (!userId) return () => {};
  try {
    const docRef = doc(db, "wishlists", userId);
    return onSnapshot(docRef, (snap) => {
      if (snap.exists()) {
        callback(snap.data()?.productIds || []);
      }
    }, (err) => {
      handleFirestoreError(err, OperationType.GET, `wishlists/${userId}`);
    });
  } catch (e) {
    return () => {};
  }
};

// ================= PERSONALIZED RECOMMENDATION PROFILE SYNC =================
export interface FirestoreRecommendationProfile {
  userId: string;
  browsingHistory: number[];
  purchasedHistory: number[];
  preferredDemographics?: string[];
  lastActive: string;
}

export const saveRecommendationProfileToFirestore = async (
  userId: string,
  data: Partial<FirestoreRecommendationProfile>
) => {
  if (!userId) return;
  try {
    const docRef = doc(db, "recommendation_profiles", userId);
    await setDoc(docRef, {
      ...data,
      userId,
      lastActive: new Date().toISOString()
    }, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `recommendation_profiles/${userId}`);
  }
};

export const fetchRecommendationProfileFromFirestore = async (
  userId: string
): Promise<FirestoreRecommendationProfile | null> => {
  if (!userId) return null;
  try {
    const docRef = doc(db, "recommendation_profiles", userId);
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      return snap.data() as FirestoreRecommendationProfile;
    }
    return null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `recommendation_profiles/${userId}`);
    return null;
  }
};

