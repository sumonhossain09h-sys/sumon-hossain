import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { X, Heart, ShoppingBag, Trash2, Check, BookmarkCheck } from "lucide-react";
import { useShop } from "../context/ShopContext";
import { useLaisa } from "../context/LaisaContext";
import { Product } from "../types";
import SmartImage from "./SmartImage";

export default function WishlistDrawer() {
  const {
    wishlist,
    toggleWishlist,
    clearWishlist,
    products,
    isWishlistOpen,
    setIsWishlistOpen,
    setSelectedProduct,
    addToCart,
    setIsCartOpen,
    currentUser
  } = useShop();

  const laisaVoice = useLaisa();
  const location = useLocation();
  const navigate = useNavigate();
  const [toastFeedback, setToastFeedback] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    if (!isWishlistOpen) {
      setConfirmClear(false);
      return;
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsWishlistOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isWishlistOpen, setIsWishlistOpen]);

  if (!isWishlistOpen) return null;

  const wishlistedProducts = wishlist
    .map(id => products.find(p => p.id === id))
    .filter((p): p is Product => Boolean(p));

  const totalEstimatedPrice = wishlistedProducts.reduce(
    (sum, p) => sum + (p.numericPrice || 0),
    0
  );

  const handleAddSingleToCart = (product: Product) => {
    addToCart(product, product.sizes?.[0] || "Standard", product.colors?.[0] || "Default");
    laisaVoice.triggerCartEncouragement(product.title, product.numericPrice);
    setToastFeedback(`"${product.title}" শপিং ব্যাগে যোগ করা হয়েছে!`);
    setTimeout(() => setToastFeedback(null), 3000);
  };

  const handleMoveAllToCart = () => {
    wishlistedProducts.forEach(p => {
      addToCart(p, p.sizes?.[0] || "Standard", p.colors?.[0] || "Default");
    });
    laisaVoice.speakText("আপনার পছন্দের সব পোশাক ব্যাগে যোগ করেছি। চলুন অর্ডার সম্পন্ন করে ফেলি!", "checkout_nudge");
    setToastFeedback("সকল পছন্দের পোশাক শপিং ব্যাগে যোগ করা হয়েছে!");
    setTimeout(() => {
      setToastFeedback(null);
      setIsWishlistOpen(false);
      setIsCartOpen(true);
    }, 1000);
  };

  const handleBrowseCatalog = () => {
    setIsWishlistOpen(false);
    if (location.pathname !== "/") {
      navigate("/#products-section");
      return;
    }
    const el =
      document.getElementById("products-section") ||
      document.getElementById("product-catalog-section");
    el?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={() => setIsWishlistOpen(false)}
    >
      <div
        className="bg-[#0D0F16] text-zinc-100 w-full max-w-md h-full shadow-2xl flex flex-col relative border-l border-white/10"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="পছন্দের তালিকা"
      >
        {/* Header */}
        <div className="p-6 border-b border-white/10 bg-[#121520] space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-rose-500/20 text-rose-400 flex items-center justify-center border border-rose-500/30 shrink-0">
                <Heart className="w-5 h-5 fill-rose-500 text-rose-500" />
              </div>
              <div className="min-w-0">
                <h3 className="font-serif font-bold text-base text-white truncate">পছন্দের তালিকা</h3>
                <p className="text-xs text-zinc-400 font-medium font-mono tabular-nums">
                  {wishlistedProducts.length}টি পোশাক সংরক্ষিত আছে
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsWishlistOpen(false)}
              className="w-9 h-9 rounded-full bg-white/[0.06] hover:bg-white/[0.12] text-zinc-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
              aria-label="পছন্দের তালিকা বন্ধ করুন"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center justify-between gap-2 pt-1 text-[11px]">
            <span className="inline-flex items-center gap-1.5 text-zinc-400">
              <BookmarkCheck className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>
                {currentUser
                  ? "ব্রাউজার ও অ্যাকাউন্টে সিঙ্ক করা"
                  : "আপনার ব্রাউজারে স্থায়ীভাবে সংরক্ষিত"}
              </span>
            </span>

            {wishlistedProducts.length > 0 && (
              confirmClear ? (
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      clearWishlist();
                      setConfirmClear(false);
                    }}
                    className="text-rose-400 hover:text-rose-300 font-semibold cursor-pointer"
                  >
                    নিশ্চিত মুছুন
                  </button>
                  <span className="text-zinc-600" aria-hidden="true">/</span>
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="text-zinc-400 hover:text-white cursor-pointer"
                  >
                    বাতিল
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmClear(true)}
                  className="text-zinc-400 hover:text-rose-400 font-medium transition-colors cursor-pointer shrink-0"
                >
                  সব মুছুন
                </button>
              )
            )}
          </div>
        </div>

        {toastFeedback && (
          <div className="bg-emerald-950/60 border-b border-emerald-500/30 px-6 py-2.5 flex items-center gap-2 text-emerald-300 text-xs font-semibold">
            <Check className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="truncate">{toastFeedback}</span>
          </div>
        )}

        {/* Items List */}
        <div className="flex-1 overflow-y-auto p-6 space-y-3 custom-scrollbar">
          {wishlistedProducts.length === 0 ? (
            <div className="py-24 text-center flex flex-col items-center justify-center space-y-3">
              <div className="w-14 h-14 bg-[#151824] rounded-2xl flex items-center justify-center text-zinc-500 border border-white/10">
                <Heart className="w-7 h-7" />
              </div>
              <p className="text-white font-semibold text-sm">আপনার পছন্দের তালিকা খালি</p>
              <p className="text-zinc-400 text-xs max-w-xs leading-relaxed">
                কালেকশনের যেকোনো পোশাকের ওপর হার্ট আইকনে ক্লিক করে সংরক্ষণ করুন—ব্রাউজার রিফ্রেশ করলেও আপনার তালিকা থেকে যাবে।
              </p>
              <button
                type="button"
                onClick={handleBrowseCatalog}
                className="mt-2 px-4 py-2 rounded-lg bg-gradient-to-r from-rose-600 to-amber-600 text-white text-xs font-semibold hover:opacity-95 transition-opacity cursor-pointer"
              >
                কালেকশন দেখুন
              </button>
            </div>
          ) : (
            wishlistedProducts.map(product => (
              <div
                key={product.id}
                className="flex gap-3.5 p-3.5 rounded-xl bg-[#141722] border border-white/[0.08] hover:border-white/15 items-center group transition-colors"
              >
                <SmartImage
                  src={product.image}
                  alt={product.title}
                  className="w-18 h-18 object-cover rounded-lg cursor-pointer shrink-0 border border-white/10"
                  onClick={() => {
                    setSelectedProduct(product);
                    setIsWishlistOpen(false);
                  }}
                />
                <div className="flex-1 min-w-0">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400 block truncate">
                    {product.category}
                  </span>
                  <h4
                    className="font-medium text-xs sm:text-sm text-white truncate cursor-pointer hover:text-amber-300 transition-colors mt-0.5"
                    onClick={() => {
                      setSelectedProduct(product);
                      setIsWishlistOpen(false);
                    }}
                  >
                    {product.title}
                  </h4>
                  <p className="text-xs sm:text-sm font-semibold text-amber-300 mt-1 font-mono tabular-nums">
                    {product.price}
                  </p>
                </div>
                <div className="flex flex-col gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleAddSingleToCart(product)}
                    className="w-8 h-8 rounded-lg bg-gradient-to-r from-rose-600 to-amber-600 text-white flex items-center justify-center hover:opacity-90 transition-opacity cursor-pointer"
                    title="ব্যাগে যোগ করুন"
                    aria-label={`${product.title} ব্যাগে যোগ করুন`}
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleWishlist(product.id)}
                    className="w-8 h-8 rounded-lg bg-white/[0.06] text-zinc-400 hover:bg-rose-500/20 hover:text-rose-400 flex items-center justify-center transition-colors cursor-pointer"
                    title="তালিকা থেকে বাদ দিন"
                    aria-label={`${product.title} তালিকা থেকে বাদ দিন`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {wishlistedProducts.length > 0 && (
          <div className="p-5 border-t border-white/10 bg-[#121520] space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="text-zinc-400">সংরক্ষিত পণ্যের মোট মূল্য</span>
              <span className="font-mono tabular-nums font-bold text-base text-amber-300">
                ৳{totalEstimatedPrice.toLocaleString("en-US")}
              </span>
            </div>

            <button
              type="button"
              onClick={handleMoveAllToCart}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-rose-600 to-amber-600 hover:opacity-95 text-white font-semibold text-xs sm:text-sm transition-opacity flex items-center justify-center gap-2 cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>সবগুলো শপিং ব্যাগে নিন ({wishlistedProducts.length}টি)</span>
            </button>
            <p className="text-[10px] text-center text-zinc-500">
              হোম ডেলিভারিতে প্যাকেট খুলে পণ্য দেখে নেওয়ার সুবিধা রয়েছে
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
