import { Sparkles, Star, ShoppingBag, Heart } from "lucide-react";
import { useShop } from "../context/ShopContext";

export default function RecommendationsSection() {
  const { getRecommendations, setSelectedProduct, wishlist, toggleWishlist, addToCart, browsingHistory } = useShop();

  const recommendations = getRecommendations().slice(0, 4);

  if (recommendations.length === 0) return null;

  return (
    <section className="my-16 px-2">
      <div className="bg-gradient-to-r from-neutral-900 via-indigo-950 to-neutral-900 rounded-[2.5rem] p-8 md:p-12 text-white shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-fuchsia-500/10 rounded-full blur-3xl pointer-events-none"></div>
        
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 relative z-10">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-xs font-bold uppercase tracking-wider text-amber-300 mb-3">
              <Sparkles className="w-3.5 h-3.5" /> AI Personalized Recommendations
            </div>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-white">
              আপনার রুচি ও ব্রাউজিং হিস্ট্রি অনুযায়ী প্রস্তাবিত
            </h2>
            <p className="text-neutral-300 text-sm mt-1">
              {browsingHistory.length > 0 
                ? "আপনার সাম্প্রতিক ভিজিট এবং পছন্দ বিশ্লেষণ করে নির্বাচিত এক্সক্লুসিভ কালেকশন।" 
                : "আমাদের টপ রেটেড এক্সপোর্ট কোয়ালিটি প্রিমিয়াম পোশাকসমূহ।"}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 relative z-10">
          {recommendations.map(product => {
            const isWishlisted = wishlist.includes(product.id);
            return (
              <div 
                key={product.id} 
                className="group bg-white rounded-3xl overflow-hidden text-neutral-900 shadow-lg border border-white/10 hover:-translate-y-1.5 transition-all duration-500 flex flex-col"
              >
                <div className="aspect-[4/5] relative overflow-hidden bg-neutral-100 cursor-pointer" onClick={() => setSelectedProduct(product)}>
                  <img 
                    src={product.image} 
                    alt={product.title} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute top-3 left-3">
                    <span className="px-2.5 py-1 bg-white/90 backdrop-blur-md rounded-full text-[10px] font-bold uppercase tracking-wider text-neutral-900">
                      {product.category}
                    </span>
                  </div>
                  <button
                    onClick={(e) => { e.stopPropagation(); toggleWishlist(product.id); }}
                    className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-xl shadow-md transition-transform hover:scale-110 ${
                      isWishlisted ? "bg-red-600 text-white" : "bg-white/90 text-neutral-700"
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${isWishlisted ? "fill-white" : ""}`} />
                  </button>
                </div>
                <div className="p-5 flex flex-col flex-1">
                  <div className="flex items-center gap-1 mb-1.5">
                    <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                    <span className="text-xs font-semibold text-neutral-600">{product.rating}</span>
                  </div>
                  <h3 
                    className="font-medium text-neutral-900 text-base leading-snug mb-2 cursor-pointer hover:underline line-clamp-1"
                    onClick={() => setSelectedProduct(product)}
                  >
                    {product.title}
                  </h3>
                  <div className="flex items-center justify-between mt-auto pt-2">
                    <span className="text-lg font-bold text-neutral-900">{product.price}</span>
                    <button 
                      onClick={() => {
                        addToCart(product, product.sizes[0], product.colors[0]);
                        alert("কার্টে যোগ করা হয়েছে!");
                      }}
                      className="px-3.5 py-2 rounded-xl bg-neutral-900 text-white text-xs font-bold hover:bg-neutral-800 transition-colors flex items-center gap-1.5"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" /> Add
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
