import { useState, FormEvent } from "react";
import { 
  X, Star, ShoppingBag, Heart, CheckCircle2, MessageSquare, Send, 
  ThumbsUp, Filter, Sparkles, User, ShieldCheck, CornerDownRight, LogIn, Ruler
} from "lucide-react";
import { useShop } from "../context/ShopContext";

export default function ProductDetailModal() {
  const { 
    selectedProduct, 
    setSelectedProduct, 
    wishlist, 
    toggleWishlist, 
    addToCart, 
    reviews, 
    addReview,
    voteHelpful,
    purchasedHistory,
    currentUser,
    loginWithGoogle,
    openSizeGuide
  } = useShop();

  if (!selectedProduct) return null;

  const [selectedSize, setSelectedSize] = useState(selectedProduct.sizes[0] || "M");
  const [selectedColor, setSelectedColor] = useState(selectedProduct.colors[0] || "Black");
  const [activeTab, setActiveTab] = useState<"details" | "reviews">("details");

  // Review Filter & Sorting state
  const [starFilter, setStarFilter] = useState<number | "all">("all");
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [sortBy, setSortBy] = useState<"newest" | "helpful" | "highest">("newest");
  const [showWriteForm, setShowWriteForm] = useState(false);

  // Review Form state
  const [userName, setUserName] = useState(currentUser?.displayName || "");
  const [userEmail, setUserEmail] = useState(currentUser?.email || "");
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [fitFeedback, setFitFeedback] = useState<"True to Size" | "Too Small" | "Too Large">("True to Size");
  const [qualityRating, setQualityRating] = useState(5);
  const [deliveryRating, setDeliveryRating] = useState(5);
  const [isVerifiedPurchaser, setIsVerifiedPurchaser] = useState(() => 
    purchasedHistory.includes(selectedProduct.id) || !!currentUser
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedMessage, setSubmittedMessage] = useState(false);
  const [isGoogleSigningIn, setIsGoogleSigningIn] = useState(false);

  const productReviews = reviews.filter(r => r.productId === selectedProduct.id);
  const isWishlisted = wishlist.includes(selectedProduct.id);

  // Ratings calculation & statistics
  const totalReviewsCount = productReviews.length;
  const avgRating = totalReviewsCount > 0 
    ? (productReviews.reduce((acc, r) => acc + r.rating, 0) / totalReviewsCount).toFixed(1)
    : selectedProduct.rating.toFixed(1);

  // Star distribution histogram
  const starCounts: { [key: number]: number } = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  let fitCounts: { [key: string]: number } = { "True to Size": 0, "Too Small": 0, "Too Large": 0 };

  productReviews.forEach(r => {
    const star = Math.max(1, Math.min(5, Math.round(r.rating)));
    starCounts[star] = (starCounts[star] || 0) + 1;
    if (r.fitFeedback) {
      fitCounts[r.fitFeedback] = (fitCounts[r.fitFeedback] || 0) + 1;
    }
  });

  const trueToSizePercent = totalReviewsCount > 0
    ? Math.round(((fitCounts["True to Size"] || 0) / totalReviewsCount) * 100)
    : 95;

  // Filtered and sorted reviews
  const filteredReviews = productReviews.filter(r => {
    const matchesStar = starFilter === "all" || Math.round(r.rating) === starFilter;
    const matchesVerified = !verifiedOnly || r.verified;
    return matchesStar && matchesVerified;
  }).sort((a, b) => {
    if (sortBy === "helpful") return (b.helpfulCount || 0) - (a.helpfulCount || 0);
    if (sortBy === "highest") return b.rating - a.rating;
    return new Date(b.date).getTime() - new Date(a.date).getTime();
  });

  const handleAddToCart = () => {
    addToCart(selectedProduct, selectedSize, selectedColor);
  };

  const handleGoogleLoginForReview = async () => {
    setIsGoogleSigningIn(true);
    try {
      const user = await loginWithGoogle();
      if (user) {
        setUserName(user.displayName || "গ্রাহক");
        setUserEmail(user.email || "");
        setIsVerifiedPurchaser(true);
      }
    } catch (err) {
      console.error("Google sign in error:", err);
    } finally {
      setIsGoogleSigningIn(false);
    }
  };

  const handleReviewSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;

    setIsSubmitting(true);
    const finalName = userName.trim() || currentUser?.displayName || "সন্তুষ্ট ক্রেতা";
    const finalEmail = userEmail.trim() || currentUser?.email || undefined;

    addReview({
      productId: selectedProduct.id,
      productTitle: selectedProduct.title,
      userName: finalName,
      userEmail: finalEmail,
      userId: currentUser?.uid,
      rating,
      title: title.trim() || "চমৎকার প্রোডাক্ট!",
      comment: comment.trim(),
      verified: isVerifiedPurchaser,
      fitFeedback,
      qualityRating,
      deliveryRating,
      status: "approved"
    });

    setTimeout(() => {
      setIsSubmitting(false);
      setTitle("");
      setComment("");
      setSubmittedMessage(true);
      setShowWriteForm(false);
      setTimeout(() => setSubmittedMessage(false), 4000);
    }, 400);
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-md animate-fadeIn"
      onClick={() => setSelectedProduct(null)}
    >
      <div 
        className="bg-white rounded-[2rem] sm:rounded-[2.5rem] w-full max-w-5xl max-h-[92vh] overflow-hidden shadow-2xl border border-neutral-200 flex flex-col md:flex-row relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button 
          onClick={() => setSelectedProduct(null)}
          className="absolute top-4 right-4 z-30 w-10 h-10 rounded-full bg-white/90 hover:bg-white text-neutral-700 shadow-md flex items-center justify-center transition-transform hover:scale-105"
          title="বন্ধ করুন"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Product Media Column */}
        <div className="md:w-5/12 relative bg-neutral-100 min-h-[300px] md:min-h-full flex flex-col">
          <div className="relative flex-1 min-h-[300px]">
            <img 
              src={selectedProduct.image} 
              alt={selectedProduct.title} 
              className="w-full h-full object-cover object-center absolute inset-0"
            />
            <div className="absolute top-5 left-5 flex flex-col gap-2">
              <span className="px-3.5 py-1.5 bg-white/95 backdrop-blur-md rounded-full text-xs font-bold uppercase tracking-wider text-neutral-900 shadow-sm">
                {selectedProduct.category}
              </span>
              <span className="px-3 py-1 bg-emerald-600/95 backdrop-blur-md text-white rounded-full text-[11px] font-bold shadow-sm flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> 100% Export Quality
              </span>
            </div>

            <button
              onClick={() => toggleWishlist(selectedProduct.id)}
              className={`absolute bottom-5 right-5 w-11 h-11 rounded-full flex items-center justify-center backdrop-blur-xl shadow-lg transition-transform hover:scale-110 ${
                isWishlisted ? "bg-rose-600 text-white" : "bg-white/90 text-neutral-700 hover:bg-white"
              }`}
            >
              <Heart className={`w-5 h-5 ${isWishlisted ? "fill-white" : ""}`} />
            </button>
          </div>

          {/* Quick Rating Bar under image */}
          <div className="p-4 bg-white/95 border-t border-neutral-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex items-center text-amber-500">
                <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
                <span className="text-sm font-bold text-neutral-900 ml-1.5">{avgRating}</span>
                <span className="text-xs text-neutral-400 ml-1">/ 5.0</span>
              </div>
              <span className="text-xs text-neutral-500 font-medium">({totalReviewsCount} কাস্টমার রিভিউ)</span>
            </div>
            <button 
              onClick={() => { setActiveTab("reviews"); setShowWriteForm(true); }}
              className="text-xs font-bold text-neutral-900 hover:text-amber-600 underline"
            >
              রিভিউ দিন
            </button>
          </div>
        </div>

        {/* Details & Reviews Column */}
        <div className="md:w-7/12 flex flex-col h-full max-h-[92vh] overflow-hidden bg-white">
          
          {/* Header & Tabs */}
          <div className="p-6 md:p-8 pb-4 border-b border-neutral-100">
            <div className="flex items-center gap-2 mb-2">
              <div className="flex items-center gap-1.5 bg-amber-50 px-3 py-1 rounded-full text-amber-800 text-xs font-bold">
                <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                <span>{avgRating} Stars</span>
                <span className="text-amber-600/70 font-normal">({totalReviewsCount} Reviews)</span>
              </div>
              <span className="text-xs font-semibold text-neutral-600 bg-neutral-100 px-2.5 py-1 rounded-full">
                {trueToSizePercent}% True to Size
              </span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-neutral-900 leading-tight">
              {selectedProduct.title}
            </h2>
            <div className="flex items-baseline gap-3 mt-1">
              <span className="text-2xl font-bold text-neutral-900">{selectedProduct.price}</span>
              <span className="text-xs text-emerald-600 font-bold bg-emerald-50 px-2 py-0.5 rounded">ইন স্টক • দ্রুত ডেলিভারি</span>
            </div>

            {/* Tab Selection Switcher */}
            <div className="flex items-center gap-6 mt-6 border-b border-neutral-100">
              <button
                onClick={() => setActiveTab("details")}
                className={`pb-3 text-sm font-bold transition-all relative ${
                  activeTab === "details" 
                    ? "text-neutral-900 border-b-2 border-neutral-900" 
                    : "text-neutral-400 hover:text-neutral-700"
                }`}
              >
                প্রোডাক্ট স্পেসিফিকেশন ও সাইজ
              </button>
              <button
                onClick={() => setActiveTab("reviews")}
                className={`pb-3 text-sm font-bold transition-all relative flex items-center gap-2 ${
                  activeTab === "reviews" 
                    ? "text-neutral-900 border-b-2 border-neutral-900" 
                    : "text-neutral-400 hover:text-neutral-700"
                }`}
              >
                <span>গ্রাহক রিভিউ ও রেটিং</span>
                <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                  activeTab === "reviews" ? "bg-neutral-900 text-white" : "bg-neutral-100 text-neutral-600"
                }`}>
                  {totalReviewsCount}
                </span>
              </button>
            </div>
          </div>

          {/* Tab Content Area */}
          <div className="flex-1 overflow-y-auto p-6 md:p-8 pt-4 custom-scrollbar space-y-6">
            
            {activeTab === "details" ? (
              <div className="space-y-6">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-400 mb-2">বিবরণ</h4>
                  <p className="text-neutral-600 text-sm leading-relaxed">{selectedProduct.description}</p>
                </div>

                {/* Available Sizes */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <label className="text-xs font-bold uppercase tracking-wider text-neutral-700">সাইজ নির্বাচন করুন</label>
                      <span className="text-xs text-neutral-400 font-normal">• নির্বাচিত: <strong>{selectedSize}</strong></span>
                    </div>

                    {/* Size Guide Trigger */}
                    <button
                      type="button"
                      onClick={() => openSizeGuide(selectedProduct.category || selectedProduct.title, (newSize) => setSelectedSize(newSize))}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 px-3 py-1 rounded-full border border-red-200 transition-all cursor-pointer shadow-xs group"
                      title="মাপের বিস্তারিত চার্ট ও স্মার্ট সাইজ ক্যালকুলেটর দেখুন"
                    >
                      <Ruler className="w-3.5 h-3.5 text-red-600 group-hover:rotate-45 transition-transform" />
                      <span>সাইজ গাইড</span>
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {selectedProduct.sizes.map(size => (
                      <button
                        key={size}
                        onClick={() => setSelectedSize(size)}
                        className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
                          selectedSize === size
                            ? "bg-neutral-900 text-white shadow-md scale-105 ring-2 ring-neutral-900/20"
                            : "bg-neutral-100 text-neutral-700 hover:bg-neutral-200"
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>

                  {/* Size confidence & Return reduction note */}
                  <div className="mt-2.5 flex items-center justify-between text-[11px] text-neutral-500 bg-neutral-50 px-3 py-1.5 rounded-xl border border-neutral-100">
                    <div className="flex items-center gap-1.5 text-emerald-700 font-semibold">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                      <span>{trueToSizePercent}% ক্রেতার মতে সাইজ পারফেক্ট</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => openSizeGuide(selectedProduct.category || selectedProduct.title, (newSize) => setSelectedSize(newSize))}
                      className="text-neutral-700 hover:text-red-600 font-bold underline flex items-center gap-1 cursor-pointer"
                    >
                      <Sparkles className="w-3 h-3 text-amber-500" />
                      <span>উচ্চতা, ওজন ও চেস্টে সাইজ ক্যালকুলেটর</span>
                    </button>
                  </div>
                </div>

                {/* Available Colors */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-2">কালার ভ্যারিয়েন্ট</label>
                  <div className="flex flex-wrap gap-2">
                    {selectedProduct.colors.map(color => (
                      <button
                        key={color}
                        onClick={() => setSelectedColor(color)}
                        className={`px-4 py-2.5 rounded-xl text-xs font-semibold transition-all border ${
                          selectedColor === color
                            ? "bg-neutral-900 text-white border-neutral-900 shadow-md"
                            : "bg-white text-neutral-700 border-neutral-200 hover:bg-neutral-50"
                        }`}
                      >
                        {color}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Fabric & Features Highlights */}
                <div className="bg-neutral-50 rounded-2xl p-5 border border-neutral-100 space-y-3">
                  <h4 className="text-xs font-bold text-neutral-900 uppercase tracking-wider">স্বপ্ন কুঠির গ্যারান্টি</h4>
                  <div className="grid grid-cols-2 gap-3 text-xs text-neutral-600">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span>১০০% প্রিমিয়াম সুতি ফেব্রিক</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span>রং ওঠার ভয় নেই</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span>৭ দিনের সহজ রিটার্ন পলিসি</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span>সারা বাংলাদেশে হোম ডেলিভারি</span>
                    </div>
                  </div>
                </div>

                <div className="pt-2">
                  <button 
                    onClick={handleAddToCart}
                    className="w-full py-4 rounded-2xl bg-neutral-900 text-white font-bold hover:bg-neutral-800 transition-all flex items-center justify-center gap-3 shadow-lg hover:shadow-xl active:scale-[0.99]"
                  >
                    <ShoppingBag className="w-5 h-5" /> কার্টে যোগ করুন • {selectedProduct.price}
                  </button>
                </div>
              </div>
            ) : (
              /* REVIEWS TAB */
              <div className="space-y-6">
                
                {/* 1. Aggregated Ratings & Breakdown Header */}
                <div className="bg-neutral-50 rounded-3xl p-6 border border-neutral-100">
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
                    
                    {/* Score summary */}
                    <div className="sm:col-span-5 text-center sm:text-left sm:border-r sm:border-neutral-200 sm:pr-6">
                      <div className="flex items-baseline justify-center sm:justify-start gap-2">
                        <span className="text-4xl sm:text-5xl font-extrabold text-neutral-900 tracking-tight">{avgRating}</span>
                        <span className="text-neutral-400 font-semibold text-lg">/ 5.0</span>
                      </div>
                      <div className="flex items-center justify-center sm:justify-start gap-1 my-2">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star 
                            key={s} 
                            className={`w-5 h-5 ${
                              s <= Math.round(Number(avgRating)) 
                                ? "text-amber-500 fill-amber-500" 
                                : "text-neutral-200 fill-neutral-100"
                            }`} 
                          />
                        ))}
                      </div>
                      <p className="text-xs text-neutral-500 font-medium">
                        {totalReviewsCount} টি ভেরিফাইড ক্রেতা পর্যালোচনার ভিত্তিতে
                      </p>
                      <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-100/60 text-emerald-800 rounded-full text-xs font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span>{trueToSizePercent}% ক্রেতা ফিটিং নিয়ে সন্তুষ্ট</span>
                      </div>
                    </div>

                    {/* Star Histogram Distribution */}
                    <div className="sm:col-span-7 space-y-2">
                      {[5, 4, 3, 2, 1].map((star) => {
                        const count = starCounts[star] || 0;
                        const pct = totalReviewsCount > 0 ? Math.round((count / totalReviewsCount) * 100) : 0;
                        return (
                          <button
                            key={star}
                            onClick={() => setStarFilter(starFilter === star ? "all" : star)}
                            className={`w-full flex items-center gap-2 text-xs py-1 px-2 rounded-lg transition-colors text-left ${
                              starFilter === star ? "bg-amber-100/80 font-bold" : "hover:bg-neutral-100"
                            }`}
                          >
                            <span className="w-7 flex items-center text-neutral-700 font-medium">
                              {star} <Star className="w-3 h-3 text-amber-500 fill-amber-500 ml-0.5" />
                            </span>
                            <div className="flex-1 bg-neutral-200/80 h-2.5 rounded-full overflow-hidden">
                              <div 
                                className="bg-amber-400 h-full rounded-full transition-all duration-500" 
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <span className="w-8 text-right text-neutral-500 font-medium">{count}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Success Notification */}
                {submittedMessage && (
                  <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs font-semibold flex items-center gap-2.5 animate-fadeIn">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                    <div>
                      <p className="font-bold text-emerald-900">আপনার মূল্যবান রিভিউ সফলভাবে গৃহীত হয়েছে!</p>
                      <p className="text-emerald-700 font-normal">স্বপ্ন কুঠিরে রিভিউ শেয়ার করায় ধন্যবাদ। অন্য ক্রেতারা আপনার মতামত দেখে উপকৃত হবে।</p>
                    </div>
                  </div>
                )}

                {/* Filter and Action Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <div className="flex flex-wrap items-center gap-2">
                    {/* Star filter reset if active */}
                    {starFilter !== "all" && (
                      <button
                        onClick={() => setStarFilter("all")}
                        className="px-3 py-1.5 bg-amber-500 text-white rounded-full text-xs font-bold flex items-center gap-1.5 shadow-sm"
                      >
                        {starFilter} Stars <X className="w-3 h-3" />
                      </button>
                    )}

                    <button
                      onClick={() => setVerifiedOnly(!verifiedOnly)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all border ${
                        verifiedOnly 
                          ? "bg-emerald-600 text-white border-emerald-600 shadow-sm" 
                          : "bg-white text-neutral-600 border-neutral-200 hover:bg-neutral-50"
                      }`}
                    >
                      <ShieldCheck className="w-3.5 h-3.5" /> শুধু ভেরিফাইড ক্রেতা
                    </button>

                    <select 
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as any)}
                      className="px-3 py-1.5 bg-white border border-neutral-200 rounded-full text-xs font-medium text-neutral-700 outline-none hover:bg-neutral-50"
                    >
                      <option value="newest">নতুন রিভিউ আগে</option>
                      <option value="helpful">সবচেয়ে সহায়ক</option>
                      <option value="highest">সর্বোচ্চ রেটিং</option>
                    </select>
                  </div>

                  <button
                    onClick={() => setShowWriteForm(!showWriteForm)}
                    className="px-4 py-2 bg-neutral-900 hover:bg-neutral-800 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm transition-all"
                  >
                    <MessageSquare className="w-3.5 h-3.5 text-amber-400" />
                    {showWriteForm ? "ফর্ম বন্ধ করুন" : "রিভিউ লিখুন"}
                  </button>
                </div>

                {/* 2. Interactive Write Review Form */}
                {showWriteForm && (
                  <form onSubmit={handleReviewSubmit} className="bg-neutral-50 p-6 rounded-3xl border border-neutral-200 space-y-4 animate-fadeIn">
                    <div className="flex items-center justify-between border-b border-neutral-200/80 pb-3">
                      <div>
                        <h4 className="font-bold text-sm text-neutral-900 flex items-center gap-2">
                          <Sparkles className="w-4 h-4 text-amber-500" /> আপনার পর্যালোচনা ও অভিজ্ঞতা লিখুন
                        </h4>
                        <p className="text-xs text-neutral-500 mt-0.5">আপনার সত্য মতামত আমাদের মান ধরে রাখতে সাহায্য করে।</p>
                      </div>
                      <span className="text-xs font-bold text-neutral-600 bg-white px-2.5 py-1 rounded-lg border border-neutral-200">
                        {selectedProduct.title}
                      </span>
                    </div>

                    {/* Google Sign-in Verification Prompt */}
                    {!currentUser ? (
                      <div className="bg-white p-3.5 rounded-2xl border border-indigo-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600">
                            <ShieldCheck className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="text-xs font-bold text-neutral-800">গুগল দিয়ে সাইন-ইন করে ভেরিফাইড ব্যাজ পান</p>
                            <p className="text-[11px] text-neutral-500">স্বয়ংক্রিয়ভাবে আপনার নাম ও ভেরিফাইড ক্রেতা স্ট্যাটাস যুক্ত হবে।</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={handleGoogleLoginForReview}
                          disabled={isGoogleSigningIn}
                          className="px-3.5 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs rounded-xl flex items-center gap-1.5 transition-colors"
                        >
                          <LogIn className="w-3.5 h-3.5" />
                          {isGoogleSigningIn ? "লগইন হচ্ছে..." : "Google Sign-In"}
                        </button>
                      </div>
                    ) : (
                      <div className="bg-emerald-50 border border-emerald-200 p-3 rounded-2xl flex items-center justify-between text-xs text-emerald-800">
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          <span>লগইন করা আছে: <strong>{currentUser.displayName || currentUser.email}</strong></span>
                        </div>
                        <span className="text-[10px] uppercase tracking-wider font-bold bg-emerald-200/70 text-emerald-900 px-2 py-0.5 rounded-full">
                          Verified Shopper
                        </span>
                      </div>
                    )}

                    {/* Star Rating Selector */}
                    <div>
                      <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wider mb-1.5">
                        সামগ্রিক রেটিং (Overall Rating) *
                      </label>
                      <div className="flex items-center gap-2">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setRating(star)}
                            className={`p-2 rounded-xl flex items-center gap-1.5 transition-all ${
                              rating >= star 
                                ? "bg-amber-500 text-white shadow-sm scale-105" 
                                : "bg-white text-neutral-500 border border-neutral-200 hover:bg-neutral-100"
                            }`}
                          >
                            <Star className={`w-4 h-4 ${rating >= star ? "fill-white" : ""}`} />
                            <span className="text-xs font-bold">{star}</span>
                          </button>
                        ))}
                        <span className="text-xs font-bold text-neutral-600 ml-2">
                          {rating === 5 && "অসাধারণ! (৫/৫)"}
                          {rating === 4 && "খুব ভালো (৪/৫)"}
                          {rating === 3 && "মোটামুটি (৩/৫)"}
                          {rating === 2 && "আশানুরূপ নয় (২/৫)"}
                          {rating === 1 && "খারাপ (১/৫)"}
                        </span>
                      </div>
                    </div>

                    {/* Fit Feedback Selector */}
                    <div>
                      <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wider mb-1.5">
                        সাইজ ও ফিটিং কেমন ছিল? (Fit Feedback)
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {[
                          { id: "True to Size", label: "True to Size (একদম নিখুঁত)" },
                          { id: "Too Small", label: "Too Small (সামান্য ছোট)" },
                          { id: "Too Large", label: "Too Large (সামান্য বড়)" },
                        ].map((fit) => (
                          <button
                            key={fit.id}
                            type="button"
                            onClick={() => setFitFeedback(fit.id as any)}
                            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all border ${
                              fitFeedback === fit.id 
                                ? "bg-neutral-900 text-white border-neutral-900 shadow-sm" 
                                : "bg-white text-neutral-700 border-neutral-200 hover:bg-neutral-100"
                            }`}
                          >
                            {fit.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Sub-ratings: Fabric Quality & Delivery */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="bg-white p-3 rounded-2xl border border-neutral-200">
                        <label className="block text-[11px] font-bold text-neutral-600 uppercase mb-1">
                          কাপড় ও ফেব্রিক কোয়ালিটি: {qualityRating}/৫
                        </label>
                        <div className="flex gap-1">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <button
                              key={s}
                              type="button"
                              onClick={() => setQualityRating(s)}
                              className="text-amber-500 hover:scale-110 transition-transform p-0.5"
                            >
                              <Star className={`w-4 h-4 ${s <= qualityRating ? "fill-amber-500" : "text-neutral-300"}`} />
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="bg-white p-3 rounded-2xl border border-neutral-200">
                        <label className="block text-[11px] font-bold text-neutral-600 uppercase mb-1">
                          প্যাকেজিং ও ডেলিভারি স্পিড: {deliveryRating}/৫
                        </label>
                        <div className="flex gap-1">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <button
                              key={s}
                              type="button"
                              onClick={() => setDeliveryRating(s)}
                              className="text-amber-500 hover:scale-110 transition-transform p-0.5"
                            >
                              <Star className={`w-4 h-4 ${s <= deliveryRating ? "fill-amber-500" : "text-neutral-300"}`} />
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Name & Email Inputs (if not Google signed in) */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold text-neutral-600 uppercase mb-1">আপনার নাম *</label>
                        <input 
                          type="text" 
                          value={userName}
                          onChange={(e) => setUserName(e.target.value)}
                          placeholder="যেমন: তানভীর হাসান"
                          required
                          className="w-full px-3.5 py-2 rounded-xl bg-white border border-neutral-200 text-xs text-neutral-900 focus:outline-none focus:ring-2 focus:ring-neutral-900"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-neutral-600 uppercase mb-1">ইমেইল (ঐচ্ছিক)</label>
                        <input 
                          type="email" 
                          value={userEmail}
                          onChange={(e) => setUserEmail(e.target.value)}
                          placeholder="your.email@example.com"
                          className="w-full px-3.5 py-2 rounded-xl bg-white border border-neutral-200 text-xs text-neutral-900 focus:outline-none focus:ring-2 focus:ring-neutral-900"
                        />
                      </div>
                    </div>

                    {/* Review Title */}
                    <div>
                      <label className="block text-[11px] font-bold text-neutral-600 uppercase mb-1">রিভিউ শিরোনাম (Headline)</label>
                      <input 
                        type="text" 
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="যেমন: অসাধারণ প্রিমিয়াম ফেব্রিক ও সঠিক ফিট!"
                        className="w-full px-3.5 py-2 rounded-xl bg-white border border-neutral-200 text-xs text-neutral-900 focus:outline-none focus:ring-2 focus:ring-neutral-900"
                      />
                    </div>

                    {/* Detailed Comment */}
                    <div>
                      <label className="block text-[11px] font-bold text-neutral-600 uppercase mb-1">বিস্তারিত মতামত ও পরামর্শ *</label>
                      <textarea 
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder="পোশাকটির সেলাই, আরাম, ধোয়ার পর কেমন থাকল — ইত্যাদি বিস্তারিত লিখুন..."
                        rows={3}
                        required
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-neutral-200 text-xs text-neutral-900 focus:outline-none focus:ring-2 focus:ring-neutral-900"
                      />
                    </div>

                    {/* Verified Purchaser Checkbox */}
                    <div className="flex items-center gap-2">
                      <input 
                        type="checkbox"
                        id="purchasedCheck"
                        checked={isVerifiedPurchaser}
                        onChange={(e) => setIsVerifiedPurchaser(e.target.checked)}
                        className="w-4 h-4 text-emerald-600 rounded border-neutral-300 focus:ring-emerald-500"
                      />
                      <label htmlFor="purchasedCheck" className="text-xs text-neutral-700 cursor-pointer select-none">
                        আমি এই পণ্যটি স্বপ্ন কুঠির থেকে ক্রয় করেছি (Verified Purchase)
                      </label>
                    </div>

                    {/* Submit Button */}
                    <div className="flex items-center justify-end gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => setShowWriteForm(false)}
                        className="px-4 py-2.5 rounded-xl text-xs font-bold text-neutral-600 hover:bg-neutral-200 transition-colors"
                      >
                        বাতিল
                      </button>
                      <button 
                        type="submit"
                        disabled={isSubmitting || !comment.trim()}
                        className="px-6 py-2.5 rounded-xl bg-neutral-900 text-white font-bold text-xs hover:bg-neutral-800 transition-colors flex items-center gap-2 shadow-md disabled:opacity-50"
                      >
                        <Send className="w-3.5 h-3.5" /> {isSubmitting ? "যুক্ত হচ্ছে..." : "রিভিউ প্রকাশ করুন"}
                      </button>
                    </div>
                  </form>
                )}

                {/* 3. Individual Customer Reviews List */}
                <div className="space-y-4 pt-1">
                  {filteredReviews.length === 0 ? (
                    <div className="text-center py-12 bg-neutral-50 rounded-3xl border border-neutral-100 p-8 space-y-3">
                      <MessageSquare className="w-10 h-10 text-neutral-300 mx-auto" />
                      <p className="text-neutral-700 font-bold text-sm">কোনো রিভিউ পাওয়া যায়নি</p>
                      <p className="text-xs text-neutral-500 max-w-sm mx-auto">
                        {starFilter !== "all" 
                          ? `${starFilter} স্টার ফিল্টারে কোনো রিভিউ নেই। ফিল্টার ক্লিয়ার করে আবার চেষ্টা করুন।`
                          : "এই পণ্যে আপনিই প্রথম রিভিউ দিন এবং অভিজ্ঞতা জানান!"}
                      </p>
                      <button
                        onClick={() => setShowWriteForm(true)}
                        className="px-4 py-2 bg-neutral-900 text-white rounded-xl text-xs font-bold inline-flex items-center gap-2 mt-2"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-amber-400" /> প্রথম রিভিউটি লিখুন
                      </button>
                    </div>
                  ) : (
                    filteredReviews.map((review) => (
                      <div 
                        key={review.id} 
                        className={`bg-white p-5 rounded-2xl border transition-all ${
                          review.featured 
                            ? "border-amber-200 bg-amber-50/20 shadow-sm ring-1 ring-amber-100" 
                            : "border-neutral-100 shadow-[0_2px_10px_rgb(0,0,0,0.02)]"
                        }`}
                      >
                        {/* Reviewer Header */}
                        <div className="flex items-start justify-between gap-3 mb-2.5">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-neutral-800 to-neutral-950 text-white font-bold text-xs flex items-center justify-center uppercase shadow-sm">
                              {review.userName.slice(0, 2)}
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-sm text-neutral-900">{review.userName}</span>
                                {review.verified && (
                                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                                    <CheckCircle2 className="w-2.5 h-2.5 text-emerald-600" /> Verified Buyer
                                  </span>
                                )}
                                {review.featured && (
                                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-700 bg-amber-100/80 px-2 py-0.5 rounded-full">
                                    <Star className="w-2.5 h-2.5 fill-amber-500" /> Featured
                                  </span>
                                )}
                              </div>
                              <div className="flex items-center gap-2 text-[11px] text-neutral-400 mt-0.5">
                                <span>{review.date}</span>
                                {review.fitFeedback && (
                                  <>
                                    <span>•</span>
                                    <span className="text-neutral-600 font-medium bg-neutral-100 px-1.5 py-0.5 rounded text-[10px]">
                                      Fit: {review.fitFeedback}
                                    </span>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* Star Rating Badge */}
                          <div className="flex items-center gap-1 bg-amber-50 px-2.5 py-1 rounded-lg">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star 
                                key={i} 
                                className={`w-3.5 h-3.5 ${i < review.rating ? "text-amber-500 fill-amber-500" : "text-neutral-200"}`} 
                              />
                            ))}
                            <span className="text-xs font-bold text-amber-900 ml-1">{review.rating}</span>
                          </div>
                        </div>

                        {/* Review Title & Body */}
                        {review.title && (
                          <h5 className="text-xs font-bold text-neutral-900 mb-1">
                            {review.title}
                          </h5>
                        )}
                        <p className="text-xs text-neutral-600 leading-relaxed">
                          {review.comment}
                        </p>

                        {/* Extra Quality Tags if present */}
                        {(review.qualityRating || review.deliveryRating) && (
                          <div className="flex flex-wrap gap-2 mt-3 pt-2 border-t border-neutral-100 text-[10px] text-neutral-500 font-medium">
                            {review.qualityRating && (
                              <span className="bg-neutral-50 px-2 py-0.5 rounded border border-neutral-100">
                                ফেব্রিক কোয়ালিটি: {review.qualityRating}★
                              </span>
                            )}
                            {review.deliveryRating && (
                              <span className="bg-neutral-50 px-2 py-0.5 rounded border border-neutral-100">
                                ডেলিভারি স্পিড: {review.deliveryRating}★
                              </span>
                            )}
                          </div>
                        )}

                        {/* Official Admin Reply if present */}
                        {review.adminReply && (
                          <div className="mt-3.5 p-3.5 bg-indigo-50/70 rounded-xl border border-indigo-100 flex items-start gap-2.5">
                            <CornerDownRight className="w-4 h-4 text-indigo-600 flex-shrink-0 mt-0.5" />
                            <div className="space-y-1 text-xs">
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-indigo-950">
                                  {review.adminReply.adminName || "স্বপ্ন কুঠির কাস্টমার সাপোর্ট"}
                                </span>
                                <span className="text-[10px] text-indigo-500 bg-indigo-100 px-1.5 py-0.2 rounded font-semibold">
                                  Official
                                </span>
                                <span className="text-[10px] text-neutral-400">
                                  {review.adminReply.date}
                                </span>
                              </div>
                              <p className="text-indigo-900 leading-relaxed">
                                {review.adminReply.message}
                              </p>
                            </div>
                          </div>
                        )}

                        {/* Helpful voting button */}
                        <div className="mt-3.5 pt-2 flex items-center justify-between border-t border-neutral-100 text-xs">
                          <span className="text-[11px] text-neutral-400">
                            এই রিভিউটি কি সহায়ক ছিল?
                          </span>
                          <button
                            type="button"
                            onClick={() => voteHelpful(review.id)}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 transition-colors text-xs font-semibold"
                          >
                            <ThumbsUp className="w-3.5 h-3.5" />
                            <span>সহায়ক ({review.helpfulCount || 0})</span>
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
