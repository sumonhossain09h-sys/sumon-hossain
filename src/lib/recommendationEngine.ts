import { Product, ScoredRecommendation } from "../types";

export type RecommendationFilterType = "for_you" | "boys_wear" | "kids_wear" | "girls_jeans_tshirts" | "trending";

export interface UserInteractionState {
  browsingHistory: number[]; // product IDs ordered from most recent to oldest
  purchasedHistory: number[];
  wishlist: number[];
  cartItemIds: number[];
}

export interface UserPreferenceProfile {
  categoryWeights: Record<string, number>;
  tagWeights: Record<string, number>;
  demographicWeights: Record<string, number>;
  subCategoryWeights: Record<string, number>;
  avgPrice: number;
  hasInteractions: boolean;
  mostRecentCategory?: string;
  mostRecentDemographic?: string;
}

// Co-occurrence / Association Rules Matrix for Cross-Sell & Collaborative Filtering
const ITEM_ASSOCIATION_MATRIX: Record<number, { relatedIds: number[]; boost: number; reason: string }[]> = {
  // Men's Chino (id: 1) -> T-Shirt (2, 7) or Panjabi
  1: [
    { relatedIds: [2, 7], boost: 3.5, reason: "চিনো প্যান্টের সাথে ক্লাসিক টি-শার্টের ট্রেন্ডি কম্বিনেশন" },
    { relatedIds: [6], boost: 2.5, reason: "প্যান্টস কালেকশনের জনপ্রিয় বিকল্প" }
  ],
  // White T-shirt (id: 2) -> Jeans / Chinos
  2: [
    { relatedIds: [1, 6], boost: 4.0, reason: "টি-শার্টের সাথে এক্সপোর্ট গ্রেড ডেনিম বা চিনোর পারফেক্ট লুক" },
    { relatedIds: [19, 20], boost: 3.0, reason: "ক্যাজুয়াল কটন টি-শার্টের অন্যান্য ভ্যারিয়েন্ট" }
  ],
  // Girls' Jeans (id: 3, 17, 18) -> Girls' T-Shirts (19, 20) & Tops (5, 11)
  3: [
    { relatedIds: [19, 20], boost: 5.0, reason: "হাই-ওয়েস্ট ডেনিমের সাথে প্রিমিয়াম কম্বড কটন টি-শার্টের সেরা পেয়ারিং" },
    { relatedIds: [5, 11], boost: 3.5, reason: "ক্যাজুয়াল টপ ও কুর্তির রুচিশীল সমন্বয়" }
  ],
  17: [
    { relatedIds: [19, 20], boost: 5.0, reason: "রিল্যাক্সড ফ্লেক্স জিন্সের সাথে মানানসই এস্থেটিক টি-শার্ট" },
    { relatedIds: [18, 3], boost: 3.0, reason: "মেয়েদের প্রিমিয়াম ডেনিম কালেকশন" }
  ],
  18: [
    { relatedIds: [19, 20], boost: 5.0, reason: "অ্যাঙ্কল-লেন্থ ডেনিমের সাথে মিনিমালিস্ট কটন টি-শার্ট" },
    { relatedIds: [5], boost: 3.2, reason: "স্মার্ট ক্যাজুয়াল টপের সাথে মানানসই লুক" }
  ],
  // Girls' T-Shirts (19, 20) -> Girls' Jeans (3, 17, 18)
  19: [
    { relatedIds: [17, 18, 3], boost: 5.0, reason: "কটন টি-শার্টের সাথে স্ট্রেচ ডেনিম জিন্সের ক্লাসিক কম্বো" }
  ],
  20: [
    { relatedIds: [17, 18, 3], boost: 5.0, reason: "ওভারসাইজড টি-শার্টের সাথে হাই-ওয়েস্ট জিন্সের নিখুঁত আউটফিট" }
  ],
  // Boys' Polo (12) -> Boys' Chino (13) & Panjabi (14)
  12: [
    { relatedIds: [13], boost: 5.0, reason: "পোলো টি-শার্টের সাথে বয়েজ টুইল চিনো প্যান্টের ম্যাচিং সেট" },
    { relatedIds: [14], boost: 3.5, reason: "ছোটদের উৎসবের প্রিমিয়াম কটন পাঞ্জাবি" }
  ],
  13: [
    { relatedIds: [12], boost: 5.0, reason: "টুইল চিনোর সাথে স্মার্ট পিকে পোলো টি-শার্টের সমন্বয়" },
    { relatedIds: [14], boost: 3.0, reason: "ছেলেদের ফরমাল ও ফেস্টিভ কালেকশন" }
  ],
  // Kids' Dungaree Set (15) -> Kids' Romper (16) & Kids Wear (4, 8)
  15: [
    { relatedIds: [16, 4], boost: 4.5, reason: "ছোটদের ত্বক-বান্ধব অর্গানিক সুতি পোশাকের সেট" },
    { relatedIds: [12, 13], boost: 3.0, reason: "বাচ্চাদের প্রিমিয়াম কোয়ালিটি ড্রেসআপ" }
  ],
  16: [
    { relatedIds: [15, 4], boost: 4.5, reason: "গ্রীষ্মকালীন ব্রীদেবল কটন রম্পার ও কমফোর্ট কালেকশন" }
  ]
};

/**
 * Builds user preference profile using recency-weighted browsing,
 * high-intent wishlists, and confirmed past purchases.
 */
export function buildUserProfile(
  interactions: UserInteractionState,
  allProducts: Product[]
): UserPreferenceProfile {
  const categoryWeights: Record<string, number> = {};
  const tagWeights: Record<string, number> = {};
  const demographicWeights: Record<string, number> = {
    boys: 0,
    kids: 0,
    girls: 0,
    mens: 0,
    unisex: 0
  };
  const subCategoryWeights: Record<string, number> = {};
  let totalInteractedPrices = 0;
  let priceCount = 0;

  const productMap = new Map<number, Product>();
  allProducts.forEach(p => productMap.set(p.id, p));

  // 1. Browsing History: Exponential decay weight (most recent views carry higher impact)
  interactions.browsingHistory.forEach((id, index) => {
    const product = productMap.get(id);
    if (!product) return;

    const recencyWeight = Math.max(0.3, Math.exp(-0.15 * index)); // 1.0, 0.86, 0.74, 0.63...
    categoryWeights[product.category] = (categoryWeights[product.category] || 0) + (1.5 * recencyWeight);
    
    if (product.demographic) {
      demographicWeights[product.demographic] = (demographicWeights[product.demographic] || 0) + (2.0 * recencyWeight);
    }
    if (product.subCategory) {
      subCategoryWeights[product.subCategory] = (subCategoryWeights[product.subCategory] || 0) + (1.8 * recencyWeight);
    }
    product.tags.forEach(t => {
      tagWeights[t] = (tagWeights[t] || 0) + (1.0 * recencyWeight);
    });

    totalInteractedPrices += product.numericPrice;
    priceCount++;
  });

  // 2. Wishlist: High intent (Multiplier: 2.5x)
  interactions.wishlist.forEach(id => {
    const product = productMap.get(id);
    if (!product) return;

    categoryWeights[product.category] = (categoryWeights[product.category] || 0) + 3.0;
    if (product.demographic) {
      demographicWeights[product.demographic] = (demographicWeights[product.demographic] || 0) + 3.5;
    }
    if (product.subCategory) {
      subCategoryWeights[product.subCategory] = (subCategoryWeights[product.subCategory] || 0) + 3.0;
    }
    product.tags.forEach(t => {
      tagWeights[t] = (tagWeights[t] || 0) + 2.0;
    });

    totalInteractedPrices += product.numericPrice;
    priceCount++;
  });

  // 3. Past Purchases: Confirmed conversion (Multiplier: 4.0x)
  interactions.purchasedHistory.forEach(id => {
    const product = productMap.get(id);
    if (!product) return;

    categoryWeights[product.category] = (categoryWeights[product.category] || 0) + 4.5;
    if (product.demographic) {
      demographicWeights[product.demographic] = (demographicWeights[product.demographic] || 0) + 5.0;
    }
    if (product.subCategory) {
      subCategoryWeights[product.subCategory] = (subCategoryWeights[product.subCategory] || 0) + 4.0;
    }
    product.tags.forEach(t => {
      tagWeights[t] = (tagWeights[t] || 0) + 2.5;
    });

    totalInteractedPrices += product.numericPrice;
    priceCount++;
  });

  // 4. Cart items: Active immediate intent (Multiplier: 2.0x)
  interactions.cartItemIds.forEach(id => {
    const product = productMap.get(id);
    if (!product) return;

    categoryWeights[product.category] = (categoryWeights[product.category] || 0) + 2.5;
    if (product.demographic) {
      demographicWeights[product.demographic] = (demographicWeights[product.demographic] || 0) + 2.5;
    }
    if (product.subCategory) {
      subCategoryWeights[product.subCategory] = (subCategoryWeights[product.subCategory] || 0) + 2.0;
    }
    product.tags.forEach(t => {
      tagWeights[t] = (tagWeights[t] || 0) + 1.5;
    });
  });

  const hasInteractions = interactions.browsingHistory.length > 0 || 
                          interactions.wishlist.length > 0 || 
                          interactions.purchasedHistory.length > 0;

  const mostRecentId = interactions.browsingHistory[0];
  const mostRecentProduct = mostRecentId ? productMap.get(mostRecentId) : undefined;

  return {
    categoryWeights,
    tagWeights,
    demographicWeights,
    subCategoryWeights,
    avgPrice: priceCount > 0 ? Math.round(totalInteractedPrices / priceCount) : 1200,
    hasInteractions,
    mostRecentCategory: mostRecentProduct?.category,
    mostRecentDemographic: mostRecentProduct?.demographic
  };
}

/**
 * Computes hybrid recommendations based on Content-Based Filtering (CBF),
 * Collaborative Filtering (CF) co-occurrence matrix, and user demographic interest.
 */
export function generatePersonalizedRecommendations(
  interactions: UserInteractionState,
  allProducts: Product[],
  filterType: RecommendationFilterType = "for_you",
  limit: number = 8
): ScoredRecommendation[] {
  const profile = buildUserProfile(interactions, allProducts);
  const userInteractedSet = new Set([
    ...interactions.browsingHistory,
    ...interactions.wishlist,
    ...interactions.purchasedHistory
  ]);

  // Candidate generation based on requested filter
  let candidates = allProducts;

  if (filterType === "boys_wear") {
    candidates = allProducts.filter(p => 
      p.demographic === "boys" || 
      p.tags.includes("boys") || 
      p.tags.includes("boys_wear") ||
      p.category === "ছেলেদের কালেকশন"
    );
  } else if (filterType === "kids_wear") {
    candidates = allProducts.filter(p => 
      p.demographic === "kids" || 
      p.demographic === "boys" || 
      p.tags.includes("kids") || 
      p.category === "বাচ্চাদের কালেকশন"
    );
  } else if (filterType === "girls_jeans_tshirts") {
    candidates = allProducts.filter(p => 
      p.demographic === "girls" || 
      p.tags.includes("girls_jeans") || 
      p.tags.includes("girls_tshirt") || 
      (p.tags.includes("womens") && (p.subCategory === "jeans" || p.subCategory === "tshirt"))
    );
  }

  const scoredRecommendations: ScoredRecommendation[] = candidates.map(product => {
    let score = 0;
    let primarySource: ScoredRecommendation["source"] = "category_affinity";
    let primaryReason = "রেডবার্ড এক্সপোর্ট কোয়ালিটিতে সর্বাধিক প্রশংসিত";

    // Baseline: Bayesian smoothed product quality (rating & review count)
    const baseQualityScore = (product.rating * 3) + Math.min(product.reviewCount * 0.1, 5);
    score += baseQualityScore;

    // A. Content-Based Matching (CBF)
    // 1. Category affinity
    if (profile.categoryWeights[product.category]) {
      const catBoost = profile.categoryWeights[product.category] * 2.8;
      score += catBoost;
      if (catBoost > 5) {
        primarySource = "category_affinity";
        primaryReason = `${product.category} ক্যাটাগরিতে আপনার আগ্রহের সাথে মানানসই`;
      }
    }

    // 2. Demographic affinity (Boys / Kids / Girls Jeans & Tees)
    if (product.demographic && profile.demographicWeights[product.demographic]) {
      const demoBoost = profile.demographicWeights[product.demographic] * 3.2;
      score += demoBoost;
      if (demoBoost > 6) {
        primarySource = "browsing";
        if (product.demographic === "boys") {
          primaryReason = "ছেলেদের এক্সপোর্ট পোশাকে আপনার সাম্প্রতিক আগ্রহের ভিত্তিতে";
        } else if (product.demographic === "kids") {
          primaryReason = "বাচ্চাদের কোমল অর্গানিক সুতি কালেকশন অনুযায়ী প্রস্তাবিত";
        } else if (product.demographic === "girls") {
          primaryReason = "মেয়েদের ট্রেন্ডি ডেনিম ও কটন টি-শার্টের ম্যাচিং কম্বো";
        }
      }
    }

    // 3. Sub-Category & Tag affinity
    if (product.subCategory && profile.subCategoryWeights[product.subCategory]) {
      score += profile.subCategoryWeights[product.subCategory] * 2.5;
    }

    let tagMatchScore = 0;
    product.tags.forEach(tag => {
      if (profile.tagWeights[tag]) {
        tagMatchScore += profile.tagWeights[tag] * 1.4;
      }
    });
    score += tagMatchScore;

    // B. Collaborative Filtering (CF) & Item Associations
    let cfBoost = 0;
    let cfReason = "";

    // Check if any product the user interacted with has a collaborative association with this item
    userInteractedSet.forEach(interactedId => {
      const rules = ITEM_ASSOCIATION_MATRIX[interactedId];
      if (rules) {
        rules.forEach(rule => {
          if (rule.relatedIds.includes(product.id)) {
            cfBoost += rule.boost * 3.0;
            cfReason = rule.reason;
          }
        });
      }
    });

    if (cfBoost > 0) {
      score += cfBoost;
      primarySource = "collaborative";
      primaryReason = cfReason || "অনুরূপ পোশাক কেনা গ্রাহকদের শীর্ষ পছন্দের সমন্বয়";
    }

    // C. Wishlist & Purchase Direct Association
    if (interactions.wishlist.includes(product.id)) {
      score += 8.0;
      primarySource = "wishlist";
      primaryReason = "আপনার পছন্দের তালিকায় সংরক্ষিত পোশাকের অনুরূপ";
    }

    if (interactions.purchasedHistory.includes(product.id)) {
      // Slight reduction if already bought, unless it's a re-order staple like t-shirts
      if (product.subCategory === "tshirt") {
        score += 3.0;
      } else {
        score -= 5.0;
      }
    }

    // D. Price affinity (Reward products close to the customer's typical price sweet-spot)
    if (profile.hasInteractions) {
      const priceDiffRatio = Math.abs(product.numericPrice - profile.avgPrice) / profile.avgPrice;
      if (priceDiffRatio < 0.3) {
        score += 3.5; // close to customer budget
      }
    }

    // Demographic grouping tag
    let demographicGroup: ScoredRecommendation["demographicGroup"] = "general";
    if (product.demographic === "boys" || product.tags.includes("boys")) {
      demographicGroup = "boys";
    } else if (product.demographic === "kids" || product.tags.includes("kids")) {
      demographicGroup = "kids";
    } else if (product.subCategory === "jeans" && product.demographic === "girls") {
      demographicGroup = "girls_jeans";
    } else if (product.subCategory === "tshirt" && product.demographic === "girls") {
      demographicGroup = "girls_tshirt";
    }

    return {
      product,
      score,
      matchPercentage: 0, // will compute after normalization
      reason: primaryReason,
      source: primarySource,
      demographicGroup
    };
  });

  // Sort by final hybrid score descending
  scoredRecommendations.sort((a, b) => b.score - a.score);

  // Normalize match percentages between 86% and 99% for smooth UX display
  const highestScore = scoredRecommendations[0]?.score || 1;
  const lowestScore = scoredRecommendations[scoredRecommendations.length - 1]?.score || 0;
  const scoreRange = Math.max(1, highestScore - lowestScore);

  scoredRecommendations.forEach(item => {
    const relativeNorm = (item.score - lowestScore) / scoreRange;
    item.matchPercentage = Math.round(86 + relativeNorm * 13);
  });

  return scoredRecommendations.slice(0, limit);
}
