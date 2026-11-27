import { Star, CheckCircle2 } from "lucide-react";
import { useShop } from "../context/ShopContext";

export default function CustomerReviews() {
  const { reviews, products, setSelectedProduct } = useShop();

  const liveReviews = reviews.filter(r => r.status === "approved");
  const displayReviews = liveReviews.slice(0, 3);

  return (
    <section className="bg-[#10121A] rounded-2xl p-8 sm:p-12 border border-white/10 space-y-10 shadow-xl">
      <div className="text-center space-y-2 max-w-xl mx-auto">
        <span className="text-xs font-semibold uppercase tracking-widest text-amber-400">
          গ্রাহকদের মতামত
        </span>
        <h2 className="text-2xl sm:text-3xl font-serif font-bold text-white tracking-tight text-balance">
          সরাসরি ক্রেতাদের অভিজ্ঞতা ও মূল্যায়ন
        </h2>
        <p className="text-zinc-400 text-sm">
          ১০০% ভেরিফায়েড ক্রেতাদের সত্য রিভিউ ও ফেব্রিক কোয়ালিটির মূল্যায়ন
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {displayReviews.map((review) => {
          const targetProduct = products.find(p => p.id === review.productId);
          return (
            <div
              key={review.id}
              className="bg-[#151824] p-6 rounded-xl border border-white/[0.08] flex flex-col justify-between hover:border-amber-500/30 transition-colors"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-3.5 h-3.5 ${i < review.rating ? "text-amber-400 fill-amber-400" : "text-zinc-700"}`}
                      />
                    ))}
                  </div>
                  {review.verified && (
                    <span className="text-[11px] font-medium text-emerald-400 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> ভেরিফায়েড ক্রেতা
                    </span>
                  )}
                </div>

                {review.title && (
                  <h4 className="font-semibold text-sm text-white">
                    {review.title}
                  </h4>
                )}

                <p className="text-zinc-300 text-xs sm:text-sm leading-relaxed">
                  "{review.comment}"
                </p>

                {review.adminReply && (
                  <div className="p-3 bg-[#10121A] rounded-lg border border-white/[0.06] text-xs text-zinc-300 space-y-0.5">
                    <span className="font-semibold text-amber-400 block text-[11px]">
                      {review.adminReply.adminName}:
                    </span>
                    <p>{review.adminReply.message}</p>
                  </div>
                )}
              </div>

              <div className="pt-4 mt-4 border-t border-white/[0.06] flex items-center justify-between text-xs text-zinc-400">
                <span className="font-medium text-zinc-200">{review.userName}</span>
                {targetProduct && (
                  <button
                    type="button"
                    onClick={() => setSelectedProduct(targetProduct)}
                    className="text-amber-400 hover:text-amber-300 hover:underline cursor-pointer truncate max-w-[140px]"
                  >
                    {targetProduct.title}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
