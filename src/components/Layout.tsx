import { useState } from "react";
import { Outlet, Link, useLocation, useNavigate } from "react-router-dom";
import { cn } from "../lib/utils";
import {
  ShoppingBag, Search, Bell, Ruler, Heart, User, X
} from "lucide-react";
import { useShop } from "../context/ShopContext";
import { useNotifications } from "../context/NotificationContext";
import WatermarkCanvas from "./WatermarkCanvas";
import WishlistDrawer from "./WishlistDrawer";
import CartDrawer from "./CartDrawer";
import ProductQuickViewModal from "./ProductQuickViewModal";
import ReferralModal from "./ReferralModal";
import NotificationDrawer from "./NotificationDrawer";
import SizeGuideModal from "./SizeGuideModal";
import ProductComparisonModal from "./ProductComparisonModal";
import OrderTracking from "./OrderTracking";
import Footer from "./Footer";
import FloatingAgent from "./FloatingAgent";

export default function Layout() {
  const location = useLocation();
  const navigate = useNavigate();
  const {
    selectedProduct,
    setSelectedProduct,
    wishlist,
    cart,
    setIsWishlistOpen,
    setIsCartOpen,
    searchQuery,
    setSearchQuery,
    openSizeGuide,
    setIsTrackingOpen,
    isTrackingOpen,
    wishlistToast,
    dismissWishlistToast
  } = useShop();

  const { unreadCount, setIsDrawerOpen } = useNotifications();
  const [showSearchInput, setShowSearchInput] = useState(false);

  const handleCategoryHashNav = (hashId: string) => {
    if (location.pathname !== "/") {
      navigate(`/${hashId}`);
    } else {
      window.location.hash = hashId;
      const el = document.getElementById("products-section");
      el?.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="min-h-screen bg-[#07080C] text-zinc-100 font-sans flex flex-col relative selection:bg-rose-500 selection:text-white antialiased">
      <WatermarkCanvas />

      {/* Subtle Ambient Graphic Top Aura */}
      <div
        className="fixed top-0 inset-x-0 h-[420px] pointer-events-none z-0 opacity-45"
        style={{
          background:
            "radial-gradient(ellipse 75% 60% at 50% -10%, rgba(225, 29, 72, 0.16), rgba(245, 158, 11, 0.08) 45%, transparent 75%)"
        }}
        aria-hidden="true"
      />

      {/* Slim Announcement Bar */}
      <div className="relative z-40 bg-[#040508] text-zinc-300 text-xs py-2 px-4 border-b border-white/[0.06]">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-zinc-400 text-[11px] sm:text-xs truncate">
            <span className="font-semibold graphic-text-gradient whitespace-nowrap">Redbird International</span>
            <span className="text-zinc-700">|</span>
            <span className="truncate">১০০% অরিজিনাল এক্সপোর্ট কোয়ালিটি গার্মেন্টস</span>
          </div>
          <div className="hidden sm:flex items-center gap-3 text-zinc-400 text-[11px] shrink-0">
            <span>সারাদেশে ক্যাশ অন ডেলিভারি</span>
            <span className="text-zinc-700" aria-hidden="true">·</span>
            <Link to="/order-status" className="text-amber-400 hover:text-amber-300 transition-colors whitespace-nowrap">
              পার্সেল ট্র্যাক করুন
            </Link>
          </div>
        </div>
      </div>

      {/* 3-Zone Top Bar Header */}
      <header className="sticky top-0 z-40 bg-[#090B11]/85 backdrop-blur-xl border-b border-white/[0.08] transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 sm:h-20 flex items-center justify-between gap-8">
          
          {/* Zone 1: Clean Brand Wordmark */}
          <Link to="/" className="flex items-center gap-3 shrink-0 group whitespace-nowrap">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-rose-600 via-red-600 to-amber-500 text-white flex items-center justify-center font-serif text-sm font-bold tracking-tighter shadow-lg shadow-rose-950/50">
              RB
            </div>
            <span className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-white group-hover:text-amber-300 transition-colors">
              স্বপ্নকুঠির
            </span>
          </Link>

          {/* Zone 2: 5 Concise Single-Line Text Nav Links */}
          <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-zinc-400">
            <Link
              to="/"
              className={cn(
                "hover:text-white transition-colors whitespace-nowrap shrink-0 py-1 border-b-2",
                location.pathname === "/" && !location.hash
                  ? "text-white border-amber-400 font-semibold"
                  : "border-transparent"
              )}
            >
              হোম
            </Link>
            <button
              type="button"
              onClick={() => handleCategoryHashNav("#panjabi-ethnic")}
              className="hover:text-white transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:border-rose-500/70 cursor-pointer"
            >
              পাঞ্জাবি ও এথনিক
            </button>
            <button
              type="button"
              onClick={() => handleCategoryHashNav("#mens-collection")}
              className="hover:text-white transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:border-rose-500/70 cursor-pointer"
            >
              মেনস ও কিডস
            </button>
            <Link
              to="/trial"
              className={cn(
                "hover:text-white transition-colors whitespace-nowrap shrink-0 py-1 border-b-2",
                location.pathname === "/trial"
                  ? "text-white border-amber-400 font-semibold"
                  : "border-transparent"
              )}
            >
              ভার্চুয়াল ট্রায়াল
            </Link>
            <button
              type="button"
              onClick={() => setIsTrackingOpen(true)}
              className="hover:text-white transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:border-rose-500/70 cursor-pointer"
            >
              অর্ডার ট্র্যাকিং
            </button>
          </nav>

          {/* Zone 3: Compact Utilities + Primary Shopping Bag CTA */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            {/* Search Toggle */}
            <div className="relative">
              {showSearchInput ? (
                <div className="flex items-center bg-[#151822] rounded-lg pl-3 pr-2 py-1.5 border border-white/15">
                  <Search className="w-4 h-4 text-zinc-400 shrink-0" />
                  <input
                    type="text"
                    placeholder="পোশাক খুঁজুন..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    autoFocus
                    className="bg-transparent text-xs text-white placeholder:text-zinc-500 outline-none px-2 w-32 sm:w-44"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setShowSearchInput(false);
                      setSearchQuery("");
                    }}
                    className="p-1 text-zinc-400 hover:text-white cursor-pointer"
                    aria-label="অনুসন্ধান বন্ধ করুন"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowSearchInput(true)}
                  className="p-2 text-zinc-400 hover:text-white hover:bg-white/[0.06] rounded-lg transition-colors cursor-pointer"
                  title="অনুসন্ধান করুন"
                  aria-label="অনুসন্ধান"
                >
                  <Search className="w-4 h-4" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => openSizeGuide()}
              className="p-2 text-zinc-400 hover:text-amber-300 hover:bg-white/[0.06] rounded-lg transition-colors cursor-pointer hidden sm:flex"
              title="সাইজ গাইড"
              aria-label="সাইজ গাইড"
            >
              <Ruler className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setIsDrawerOpen(true)}
              className="relative p-2 text-zinc-400 hover:text-white hover:bg-white/[0.06] rounded-lg transition-colors cursor-pointer"
              title="বিজ্ঞপ্তি"
              aria-label="বিজ্ঞপ্তি"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsWishlistOpen(true)}
              className="relative p-2 text-zinc-400 hover:text-rose-400 hover:bg-white/[0.06] rounded-lg transition-colors cursor-pointer"
              title="পছন্দের তালিকা"
              aria-label="পছন্দের তালিকা"
            >
              <Heart className="w-4 h-4" />
              {wishlist.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[17px] h-[17px] px-1 bg-rose-600 text-white text-[10px] font-semibold rounded-full flex items-center justify-center tabular-nums">
                  {wishlist.length}
                </span>
              )}
            </button>

            <Link
              to="/orders"
              className="p-2 text-zinc-400 hover:text-white hover:bg-white/[0.06] rounded-lg transition-colors hidden sm:flex"
              title="আমার অর্ডার"
              aria-label="আমার অর্ডার"
            >
              <User className="w-4 h-4" />
            </Link>

            {/* Primary Action Button */}
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="px-4 py-2 bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white rounded-lg text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer shadow-lg shadow-rose-950/40 whitespace-nowrap shrink-0 active:scale-95"
              title="শপিং ব্যাগ দেখুন"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="hidden sm:inline">ব্যাগ</span>
              <span className="tabular-nums font-mono">({cart.length})</span>
            </button>
          </div>
        </div>

        {/* Slim Mobile Navigation Bar */}
        <div className="lg:hidden flex items-center justify-around bg-[#0B0D14] border-t border-white/[0.06] px-4 py-2 text-xs text-zinc-300 font-medium overflow-x-auto gap-4 no-scrollbar">
          <Link to="/" className="whitespace-nowrap shrink-0 hover:text-amber-300">হোম</Link>
          <a href="#products-section" className="whitespace-nowrap shrink-0 hover:text-amber-300">কালেকশন</a>
          <Link to="/trial" className="whitespace-nowrap shrink-0 hover:text-amber-300">ট্রায়াল রুম</Link>
          <Link to="/orders" className="whitespace-nowrap shrink-0 hover:text-amber-300">আমার অর্ডার</Link>
          <button type="button" onClick={() => openSizeGuide()} className="whitespace-nowrap shrink-0 hover:text-amber-300">সাইজ গাইড</button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 relative z-10">
        <Outlet />
      </main>

      <Footer />
      <FloatingAgent />

      {/* Modals & Drawers */}
      <WishlistDrawer />
      <CartDrawer />
      <ProductQuickViewModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />
      <ReferralModal />
      <NotificationDrawer />
      <SizeGuideModal />
      <ProductComparisonModal />
      <OrderTracking isOpen={isTrackingOpen} onClose={() => setIsTrackingOpen(false)} />

      {/* Global Wishlist Feedback Toast */}
      {wishlistToast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-4 sm:left-6 z-50 bg-[#121520]/95 backdrop-blur-xl text-zinc-100 p-3 sm:p-3.5 rounded-xl shadow-2xl border border-rose-500/30 flex items-center gap-3 max-w-xs sm:max-w-sm animate-in slide-in-from-bottom-4 duration-200"
        >
          {wishlistToast.image ? (
            <img
              src={wishlistToast.image}
              alt={wishlistToast.title}
              className="w-10 h-10 rounded-lg object-cover bg-zinc-900 border border-white/10 shrink-0"
            />
          ) : (
            <div className="w-10 h-10 rounded-lg bg-rose-500/15 border border-rose-500/30 flex items-center justify-center shrink-0">
              <Heart className="w-4 h-4 text-rose-400" />
            </div>
          )}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold">
              <Heart
                className={`w-3.5 h-3.5 shrink-0 ${
                  wishlistToast.action === "added"
                    ? "text-rose-500 fill-rose-500"
                    : "text-zinc-400"
                }`}
              />
              <span className={wishlistToast.action === "added" ? "text-rose-400" : "text-zinc-300"}>
                {wishlistToast.action === "added"
                  ? "পছন্দের তালিকায় সেভ হয়েছে"
                  : wishlistToast.action === "removed"
                    ? "তালিকা থেকে সরানো হয়েছে"
                    : "তালিকা খালি করা হয়েছে"}
              </span>
            </div>
            <p className="text-xs font-medium text-white truncate mt-0.5">{wishlistToast.title}</p>
          </div>
          {wishlistToast.action !== "cleared" && (
            <button
              type="button"
              onClick={() => {
                dismissWishlistToast();
                setIsWishlistOpen(true);
              }}
              className="px-2.5 py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 text-[11px] font-semibold shrink-0 transition-colors cursor-pointer whitespace-nowrap"
            >
              তালিকা
            </button>
          )}
          <button
            type="button"
            onClick={dismissWishlistToast}
            className="p-1 text-zinc-500 hover:text-white cursor-pointer shrink-0"
            aria-label="বিজ্ঞপ্তি বন্ধ করুন"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
