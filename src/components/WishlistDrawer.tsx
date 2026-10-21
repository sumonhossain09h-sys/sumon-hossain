import { X, Heart, ShoppingBag, Trash2 } from "lucide-react";
import { useShop } from "../context/ShopContext";

export default function WishlistDrawer() {
  const { wishlist, toggleWishlist, products, isWishlistOpen, setIsWishlistOpen, setSelectedProduct, addToCart } = useShop();

  if (!isWishlistOpen) return null;

  const wishlistedProducts = products.filter(p => wishlist.includes(p.id));

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-sm animate-fadeIn">
      <div 
        className="bg-white w-full max-w-md h-full shadow-2xl flex flex-col relative animate-slideLeft"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 border-b border-neutral-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-red-50 text-red-600 flex items-center justify-center">
              <Heart className="w-5 h-5 fill-red-600" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-lg text-neutral-900">My Wishlist</h3>
              <p className="text-xs text-neutral-500">{wishlistedProducts.length} items saved</p>
            </div>
          </div>
          <button 
            onClick={() => setIsWishlistOpen(false)}
            className="w-9 h-9 rounded-full bg-neutral-100 hover:bg-neutral-200 text-neutral-600 flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Wishlist Items List */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar">
          {wishlistedProducts.length === 0 ? (
            <div className="py-20 text-center flex flex-col items-center justify-center">
              <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mb-4 text-red-400">
                <Heart className="w-8 h-8" />
              </div>
              <p className="text-neutral-900 font-bold mb-1">Your wishlist is empty</p>
              <p className="text-neutral-500 text-xs max-w-xs">Save your favorite clothing items by clicking the heart icon on any product.</p>
            </div>
          ) : (
            wishlistedProducts.map(product => (
              <div key={product.id} className="flex gap-4 p-4 rounded-2xl bg-neutral-50 border border-neutral-100 items-center group">
                <img 
                  src={product.image} 
                  alt={product.title} 
                  className="w-20 h-20 object-cover rounded-xl cursor-pointer"
                  onClick={() => { setSelectedProduct(product); setIsWishlistOpen(false); }}
                />
                <div className="flex-1 min-w-0">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">{product.category}</span>
                  <h4 
                    className="font-medium text-sm text-neutral-900 truncate cursor-pointer hover:underline"
                    onClick={() => { setSelectedProduct(product); setIsWishlistOpen(false); }}
                  >
                    {product.title}
                  </h4>
                  <p className="text-sm font-bold text-neutral-900 mt-1">{product.price}</p>
                </div>
                <div className="flex flex-col gap-2">
                  <button 
                    onClick={() => {
                      addToCart(product, product.sizes[0], product.colors[0]);
                      alert("পণ্যটি কার্টে যোগ করা হয়েছে!");
                    }}
                    className="w-9 h-9 rounded-xl bg-neutral-900 text-white flex items-center justify-center hover:bg-neutral-800 transition-colors"
                    title="Add to Cart"
                  >
                    <ShoppingBag className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => toggleWishlist(product.id)}
                    className="w-9 h-9 rounded-xl bg-red-50 text-red-600 flex items-center justify-center hover:bg-red-100 transition-colors"
                    title="Remove from Wishlist"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {wishlistedProducts.length > 0 && (
          <div className="p-6 border-t border-neutral-200 bg-neutral-50">
            <button 
              onClick={() => {
                wishlistedProducts.forEach(p => addToCart(p, p.sizes[0], p.colors[0]));
                alert("সকল উইশলিস্ট আইটেম কার্টে যোগ করা হয়েছে!");
                setIsWishlistOpen(false);
              }}
              className="w-full py-3.5 rounded-2xl bg-neutral-900 text-white font-bold text-sm hover:bg-neutral-800 transition-colors shadow-md flex items-center justify-center gap-2"
            >
              <ShoppingBag className="w-4 h-4" /> Move All to Cart
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
