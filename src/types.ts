export interface FabricDetails {
  composition: string;
  gsm: string;
  weaveType: string;
  breathability: string;
  stretch: string;
  careInstructions: string[];
  qcStandard: string;
  shrinkageResistance?: string;
  colorFastness?: string;
}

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
  fabricDetails?: FabricDetails;
  demographic?: "boys" | "girls" | "kids" | "mens" | "unisex";
  subCategory?: "jeans" | "tshirt" | "panjabi" | "chino" | "top" | "dress" | "set";
}

export interface ScoredRecommendation {
  product: Product;
  score: number;
  matchPercentage: number;
  reason: string;
  source: "browsing" | "purchase" | "wishlist" | "collaborative" | "category_affinity";
  demographicGroup?: "boys" | "kids" | "girls_jeans" | "girls_tshirt" | "general";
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

export type InventoryStatus = "in_stock" | "low_stock" | "out_of_stock";

export interface ProductInventory {
  productId: number;
  productTitle: string;
  category: string;
  sku: string;
  totalStock: number;
  sizesStock: { [size: string]: number };
  lowStockThreshold: number;
  status: InventoryStatus;
  lastRestocked: string;
  lastSold?: string;
  totalSold: number;
}

export interface InventoryMovementLog {
  id: string;
  productId: number;
  productTitle: string;
  sku: string;
  change: number; // e.g. -2 or +10
  type: "order_deduction" | "manual_restock" | "threshold_change";
  orderId?: string;
  timestamp: string;
  previousStock: number;
  newStock: number;
  notes?: string;
}
