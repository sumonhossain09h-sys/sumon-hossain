import React, { useState, useMemo } from "react";
import {
  Star, CheckCircle2, MessageSquare, Send,
  ThumbsUp, Sparkles, ShieldCheck, AlertCircle
} from "lucide-react";
import { useShop } from "../context/ShopContext";
import { Product } from "../types";

interface ProductReviewsSectionProps {
  product: Product;
}

export default function ProductReviewsSection({ product }: ProductReviewsSectionProps) {
  const {
    reviews,
    addReview,
    currentUser,
    purchasedHistory,
    voteHelpful
  } = useShop();

  const [showForm, setShowReviewForm] = useState(false);
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [title, setTitle] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState(false);
  const [fitFeedback, setFitFeedback] = useState<"True to Size" | "Too Small" | "Too Large">("True to Size");

  const productReviews = useMemo(() =>
    reviews.filter(r => r.productId === product.id && r.status === "approved"),
  [reviews, product.id]);

  const stats = useMemo(() => {
    const total = productReviews.length;
    if (total === 0) return { avg: product.rating, count: 0, breakdown: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 } };

    const sum = productReviews.reduce((acc, r) => acc + r.rating, 0);
    const breakdown = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    productReviews.forEach(r => {
      const rounded = Math.round(r.rating) as 5 | 4 | 3 | 2 | 1;
      breakdown[rounded]++;
    });

    return {
      avg: (sum / total).toFixed(1),
      count: total,
      breakdown
    };
  }, [productReviews, product.rating]);

  const isVerifiedBuyer = purchasedHistory.includes(product.id);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;

    setIsSubmitting(true);

    addReview({
      productId: product.id,
      productTitle: product.title,
      userName: currentUser?.displayName || "সন্তুষ্ট ক্রেতা",
      userEmail: currentUser?.email || undefined,
      userId: currentUser?.uid,
      rating,
      title: title.trim() || (rating >= 4 ? "চমৎকার পণ্য!" : "পণ্যটি নিয়ে আমার মতামত"),
      comment: comment.trim(),
      fitFeedback,
      verified: isVerifiedBuyer,
      status: "approved"
    });

    setTimeout(() => {
      setIsSubmitting(false);
      setSuccessMessage(true);
      setShowReviewForm(false);
      setComment("");
      setTitle("");
      setRating(5);
      setTimeout(() => setSuccessMessage(false), 5000);
    }, 800);
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center bg-[#191D2C] rounded-xl p-4 border border-white/[0.06]">
        <div className="md:col-span-4 text-center md:text-left space-y-1.5 md:border-r md:border-white/10 md:pr-4">
          <div className="flex items-baseline justify-center md:justify-start gap-1.5">
            <span className="text-3xl font-serif font-bold text-white font-mono tabular-nums">{stats.avg}</span>
            <span className="text-xs font-medium text-zinc-400 font-mono">/ 5.0</span>
          </div>
          <div className="flex items-center justify-center md:justify-start gap-1">
            {[1, 2, 3, 4, 5].map(s => (
              <Star
                key={s}
                className={`w-3.5 h-3.5 ${s <= Math.round(Number(stats.avg)) ? "text-amber-400 fill-amber-400" : "text-zinc-700"}`}
              />
            ))}
          </div>
          <p className="text-[11px] text-zinc-400">
            {stats.count} টি গ্রাহক রিভিউ
          </p>

          <button
            type="button"
            onClick={() => setShowReviewForm(!showForm)}
            className="mt-2 w-full py-2 rounded-lg bg-gradient-to-r from-rose-600 to-amber-600 text-white text-xs font-semibold hover:opacity-95 transition-opacity cursor-pointer"
          >
            {showForm ? "ফর্ম বন্ধ করুন" : "রিভিউ লিখুন"}
          </button>
        </div>

        <div className="md:col-span-8 space-y-1.5">
          {[5, 4, 3, 2, 1].map(star => {
            const count = stats.breakdown[star as 5 | 4 | 3 | 2 | 1];
            const percent = stats.count > 0 ? (count / stats.count) * 100 : 0;
            return (
              <div key={star} className="flex items-center gap-2 text-xs">
                <span className="w-3 text-zinc-300 font-medium font-mono">{star}</span>
                <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                <div className="flex-1 h-1.5 bg-[#10121B] rounded-full overflow-hidden border border-white/[0.06]">
                  <div
                    className="h-full bg-amber-400 rounded-full transition-all duration-500"
                    style={{ width: `${percent}%` }}
                  />
                </div>
                <span className="w-6 text-right font-mono text-zinc-400 text-[11px]">{count}</span>
              </div>
            );
          })}
        </div>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-[#191D2C] border border-white/10 rounded-xl p-4 space-y-4"
        >
          <div className="flex items-center gap-2 border-b border-white/10 pb-2.5">
            <h3 className="font-serif font-bold text-white text-sm">আপনার বাস্তব অভিজ্ঞতা লিখুন</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-zinc-300 block">রেটিং দিন</label>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onMouseEnter={() => setHoverRating(s)}
                      onMouseLeave={() => setHoverRating(0)}
                      onClick={() => setRating(s)}
                      className="cursor-pointer transition-transform hover:scale-110"
                    >
                      <Star
                        className={`w-5 h-5 transition-colors ${
                          s <= (hoverRating || rating) ? "text-amber-400 fill-amber-400" : "text-zinc-600"
                        }`}
                      />
                    </button>
                  ))}
                  <span className="ml-2 text-xs font-semibold text-amber-300 font-mono">
                    {hoverRating || rating}.0
                  </span>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-zinc-300 block">ফিটিং কেমন লেগেছে?</label>
                <div className="flex flex-wrap gap-1.5">
                  {(["Too Small", "True to Size", "Too Large"] as const).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setFitFeedback(opt)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                        fitFeedback === opt
                          ? "bg-amber-400 text-zinc-950 border-amber-400 font-semibold"
                          : "bg-[#121520] text-zinc-300 border-white/10 hover:border-white/25"
                      }`}
                    >
                      {opt === "True to Size" ? "একদম পারফেক্ট" : opt === "Too Small" ? "ছোট হয়েছে" : "বড় হয়েছে"}
                    </button>
                  ))}
                </div>
              </div>

              {!isVerifiedBuyer && (
                <div className="p-2.5 bg-[#121520] border border-white/[0.06] rounded-lg flex items-start gap-2">
                  <AlertCircle className="w-3.5 h-3.5 text-zinc-400 shrink-0 mt-0.5" />
                  <p className="text-[11px] text-zinc-400">
                    আপনি পণ্যটির যেকোনো সাধারণ অভিজ্ঞতা নিরপেক্ষভাবে জানাতে পারেন।
                  </p>
                </div>
              )}
            </div>

            <div className="space-y-3">
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-zinc-400 uppercase">রিভিউ শিরোনাম</label>
                <input
                  type="text"
                  placeholder="যেমন: অসাধারণ প্রিমিয়াম ফেব্রিক!"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-[#121520] border border-white/10 rounded-lg text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-medium text-zinc-400 uppercase">বিস্তারিত মতামত</label>
                <textarea
                  rows={3}
                  required
                  placeholder="ফেব্রিক, বুনন ও দীর্ঘস্থায়িত্ব নিয়ে আপনার বাস্তব মতামত লিখুন..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  className="w-full px-3 py-2 bg-[#121520] border border-white/10 rounded-lg text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-amber-400 resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting || !comment.trim()}
                className="w-full py-2.5 rounded-lg bg-gradient-to-r from-rose-600 to-amber-600 text-white text-xs font-semibold flex items-center justify-center gap-2 hover:opacity-95 transition-opacity disabled:opacity-50 cursor-pointer"
              >
                {isSubmitting ? (
                  <Sparkles className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    <span>রিভিউ প্রকাশ করুন</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      )}

      {successMessage && (
        <div className="bg-emerald-950/50 border border-emerald-500/30 rounded-xl p-3 flex items-center gap-2 text-xs text-emerald-300">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>আপনার মূল্যবান রিভিউটি সফলভাবে প্রকাশিত হয়েছে। ধন্যবাদ!</span>
        </div>
      )}

      <div className="space-y-3">
        {productReviews.length === 0 ? (
          <div className="py-8 text-center space-y-2 text-zinc-500">
            <MessageSquare className="w-9 h-9 mx-auto text-zinc-600" />
            <p className="text-xs text-zinc-400 font-medium">এই পণ্যটির কোনো রিভিউ এখনও নেই। প্রথম রিভিউটি আপনিই লিখুন!</p>
          </div>
        ) : (
          productReviews.map((rev) => (
            <div
              key={rev.id}
              className="bg-[#191D2C] border border-white/[0.06] rounded-xl p-4 flex flex-col sm:flex-row gap-4"
            >
              <div className="sm:w-1/3 space-y-1.5">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-[#121520] text-amber-300 font-bold text-xs flex items-center justify-center border border-white/10">
                    {rev.userName.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <h4 className="font-medium text-xs text-white leading-tight">{rev.userName}</h4>
                    <p className="text-[10px] text-zinc-500">{rev.date}</p>
                  </div>
                </div>

                <div className="space-y-1 text-[10px]">
                  {rev.verified && (
                    <div className="flex items-center gap-1 text-emerald-400 font-medium">
                      <ShieldCheck className="w-3 h-3" />
                      <span>ভেরিফাইড ক্রেতা</span>
                    </div>
                  )}
                  {rev.fitFeedback && (
                    <span className="text-zinc-400 block">
                      ফিটিং: {rev.fitFeedback === "True to Size" ? "পারফেক্ট" : rev.fitFeedback}
                    </span>
                  )}
                </div>
              </div>

              <div className="sm:w-2/3 space-y-2">
                <div className="flex items-center gap-0.5">
                  {[1, 2, 3, 4, 5].map(s => (
                    <Star
                      key={s}
                      className={`w-3.5 h-3.5 ${s <= rev.rating ? "text-amber-400 fill-amber-400" : "text-zinc-700"}`}
                    />
                  ))}
                </div>

                {rev.title && (
                  <h5 className="font-serif font-bold text-sm text-white">{rev.title}</h5>
                )}

                <p className="text-zinc-300 text-xs leading-relaxed">
                  "{rev.comment}"
                </p>

                <button
                  type="button"
                  onClick={() => voteHelpful(rev.id)}
                  className="flex items-center gap-1 text-[11px] text-zinc-400 hover:text-amber-300 transition-colors cursor-pointer"
                >
                  <ThumbsUp className="w-3 h-3" />
                  <span>উপকারী ({rev.helpfulCount || 0})</span>
                </button>

                {rev.adminReply && (
                  <div className="mt-2 p-2.5 bg-[#121520] rounded-lg border border-white/[0.06] space-y-0.5">
                    <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider block">রেডবার্ড রিপ্লাই</span>
                    <p className="text-xs text-zinc-300 italic">"{rev.adminReply.message}"</p>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
