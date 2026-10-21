import { Star, CheckCircle2, Quote, Sparkles } from "lucide-react";
import { useShop } from "../context/ShopContext";

export default function CustomerReviews() {
  const { reviews, products, setSelectedProduct } = useShop();

  // Pick approved & featured reviews from live reviews list, or top approved reviews
  const liveReviews = reviews.filter(r => r.status === "approved");
  const featuredLive = liveReviews.filter(r => r.featured);
  const displayReviews = (featuredLive.length >= 3 ? featuredLive : liveReviews).slice(0, 6);

  const handleWriteReviewClick = () => {
    if (products.length > 0) {
      setSelectedProduct(products[0]);
    }
  };

  return (
    <section className="py-24 px-4 bg-[#FAFAFA] rounded-[3rem] border border-neutral-100 overflow-hidden relative">
      {/* Decorative Elements */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-fuchsia-500/5 rounded-full blur-3xl pointer-events-none"></div>
      
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16 space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border border-neutral-200 text-xs font-bold uppercase tracking-wider text-neutral-600 shadow-sm">
            <Quote className="w-3.5 h-3.5 text-neutral-400" /> গ্রাহক পর্যালোচনা
          </div>
          <h2 className="text-4xl md:text-5xl font-serif font-bold text-neutral-900 tracking-tight">
            আমাদের গ্রাহকদের বাস্তব অভিজ্ঞতা
          </h2>
          <p className="text-neutral-500 max-w-2xl mx-auto text-base sm:text-lg">
            স্বপ্ন কুঠিরের সাথে হাজারো ক্রেতার আস্থার গল্প। শতভাগ খাঁটি ফেব্রিক, পারফেক্ট সাইজ ও আন্তরিক গ্রাহক সেবা।
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {displayReviews.map((review) => {
            const targetProduct = products.find(p => p.id === review.productId);
            return (
              <div
                key={review.id}
                className="bg-white p-8 rounded-[2.5rem] border border-neutral-100 shadow-[0_4px_20px_rgb(0,0,0,0.02)] hover:shadow-[0_10px_40px_rgb(0,0,0,0.05)] transition-all duration-500 flex flex-col h-full group"
              >
                <div className="flex items-center justify-between gap-4 mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-neutral-900 text-white font-bold text-sm flex items-center justify-center uppercase shadow-sm">
                      {review.userName.slice(0, 2)}
                    </div>
                    <div>
                      <h4 className="font-bold text-neutral-900 leading-none mb-1.5">{review.userName}</h4>
                      <div className="flex items-center gap-1.5">
                        {review.verified && (
                          <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-600 uppercase tracking-tight">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Verified Buyer
                          </span>
                        )}
                        {review.fitFeedback && (
                          <span className="text-[10px] text-neutral-500 bg-neutral-100 px-1.5 py-0.5 rounded font-medium">
                            {review.fitFeedback}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {targetProduct && (
                    <button
                      onClick={() => setSelectedProduct(targetProduct)}
                      className="w-10 h-10 rounded-xl overflow-hidden border border-neutral-200 hover:scale-105 transition-transform flex-shrink-0"
                      title={targetProduct.title}
                    >
                      <img src={targetProduct.image} alt="" className="w-full h-full object-cover" />
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-1 mb-3">
                  {[...Array(5)].map((_, i) => (
                    <Star 
                      key={i} 
                      className={`w-4 h-4 ${i < review.rating ? "text-amber-400 fill-amber-400" : "text-neutral-200"}`} 
                    />
                  ))}
                  <span className="text-xs font-bold text-neutral-800 ml-1.5">{review.rating}.0</span>
                </div>

                {review.title && (
                  <h5 className="font-bold text-sm text-neutral-900 mb-1.5">
                    {review.title}
                  </h5>
                )}

                <p className="text-neutral-600 text-sm leading-relaxed mb-6 flex-1 italic">
                  "{review.comment}"
                </p>

                {review.adminReply && (
                  <div className="mb-4 p-3 bg-indigo-50/70 rounded-xl border border-indigo-100 text-xs text-indigo-900">
                    <span className="font-bold text-[11px] text-indigo-950 block mb-0.5">
                      {review.adminReply.adminName}:
                    </span>
                    {review.adminReply.message}
                  </div>
                )}

                <div className="pt-4 border-t border-neutral-100 flex items-center justify-between text-xs text-neutral-400">
                  <span>{review.date}</span>
                  {targetProduct && (
                    <button 
                      onClick={() => setSelectedProduct(targetProduct)}
                      className="text-[11px] font-semibold text-neutral-700 hover:text-neutral-900 hover:underline"
                    >
                      {targetProduct.title.slice(0, 20)}...
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Call-to-action Banner */}
        <div className="mt-16 p-8 sm:p-10 bg-neutral-900 rounded-[2.5rem] flex flex-col md:flex-row items-center justify-between gap-8 text-white relative overflow-hidden shadow-2xl">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-amber-500/15 via-transparent to-transparent opacity-60"></div>
          
          <div className="relative z-10 space-y-2 text-center md:text-left">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-amber-300 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" /> আপনার মতামত মূল্যবান
            </div>
            <h3 className="text-2xl sm:text-3xl font-serif font-bold">আপনি কি আমাদের পণ্য ও সেবা নিয়ে সন্তুষ্ট?</h3>
            <p className="text-neutral-400 text-sm max-w-xl">
              পণ্য কিনে থাকলে আপনার বাস্তব অভিজ্ঞতা শেয়ার করুন। আপনার একটি সত্য রিভিউ অন্য ক্রেতাদের সঠিক সিদ্ধান্ত নিতে সহায়তা করবে।
            </p>
          </div>
          
          <button 
            onClick={handleWriteReviewClick}
            className="relative z-10 px-8 py-4 bg-white text-neutral-900 rounded-2xl font-bold hover:bg-amber-400 hover:text-neutral-950 transition-all duration-300 shadow-xl flex-shrink-0 text-sm flex items-center gap-2 active:scale-95"
          >
            রিভিউ লিখুন ও রেটিং দিন
          </button>
        </div>
      </div>
    </section>
  );
}
