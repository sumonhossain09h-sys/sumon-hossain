import { Outlet, Link, useLocation } from "react-router-dom";
import { cn } from "../lib/utils";
import { Store, Shirt, ShieldCheck, Sparkles, Heart, ShoppingBag, Gift, Coins, Mic, Bell, Ruler } from "lucide-react";
import { useShop } from "../context/ShopContext";
import { useNotifications } from "../context/NotificationContext";
import WishlistDrawer from "./WishlistDrawer";
import CartDrawer from "./CartDrawer";
import ProductDetailModal from "./ProductDetailModal";
import ReferralModal from "./ReferralModal";
import NotificationDrawer from "./NotificationDrawer";
import NotificationOptInBanner from "./NotificationOptInBanner";
import SizeGuideModal from "./SizeGuideModal";
import Footer from "./Footer";

export default function Layout() {
  const location = useLocation();
  const { 
    wishlist, 
    cart, 
    setIsWishlistOpen, 
    setIsCartOpen, 
    searchQuery, 
    setSearchQuery,
    referralProfile,
    setIsReferralModalOpen,
    openSizeGuide
  } = useShop();

  const {
    unreadCount,
    setIsDrawerOpen
  } = useNotifications();

  const links = [
    { to: "/", label: "Shop Home", icon: <Store className="w-4 h-4" /> },
    { to: "/trial", label: "Virtual Trial Room", icon: <Shirt className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-neutral-900 font-sans flex flex-col selection:bg-neutral-900 selection:text-white">
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-xl border-b border-neutral-200/80 shadow-[0_4px_30px_rgb(0,0,0,0.03)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 bg-gradient-to-br from-red-600 via-rose-600 to-red-800 rounded-xl flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
              <Store className="w-5 h-5 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="font-serif font-bold text-2xl tracking-tight text-neutral-900 leading-none">
                Swapno<span className="font-light italic ml-1 opacity-80 text-red-600">Kutheir</span>
              </span>
              <span className="text-[10px] font-semibold tracking-widest text-neutral-500 mt-1 uppercase">A concern of Red Bati International</span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-6 bg-neutral-100/80 px-6 py-2 rounded-full border border-neutral-200/60">
            {links.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={cn(
                  "flex items-center gap-2 text-sm font-semibold transition-all px-3 py-1.5 rounded-full",
                  location.pathname === link.to
                    ? "text-neutral-900 bg-white shadow-sm" 
                    : "text-neutral-500 hover:text-neutral-900 hover:bg-white/50"
                )}
              >
                {link.icon}
                {link.label}
              </Link>
            ))}
            <a
              href="/#voice-stylist"
              className="flex items-center gap-1.5 text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 px-3 py-1.5 rounded-full border border-rose-200 transition-all shadow-sm"
            >
              <Mic className="w-3.5 h-3.5 text-rose-500 animate-pulse" />
              <span>ভয়েস স্টাইলিস্ট</span>
            </a>
            <button
              onClick={() => openSizeGuide()}
              className="flex items-center gap-1.5 text-xs font-bold text-neutral-700 bg-white hover:bg-neutral-50 px-3 py-1.5 rounded-full border border-neutral-200 transition-all shadow-sm cursor-pointer hover:border-neutral-400"
              title="সকল পোশাকের সাইজ গাইড ও পরিমাপ দেখুন"
            >
              <Ruler className="w-3.5 h-3.5 text-red-600" />
              <span>সাইজ গাইড</span>
            </button>
          </nav>

          {/* Search Input */}
          <div className="hidden lg:flex items-center bg-white border border-neutral-200 rounded-full px-4 py-2">
            <input
              type="text"
              placeholder="Search products..."
              className="text-sm focus:outline-none w-48"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Header Action Badges: Referral, Wishlist, Cart & Virtual Trial */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Referral & Rewards Button */}
            <button
              onClick={() => setIsReferralModalOpen(true)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-full bg-amber-50 hover:bg-amber-100 border border-amber-200/80 text-amber-900 transition-all text-xs font-bold shadow-sm"
              title="রেফার করুন ও ২৫০ টাকা রিওয়ার্ড জিতুন"
            >
              <Gift className="w-4 h-4 text-red-600" />
              <span className="hidden sm:inline">রেফার ও রিওয়ার্ড</span>
              {(referralProfile?.availableBalance || 0) > 0 && (
                <span className="bg-amber-500 text-neutral-900 px-1.5 py-0.5 rounded-full text-[10px] font-extrabold shadow-sm">
                  ৳{referralProfile?.availableBalance}
                </span>
              )}
            </button>

            {/* Notification Bell (Push & In-App Alerts) */}
            <button
              onClick={() => setIsDrawerOpen(true)}
              className="relative p-2.5 rounded-full bg-neutral-100 hover:bg-neutral-200 text-neutral-700 transition-colors flex items-center justify-center"
              title="বিজ্ঞপ্তি ও অ্যালার্ট"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center shadow-md animate-pulse">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </button>

            {/* Wishlist Button */}
            <button
              onClick={() => setIsWishlistOpen(true)}
              className="relative p-2.5 rounded-full bg-neutral-100 hover:bg-neutral-200 text-neutral-700 transition-colors flex items-center justify-center"
              title="My Wishlist"
            >
              <Heart className="w-5 h-5" />
              {wishlist.length > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center shadow-md">
                  {wishlist.length}
                </span>
              )}
            </button>

            {/* Cart Button */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative p-2.5 rounded-full bg-neutral-100 hover:bg-neutral-200 text-neutral-700 transition-colors flex items-center justify-center"
              title="Shopping Cart"
            >
              <ShoppingBag className="w-5 h-5" />
              {cart.length > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-neutral-900 text-white text-[10px] font-bold flex items-center justify-center shadow-md">
                  {cart.length}
                </span>
              )}
            </button>

            <Link
              to="/trial"
              className="hidden sm:flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-red-600 via-rose-600 to-indigo-600 text-white text-xs font-bold rounded-xl shadow-md hover:shadow-lg transition-all"
            >
              <Sparkles className="w-4 h-4 text-amber-300 animate-spin" />
              <span>Virtual AI Trial</span>
            </Link>
          </div>
        </div>

        {/* Mobile Sub-Header Navigation */}
        <div className="md:hidden flex items-center justify-around bg-neutral-100 py-2 border-t border-neutral-200 px-2 text-xs font-semibold">
          {links.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors",
                location.pathname === link.to
                  ? "bg-white text-neutral-900 shadow-sm font-bold" 
                  : "text-neutral-600 hover:text-neutral-900"
              )}
            >
              {link.icon}
              {link.label}
            </Link>
          ))}
          <a
            href="/#voice-stylist"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-rose-700 bg-rose-50 border border-rose-200/60 font-bold"
          >
            <Mic className="w-3.5 h-3.5 text-rose-500 animate-pulse" />
            <span>ভয়েস স্টাইলিস্ট</span>
          </a>
          <button
            onClick={() => openSizeGuide()}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-neutral-700 bg-white border border-neutral-200 shadow-2xs font-bold"
          >
            <Ruler className="w-3.5 h-3.5 text-red-600" />
            <span>সাইজ গাইড</span>
          </button>
        </div>
      </header>

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        <Outlet />
      </main>

      {/* Global High-Converting Footer with Newsletter Lead Capture */}
      <Footer />

      {/* Drawers and Modals */}
      <WishlistDrawer />
      <CartDrawer />
      <ProductDetailModal />
      <ReferralModal />
      <NotificationDrawer />
      <NotificationOptInBanner />
      <SizeGuideModal />
    </div>
  );
}
