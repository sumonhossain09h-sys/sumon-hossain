import React, { createContext, useContext, useState, useEffect } from "react";
import { Product, Review, CartItem, ReferralProfile, Referral, RewardRedemption } from "../types";
import { INITIAL_PRODUCTS, INITIAL_REVIEWS } from "../data/products";
import { INITIAL_REFERRAL_PROFILES, INITIAL_REFERRALS, INITIAL_REDEMPTIONS } from "../data/referrals";
import { 
  auth, 
  signInWithGoogle, 
  logoutFirebase, 
  testFirestoreConnection,
  saveReviewToFirestore, 
  updateReviewInFirestore, 
  deleteReviewFromFirestore, 
  subscribeToFirestoreReviews,
  saveReferralProfileToFirestore,
  saveReferralRecordToFirestore,
  saveRewardRedemptionToFirestore,
  subscribeToReferralProfiles,
  subscribeToReferrals,
  subscribeToRewardRedemptions,
  broadcastAppNotification
} from "../lib/firebase";
import { triggerNativeNotification } from "../lib/pushNotifications";
import { onAuthStateChanged, User } from "firebase/auth";

interface AddReviewParams {
  productId: number;
  productTitle?: string;
  userName: string;
  userEmail?: string;
  userId?: string;
  rating: number;
  title?: string;
  comment: string;
  verified?: boolean;
  fitFeedback?: "Too Small" | "True to Size" | "Too Large";
  qualityRating?: number;
  deliveryRating?: number;
  status?: "approved" | "pending" | "rejected";
}

interface ProductRatingStats {
  average: string;
  numericAverage: number;
  count: number;
  breakdown: { [key: number]: number };
  fitBreakdown: { [key: string]: number };
}

export interface AppliedReferral {
  code: string;
  percent: number;
  discount: number;
  referrerName: string;
  referrerId: string;
}

export interface CheckoutResult {
  orderId: string;
  subtotal: number;
  discount: number;
  rewardsUsed: number;
  deliveryFee: number;
  finalTotal: number;
  rewardEarnedByReferrer: number;
  referrerName?: string;
  customerName: string;
}

interface ShopContextType {
  products: Product[];
  reviews: Review[];
  allReviews: Review[];
  wishlist: number[];
  browsingHistory: number[];
  purchasedHistory: number[];
  cart: CartItem[];
  currentUser: User | null;
  loginWithGoogle: () => Promise<any>;
  logoutUser: () => Promise<void>;
  markAsPurchased: (productId: number) => void;
  toggleWishlist: (productId: number) => void;
  addToBrowsingHistory: (productId: number) => void;
  addToCart: (product: Product, size: string, color: string) => void;
  removeFromCart: (cartItemId: string) => void;
  clearCart: () => void;
  addReview: (params: AddReviewParams) => void;
  updateReviewStatus: (reviewId: string, status: "approved" | "pending" | "rejected") => void;
  toggleFeaturedReview: (reviewId: string) => void;
  addAdminReply: (reviewId: string, message: string, adminName?: string) => void;
  deleteReview: (reviewId: string) => void;
  voteHelpful: (reviewId: string) => void;
  getProductRatingStats: (productId: number) => ProductRatingStats;
  getRecommendations: () => Product[];
  isWishlistOpen: boolean;
  setIsWishlistOpen: (open: boolean) => void;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  selectedProduct: Product | null;
  setSelectedProduct: (product: Product | null) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;

  // Referral Program & Rewards Wallet
  referralProfile: ReferralProfile | null;
  allReferralProfiles: ReferralProfile[];
  referrals: Referral[];
  allReferrals: Referral[];
  redemptions: RewardRedemption[];
  allRedemptions: RewardRedemption[];
  appliedReferral: AppliedReferral | null;
  useRewardBalance: boolean;
  setUseRewardBalance: (use: boolean) => void;
  isReferralModalOpen: boolean;
  setIsReferralModalOpen: (open: boolean) => void;
  applyReferralCode: (code: string, currentSubtotal: number) => { success: boolean; message: string; discount?: number };
  removeReferralCode: () => void;
  redeemRewardVoucher: (amount: number) => Promise<{ success: boolean; message: string; couponCode?: string }>;
  completeCheckoutOrder: (customerDetails: { name: string; phone: string; address: string; email?: string }) => Promise<CheckoutResult>;

  // Size Guide Modal Overlay State
  isSizeGuideOpen: boolean;
  setIsSizeGuideOpen: (open: boolean) => void;
  sizeGuideCategory: string | null;
  setSizeGuideCategory: (category: string | null) => void;
  openSizeGuide: (categoryOrTitle?: string, onSelectSize?: (size: string) => void) => void;
  closeSizeGuide: () => void;
  sizeGuideSelectCallback: ((size: string) => void) | null;
}

const ShopContext = createContext<ShopContextType | undefined>(undefined);

export function ShopProvider({ children }: { children: React.ReactNode }) {
  const [products] = useState<Product[]>(INITIAL_PRODUCTS);
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  const [allReviews, setAllReviews] = useState<Review[]>(() => {
    const saved = localStorage.getItem("swapno_reviews");
    return saved ? JSON.parse(saved) : INITIAL_REVIEWS;
  });

  const [wishlist, setWishlist] = useState<number[]>(() => {
    const saved = localStorage.getItem("swapno_wishlist");
    return saved ? JSON.parse(saved) : [];
  });

  const [browsingHistory, setBrowsingHistory] = useState<number[]>(() => {
    const saved = localStorage.getItem("swapno_browsing");
    return saved ? JSON.parse(saved) : [];
  });

  const [purchasedHistory, setPurchasedHistory] = useState<number[]>(() => {
    const saved = localStorage.getItem("swapno_purchased");
    return saved ? JSON.parse(saved) : [1, 2, 3]; // Default initial verified purchases for demo
  });

  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem("swapno_cart");
    return saved ? JSON.parse(saved) : [];
  });

  const [helpfulVoted, setHelpfulVoted] = useState<string[]>(() => {
    const saved = localStorage.getItem("swapno_helpful_votes");
    return saved ? JSON.parse(saved) : [];
  });

  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  // Referral Program State
  const [isReferralModalOpen, setIsReferralModalOpen] = useState(false);
  const [appliedReferral, setAppliedReferral] = useState<AppliedReferral | null>(() => {
    const saved = localStorage.getItem("swapno_applied_ref_data");
    return saved ? JSON.parse(saved) : null;
  });
  const [useRewardBalance, setUseRewardBalance] = useState(false);

  // Size Guide Modal Overlay State
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);
  const [sizeGuideCategory, setSizeGuideCategory] = useState<string | null>(null);
  const [sizeGuideSelectCallback, setSizeGuideSelectCallback] = useState<((size: string) => void) | null>(null);

  const openSizeGuide = (categoryOrTitle?: string, onSelectSize?: (size: string) => void) => {
    setSizeGuideCategory(categoryOrTitle || null);
    if (onSelectSize) {
      setSizeGuideSelectCallback(() => onSelectSize);
    } else {
      setSizeGuideSelectCallback(null);
    }
    setIsSizeGuideOpen(true);
  };

  const closeSizeGuide = () => {
    setIsSizeGuideOpen(false);
    setSizeGuideSelectCallback(null);
  };

  // All referral profiles (synced with Firestore & initialized with seed data)
  const [allReferralProfiles, setAllReferralProfiles] = useState<ReferralProfile[]>(() => {
    const saved = localStorage.getItem("swapno_all_referral_profiles");
    return saved ? JSON.parse(saved) : INITIAL_REFERRAL_PROFILES;
  });

  // All referral logs
  const [allReferrals, setAllReferrals] = useState<Referral[]>(() => {
    const saved = localStorage.getItem("swapno_all_referrals");
    return saved ? JSON.parse(saved) : INITIAL_REFERRALS;
  });

  // All reward redemptions
  const [allRedemptions, setAllRedemptions] = useState<RewardRedemption[]>(() => {
    const saved = localStorage.getItem("swapno_all_redemptions");
    return saved ? JSON.parse(saved) : INITIAL_REDEMPTIONS;
  });

  // Test Firestore Connection on App boot
  useEffect(() => {
    testFirestoreConnection();
  }, []);

  // Listen to Firebase Auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
    });
    return () => unsubscribe();
  }, []);

  // Synchronize with Firestore real-time collection
  useEffect(() => {
    const unsubscribe = subscribeToFirestoreReviews((remoteReviews) => {
      if (remoteReviews && remoteReviews.length > 0) {
        setAllReviews(prev => {
          // Merge remote reviews with any local-only ones preserving IDs
          const map = new Map<string, Review>();
          prev.forEach(r => map.set(r.id, r));
          remoteReviews.forEach(r => map.set(r.id, r as Review));
          return Array.from(map.values());
        });
      }
    });
    return () => unsubscribe();
  }, []);

  // Synchronize with Firestore real-time referral collections
  useEffect(() => {
    const unsubProfiles = subscribeToReferralProfiles((profiles) => {
      if (profiles && profiles.length > 0) {
        setAllReferralProfiles(prev => {
          const map = new Map<string, ReferralProfile>();
          prev.forEach(p => map.set(p.userId || p.id, p));
          profiles.forEach(p => map.set(p.userId || p.id, p as ReferralProfile));
          return Array.from(map.values());
        });
      }
    });

    const unsubReferrals = subscribeToReferrals((remoteReferrals) => {
      if (remoteReferrals && remoteReferrals.length > 0) {
        setAllReferrals(prev => {
          const map = new Map<string, Referral>();
          prev.forEach(r => map.set(r.id, r));
          remoteReferrals.forEach(r => map.set(r.id, r as Referral));
          return Array.from(map.values());
        });
      }
    });

    const unsubRedemptions = subscribeToRewardRedemptions((remoteRedemptions) => {
      if (remoteRedemptions && remoteRedemptions.length > 0) {
        setAllRedemptions(prev => {
          const map = new Map<string, RewardRedemption>();
          prev.forEach(r => map.set(r.id, r));
          remoteRedemptions.forEach(r => map.set(r.id, r as RewardRedemption));
          return Array.from(map.values());
        });
      }
    });

    return () => {
      unsubProfiles();
      unsubReferrals();
      unsubRedemptions();
    };
  }, []);

  useEffect(() => {
    localStorage.setItem("swapno_wishlist", JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    localStorage.setItem("swapno_browsing", JSON.stringify(browsingHistory));
  }, [browsingHistory]);

  useEffect(() => {
    localStorage.setItem("swapno_purchased", JSON.stringify(purchasedHistory));
  }, [purchasedHistory]);

  useEffect(() => {
    localStorage.setItem("swapno_cart", JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem("swapno_reviews", JSON.stringify(allReviews));
  }, [allReviews]);

  useEffect(() => {
    localStorage.setItem("swapno_helpful_votes", JSON.stringify(helpfulVoted));
  }, [helpfulVoted]);

  useEffect(() => {
    localStorage.setItem("swapno_all_referral_profiles", JSON.stringify(allReferralProfiles));
  }, [allReferralProfiles]);

  useEffect(() => {
    localStorage.setItem("swapno_all_referrals", JSON.stringify(allReferrals));
  }, [allReferrals]);

  useEffect(() => {
    localStorage.setItem("swapno_all_redemptions", JSON.stringify(allRedemptions));
  }, [allRedemptions]);

  useEffect(() => {
    if (appliedReferral) {
      localStorage.setItem("swapno_applied_ref_data", JSON.stringify(appliedReferral));
    } else {
      localStorage.removeItem("swapno_applied_ref_data");
    }
  }, [appliedReferral]);

  // Handle URL referral param e.g. ?ref=SWAPNO-ARIF-78
  useEffect(() => {
    if (typeof window !== "undefined") {
      const urlParams = new URLSearchParams(window.location.search);
      const refCode = urlParams.get("ref");
      if (refCode) {
        const cleanCode = refCode.trim().toUpperCase();
        const matched = allReferralProfiles.find(p => p.referralCode.toUpperCase() === cleanCode);
        if (matched) {
          setAppliedReferral({
            code: matched.referralCode,
            percent: 15,
            discount: 0,
            referrerName: matched.userName,
            referrerId: matched.userId
          });
        }
      }
    }
  }, [allReferralProfiles]);

  // Active customer's referral profile
  const currentUserId = currentUser ? currentUser.uid : "user-arif-101";

  const referralProfile: ReferralProfile = React.useMemo(() => {
    const existing = allReferralProfiles.find(p => p.userId === currentUserId || (currentUser && p.userEmail === currentUser.email));
    if (existing) return existing;

    const userName = currentUser?.displayName || currentUser?.email?.split("@")[0] || "Valued Shopper";
    const cleanPrefix = userName.replace(/[^a-zA-Z]/g, "").slice(0, 5).toUpperCase() || "SWAPNO";
    const randDigits = Math.floor(10 + Math.random() * 90);
    const newCode = `SWAPNO-${cleanPrefix}-${randDigits}`;

    const newProfile: ReferralProfile = {
      id: currentUserId,
      userId: currentUserId,
      userName,
      userEmail: currentUser?.email || undefined,
      referralCode: newCode,
      totalReferredCount: 0,
      totalRewardsEarned: 0,
      availableBalance: 0,
      redeemedBalance: 0,
      updatedAt: new Date().toISOString()
    };

    saveReferralProfileToFirestore(newProfile);
    return newProfile;
  }, [allReferralProfiles, currentUserId, currentUser]);

  const referrals = allReferrals.filter(r => r.referrerId === referralProfile?.userId || r.referralCode === referralProfile?.referralCode);
  const redemptions = allRedemptions.filter(rd => rd.userId === referralProfile?.userId);

  // Approved reviews for regular customer view
  const reviews = allReviews.filter(r => r.status === "approved");

  const toggleWishlist = (productId: number) => {
    setWishlist(prev => 
      prev.includes(productId) ? prev.filter(id => id !== productId) : [...prev, productId]
    );
  };

  const addToBrowsingHistory = (productId: number) => {
    setBrowsingHistory(prev => {
      const filtered = prev.filter(id => id !== productId);
      return [productId, ...filtered].slice(0, 10);
    });
  };

  const addToCart = (product: Product, size: string, color: string) => {
    const cartItemId = `${product.id}-${size}-${color}`;
    setCart(prev => {
      const existing = prev.find(item => item.id === cartItemId);
      if (existing) {
        return prev.map(item => item.id === cartItemId ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { id: cartItemId, product, size, color, quantity: 1 }];
    });
    setPurchasedHistory(prev => Array.from(new Set([product.id, ...prev])));
  };

  const removeFromCart = (cartItemId: string) => {
    setCart(prev => prev.filter(item => item.id !== cartItemId));
  };

  const clearCart = () => {
    setCart([]);
  };

  const loginWithGoogle = async () => {
    try {
      const cred = await signInWithGoogle();
      return cred.user;
    } catch (err) {
      console.error("Login with Google error:", err);
      throw err;
    }
  };

  const logoutUser = async () => {
    await logoutFirebase();
  };

  const markAsPurchased = (productId: number) => {
    setPurchasedHistory(prev => Array.from(new Set([productId, ...prev])));
  };

  const addReview = (params: AddReviewParams) => {
    const targetProduct = products.find(p => p.id === params.productId);
    const newRevId = "rev-" + Date.now();
    const isVerifiedPurchase = params.verified ?? purchasedHistory.includes(params.productId);

    const newRev: Review = {
      id: newRevId,
      productId: params.productId,
      productTitle: params.productTitle || targetProduct?.title || "পণ্য",
      userName: params.userName.trim() || (currentUser?.displayName || "গ্রাহক"),
      userEmail: params.userEmail?.trim() || (currentUser?.email || undefined),
      userId: params.userId || currentUser?.uid,
      rating: params.rating,
      title: params.title?.trim() || "",
      comment: params.comment.trim(),
      date: new Date().toISOString().split("T")[0],
      verified: isVerifiedPurchase,
      status: params.status || "approved", // auto-approved or pending based on admin preference
      featured: false,
      helpfulCount: 0,
      fitFeedback: params.fitFeedback || "True to Size",
      qualityRating: params.qualityRating || params.rating,
      deliveryRating: params.deliveryRating || 5
    };

    setAllReviews(prev => [newRev, ...prev]);

    // Persist to Cloud Firestore
    saveReviewToFirestore(newRev).catch(err => {
      console.log("Firestore review save background notice:", err);
    });
  };

  const updateReviewStatus = (reviewId: string, status: "approved" | "pending" | "rejected") => {
    setAllReviews(prev => prev.map(r => r.id === reviewId ? { ...r, status } : r));
    updateReviewInFirestore(reviewId, { status }).catch(err => {
      console.log("Firestore update status error:", err);
    });
  };

  const toggleFeaturedReview = (reviewId: string) => {
    let nextFeatured = false;
    setAllReviews(prev => prev.map(r => {
      if (r.id === reviewId) {
        nextFeatured = !r.featured;
        return { ...r, featured: nextFeatured };
      }
      return r;
    }));
    updateReviewInFirestore(reviewId, { featured: nextFeatured }).catch(err => {
      console.log("Firestore toggle featured error:", err);
    });
  };

  const addAdminReply = (reviewId: string, message: string, adminName: string = "স্বপ্ন কুঠির কাস্টমার সাপোর্ট") => {
    const replyData = {
      message,
      date: new Date().toISOString().split("T")[0],
      adminName
    };
    setAllReviews(prev => prev.map(r => {
      if (r.id === reviewId) {
        return {
          ...r,
          adminReply: replyData
        };
      }
      return r;
    }));
    updateReviewInFirestore(reviewId, { adminReply: replyData }).catch(err => {
      console.log("Firestore admin reply error:", err);
    });
  };

  const deleteReview = (reviewId: string) => {
    setAllReviews(prev => prev.filter(r => r.id !== reviewId));
    deleteReviewFromFirestore(reviewId).catch(err => {
      console.log("Firestore delete review error:", err);
    });
  };

  const voteHelpful = (reviewId: string) => {
    if (helpfulVoted.includes(reviewId)) return;
    setHelpfulVoted(prev => [...prev, reviewId]);
    let newCount = 1;
    setAllReviews(prev => prev.map(r => {
      if (r.id === reviewId) {
        newCount = (r.helpfulCount || 0) + 1;
        return { ...r, helpfulCount: newCount };
      }
      return r;
    }));
    updateReviewInFirestore(reviewId, { helpfulCount: newCount }).catch(err => {
      console.log("Firestore vote helpful error:", err);
    });
  };

  const getProductRatingStats = (productId: number): ProductRatingStats => {
    const productReviews = allReviews.filter(r => r.productId === productId && r.status === "approved");
    const targetProduct = products.find(p => p.id === productId);

    const breakdown: { [key: number]: number } = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    const fitBreakdown: { [key: string]: number } = { "True to Size": 0, "Too Small": 0, "Too Large": 0 };

    if (productReviews.length === 0) {
      const baseRating = targetProduct ? targetProduct.rating : 4.8;
      const rounded = Math.round(baseRating);
      breakdown[rounded] = 1;
      return {
        average: baseRating.toFixed(1),
        numericAverage: baseRating,
        count: targetProduct?.reviewCount || 0,
        breakdown,
        fitBreakdown: { "True to Size": 100, "Too Small": 0, "Too Large": 0 }
      };
    }

    let sum = 0;
    productReviews.forEach(r => {
      sum += r.rating;
      const star = Math.max(1, Math.min(5, Math.round(r.rating)));
      breakdown[star] = (breakdown[star] || 0) + 1;
      if (r.fitFeedback) {
        fitBreakdown[r.fitFeedback] = (fitBreakdown[r.fitFeedback] || 0) + 1;
      }
    });

    const avg = sum / productReviews.length;
    return {
      average: avg.toFixed(1),
      numericAverage: avg,
      count: productReviews.length,
      breakdown,
      fitBreakdown
    };
  };

  // Personalized Recommendation Engine
  const getRecommendations = (): Product[] => {
    // Collect categories and tags from browsing history and purchases
    const interactedIds = Array.from(new Set([...browsingHistory, ...purchasedHistory]));
    const interactedProducts = products.filter(p => interactedIds.includes(p.id));
    
    const favoriteCategories: Record<string, number> = {};
    const favoriteTags: Record<string, number> = {};

    interactedProducts.forEach(p => {
      favoriteCategories[p.category] = (favoriteCategories[p.category] || 0) + 2;
      p.tags.forEach(t => {
        favoriteTags[t] = (favoriteTags[t] || 0) + 1;
      });
    });

    // Score all products
    const scored = products.map(p => {
      let score = p.rating * 2; // base score on rating
      if (favoriteCategories[p.category]) {
        score += favoriteCategories[p.category] * 3;
      }
      p.tags.forEach(t => {
        if (favoriteTags[t]) score += favoriteTags[t] * 1.5;
      });
      // boost if in wishlist
      if (wishlist.includes(p.id)) score += 5;
      return { product: p, score };
    });

    scored.sort((a, b) => b.score - a.score);
    return scored.map(s => s.product);
  };

  // Referral Code Application Logic
  const applyReferralCode = (code: string, currentSubtotal: number) => {
    const clean = code.trim().toUpperCase();
    if (!clean) {
      return { success: false, message: "অনুগ্রহ করে একটি রেফারেল কোড লিখুন।" };
    }

    if (referralProfile && referralProfile.referralCode.toUpperCase() === clean) {
      return { 
        success: false, 
        message: "আপনি নিজের রেফারেল কোড ব্যবহার করতে পারবেন না! বন্ধুদের শেয়ার করে ৳২৫০ রিওয়ার্ড জিতে নিন।" 
      };
    }

    const matchedProfile = allReferralProfiles.find(p => p.referralCode.toUpperCase() === clean);
    if (!matchedProfile) {
      return { 
        success: false, 
        message: "রেফারেল কোডটি পাওয়া যায়নি। কোডটি সঠিক কিনা যাচাই করুন।" 
      };
    }

    const discountAmount = Math.round(currentSubtotal * 0.15);

    const applied: AppliedReferral = {
      code: matchedProfile.referralCode,
      percent: 15,
      discount: discountAmount,
      referrerName: matchedProfile.userName,
      referrerId: matchedProfile.userId
    };

    setAppliedReferral(applied);
    return {
      success: true,
      message: `অভিনন্দন! ${matchedProfile.userName}-এর রেফারেল কোড সক্রিয় হয়েছে। আপনি পাচ্ছেন ১৫% (৳${discountAmount}) বিশেষ ছাড়!`,
      discount: discountAmount
    };
  };

  const removeReferralCode = () => {
    setAppliedReferral(null);
  };

  // Redeem reward points for voucher
  const redeemRewardVoucher = async (amount: number) => {
    if (!referralProfile || referralProfile.availableBalance < amount) {
      return { success: false, message: "আপনার একাউন্টে পর্যাপ্ত রিওয়ার্ড ব্যালেন্স নেই।" };
    }

    const voucherCode = `REWARD-${amount}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
    const newRedemption: RewardRedemption = {
      id: `rdm-${Date.now()}`,
      userId: referralProfile.userId,
      userEmail: referralProfile.userEmail,
      amount,
      couponCode: voucherCode,
      status: "generated",
      date: new Date().toISOString().split("T")[0]
    };

    const updatedProfile: ReferralProfile = {
      ...referralProfile,
      availableBalance: referralProfile.availableBalance - amount,
      redeemedBalance: referralProfile.redeemedBalance + amount,
      updatedAt: new Date().toISOString()
    };

    setAllReferralProfiles(prev => prev.map(p => p.userId === referralProfile.userId ? updatedProfile : p));
    setAllRedemptions(prev => [newRedemption, ...prev]);

    await saveReferralProfileToFirestore(updatedProfile);
    await saveRewardRedemptionToFirestore(newRedemption);

    return {
      success: true,
      message: `৳${amount} মূল্যের রিওয়ার্ড ভাউচার সফলভাবে তৈরি হয়েছে! ভাউচার কোড: ${voucherCode}`,
      couponCode: voucherCode
    };
  };

  // Complete Checkout with Referral and Rewards Tracking
  const completeCheckoutOrder = async (customerDetails: { name: string; phone: string; address: string; email?: string }): Promise<CheckoutResult> => {
    const subtotal = cart.reduce((sum, item) => {
      const num = item.product.numericPrice || parseInt(item.product.price.replace(/[^\d]/g, "")) || 0;
      return sum + (num * item.quantity);
    }, 0);

    const deliveryFee = 60;
    
    let referralDiscount = 0;
    if (appliedReferral) {
      referralDiscount = Math.round(subtotal * 0.15);
    }

    let rewardsUsed = 0;
    if (useRewardBalance && referralProfile && referralProfile.availableBalance > 0) {
      const payableBeforeRewards = Math.max(0, subtotal - referralDiscount + deliveryFee);
      rewardsUsed = Math.min(referralProfile.availableBalance, payableBeforeRewards);
    }

    const finalTotal = Math.max(0, subtotal - referralDiscount + deliveryFee - rewardsUsed);
    const orderId = `ORD-SK-${Math.floor(1000 + Math.random() * 9000)}`;
    const today = new Date().toISOString().split("T")[0];

    let rewardEarnedByReferrer = 0;

    // 1. If Referral Code was applied, log the referral and award ৳250 to the referrer!
    if (appliedReferral) {
      rewardEarnedByReferrer = 250;

      const newReferralRecord: Referral = {
        id: `ref-${Date.now()}`,
        referralCode: appliedReferral.code,
        referrerId: appliedReferral.referrerId,
        referrerName: appliedReferral.referrerName,
        referredUserName: customerDetails.name,
        referredUserEmail: customerDetails.email || `${customerDetails.phone}@customer.com`,
        orderId,
        orderTotal: finalTotal,
        discountApplied: referralDiscount,
        rewardEarned: rewardEarnedByReferrer,
        status: "completed",
        date: today
      };

      setAllReferrals(prev => [newReferralRecord, ...prev]);
      saveReferralRecordToFirestore(newReferralRecord).catch(e => console.log("Referral log notice:", e));

      setAllReferralProfiles(prev => prev.map(p => {
        if (p.userId === appliedReferral.referrerId || p.referralCode.toUpperCase() === appliedReferral.code.toUpperCase()) {
          const updated: ReferralProfile = {
            ...p,
            totalReferredCount: p.totalReferredCount + 1,
            totalRewardsEarned: p.totalRewardsEarned + rewardEarnedByReferrer,
            availableBalance: p.availableBalance + rewardEarnedByReferrer,
            updatedAt: new Date().toISOString()
          };
          saveReferralProfileToFirestore(updated).catch(e => console.log("Referrer credit notice:", e));
          return updated;
        }
        return p;
      }));
    }

    // 2. If buyer redeemed their own reward balance, log redemption and deduct from profile
    if (rewardsUsed > 0 && referralProfile) {
      const newRedemption: RewardRedemption = {
        id: `rdm-${Date.now()}`,
        userId: referralProfile.userId,
        userEmail: customerDetails.email || referralProfile.userEmail,
        amount: rewardsUsed,
        orderId,
        status: "applied",
        date: today
      };

      setAllRedemptions(prev => [newRedemption, ...prev]);
      saveRewardRedemptionToFirestore(newRedemption).catch(e => console.log("Redemption log notice:", e));

      setAllReferralProfiles(prev => prev.map(p => {
        if (p.userId === referralProfile.userId) {
          const updated: ReferralProfile = {
            ...p,
            availableBalance: Math.max(0, p.availableBalance - rewardsUsed),
            redeemedBalance: p.redeemedBalance + rewardsUsed,
            updatedAt: new Date().toISOString()
          };
          saveReferralProfileToFirestore(updated).catch(e => console.log("Profile deduction notice:", e));
          return updated;
        }
        return p;
      }));
    }

    const purchasedIds = cart.map(item => item.product.id);
    setPurchasedHistory(prev => Array.from(new Set([...prev, ...purchasedIds])));

    setCart([]);
    setAppliedReferral(null);
    setUseRewardBalance(false);
    localStorage.removeItem("swapno_applied_ref_data");

    // Real-Time Push & In-App Notification Dispatch for Order Confirmation
    broadcastAppNotification({
      title: `🎉 অর্ডার #${orderId} নিশ্চিত হয়েছে!`,
      body: `ধন্যবাদ ${customerDetails.name}! আপনার ৳${finalTotal} টাকার অর্ডার সফলভাবে গ্রহণ করা হয়েছে। দ্রুত প্যাকেজিং ও শিপিং আপডেট পাবেন।`,
      type: "order_status",
      targetUrl: "/orders",
      targetAudience: currentUser?.uid || "all",
      orderId
    }).catch(err => console.log("Order push notification notice:", err));

    triggerNativeNotification(
      `🎉 অর্ডার #${orderId} নিশ্চিত হয়েছে!`,
      `ধন্যবাদ ${customerDetails.name}! আপনার ৳${finalTotal} টাকার অর্ডার প্রস্তুত করা হচ্ছে।`,
      "/orders"
    );

    return {
      orderId,
      subtotal,
      discount: referralDiscount,
      rewardsUsed,
      deliveryFee,
      finalTotal,
      rewardEarnedByReferrer,
      referrerName: appliedReferral?.referrerName,
      customerName: customerDetails.name
    };
  };

  return (
    <ShopContext.Provider value={{
      products,
      reviews,
      allReviews,
      wishlist,
      browsingHistory,
      purchasedHistory,
      cart,
      currentUser,
      loginWithGoogle,
      logoutUser,
      markAsPurchased,
      toggleWishlist,
      addToBrowsingHistory,
      addToCart,
      removeFromCart,
      clearCart,
      addReview,
      updateReviewStatus,
      toggleFeaturedReview,
      addAdminReply,
      deleteReview,
      voteHelpful,
      getProductRatingStats,
      getRecommendations,
      isWishlistOpen,
      setIsWishlistOpen,
      isCartOpen,
      setIsCartOpen,
      selectedProduct,
      setSelectedProduct,
      searchQuery,
      setSearchQuery,

      // Referral Program
      referralProfile,
      allReferralProfiles,
      referrals,
      allReferrals,
      redemptions,
      allRedemptions,
      appliedReferral,
      useRewardBalance,
      setUseRewardBalance,
      isReferralModalOpen,
      setIsReferralModalOpen,
      applyReferralCode,
      removeReferralCode,
      redeemRewardVoucher,
      completeCheckoutOrder,

      // Size Guide Modal Overlay
      isSizeGuideOpen,
      setIsSizeGuideOpen,
      sizeGuideCategory,
      setSizeGuideCategory,
      openSizeGuide,
      closeSizeGuide,
      sizeGuideSelectCallback
    }}>
      {children}
    </ShopContext.Provider>
  );
}

export function useShop() {
  const context = useContext(ShopContext);
  if (!context) throw new Error("useShop must be used within ShopProvider");
  return context;
}
