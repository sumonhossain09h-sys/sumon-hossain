export interface Product {
  id: number;
  title: string;
  price: string;
  numericPrice: number;
  image: string;
  category: string;
  rating: number;
  reviewCount: number;
  description: string;
  tags: string[];
  sizes: string[];
  colors: string[];
}

export interface Review {
  id: string;
  productId: number;
  productTitle?: string;
  userId?: string;
  userName: string;
  userEmail?: string;
  rating: number; // 1 to 5
  title?: string;
  comment: string;
  date: string;
  verified: boolean;
  status: "approved" | "pending" | "rejected";
  featured?: boolean;
  helpfulCount?: number;
  fitFeedback?: "Too Small" | "True to Size" | "Too Large";
  qualityRating?: number;
  deliveryRating?: number;
  adminReply?: {
    message: string;
    date: string;
    adminName: string;
  };
}

export interface CartItem {
  id: string;
  product: Product;
  size: string;
  color: string;
  quantity: number;
}

export interface ReferralProfile {
  id: string; // usually userId
  userId: string;
  userName: string;
  userEmail?: string;
  referralCode: string;
  totalReferredCount: number;
  totalRewardsEarned: number; // in BDT
  availableBalance: number; // in BDT
  redeemedBalance: number; // in BDT
  updatedAt: string;
}

export interface Referral {
  id: string;
  referralCode: string;
  referrerId: string;
  referrerName: string;
  referredUserName?: string;
  referredUserEmail?: string;
  orderId: string;
  orderTotal: number; // BDT
  discountApplied: number; // BDT (e.g. 15%)
  rewardEarned: number; // BDT (e.g. 250)
  status: "completed" | "pending" | "cancelled";
  date: string;
}

export interface RewardRedemption {
  id: string;
  userId: string;
  userEmail?: string;
  amount: number; // BDT
  orderId?: string;
  couponCode?: string;
  status: "applied" | "generated" | "used";
  date: string;
}

