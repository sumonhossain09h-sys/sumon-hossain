import { useState } from "react";
import { Sparkles, ShoppingBag, ArrowRight, Star, Mic, Bot, Heart, Check, Eye, Clock, ShieldCheck, Flame, Compass } from "lucide-react";
import FloatingAgent from "../components/FloatingAgent";
import CategoryGrid from "../components/CategoryGrid";
import LiveVoiceStylist from "../components/LiveVoiceStylist";
import WorkspaceHub from "../components/WorkspaceHub";
import DetailedDescription from "../components/DetailedDescription";
import RecommendationsSection from "../components/RecommendationsSection";
import PromoCarousel from "../components/PromoCarousel";
import CustomerReviews from "../components/CustomerReviews";
import ReferralBanner from "../components/ReferralBanner";
import { useShop } from "../context/ShopContext";

const CATEGORIES = ["সব কালেকশন", "প্যান্টের কালেকশন", "গেঞ্জির কালেকশন", "মেয়েদের কালেকশন", "বাচ্চাদের কালেকশন"];

const MOOD_FILTERS = [
  { label: "👔 অফিস ও সেমি-ফরমাল", category: "প্যান্টের কালেকশন", desc: "প্রিমিয়াম টুইল চিনো ও ফরমাল ফিট" },
  { label: "🌴 ক্যাজুয়াল উইকেন্ড", category: "গেঞ্জির কালেকশন", desc: "১৮০+ GSM খাঁটি সুতি কম্বড টি-শার্ট" },
  { label: "🌸 উইমেন্স এক্সক্লুসিভ", category: "মেয়েদের কালেকশন", desc: "মার্জিত ফ্লোরাল টপস ও ট্রেন্ডি ডেনিম" },
  { label: "🎈 শিশুদের আরামদায়ক", category: "বাচ্চাদের কালেকশন", desc: "নরম সুতি ত্বক-বান্ধব পোশাক" },
];

export default function Home() {
  const [activeCategory, setActiveCategory] = useState("সব কালেকশন");
  const [toastMessage, setToastMessage] = useState<{ title: string; image: string } | null>(null);
  const { products, wishlist, toggleWishlist, setSelectedProduct, addToBrowsingHistory, addToCart, reviews, searchQuery, setIsCartOpen } = useShop();

  const handleAddToCart = (product: any) => {
    addToCart(product, product.sizes[0], product.colors[0]);
    setToastMessage({ title: product.title, image: product.image });
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  const filteredProducts = products.filter(p => {
    const matchesCategory = activeCategory === "সব কালেকশন" || p.category === activeCategory;
    const matchesSearch = p.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          p.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="flex flex-col relative w-full pb-20">
      
      {/* Sleek Floating Luxury Toast for Cart */}
      {toastMessage && (
        <div className="fixed top-24 right-4 z-50 bg-neutral-900/95 backdrop-blur-xl text-white p-3.5 sm:p-4 rounded-2xl shadow-2xl border border-neutral-700/80 flex items-center gap-3.5 max-w-sm animate-in slide-in-from-top-4 duration-300">
          <img src={toastMessage.image} alt={toastMessage.title} className="w-12 h-12 rounded-xl object-cover border border-neutral-700 shrink-0" />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1 text-[11px] text-emerald-400 font-bold">
              <Check className="w-3.5 h-3.5" />
              <span>কার্টে যোগ হয়েছে!</span>
            </div>
            <p className="text-xs font-semibold text-neutral-200 truncate mt-0.5">{toastMessage.title}</p>
          </div>
          <button
            onClick={() => {
              setToastMessage(null);
              setIsCartOpen(true);
            }}
            className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-neutral-950 text-xs font-bold shrink-0 transition-colors shadow-sm"
          >
            ব্যাগ দেখুন
          </button>
        </div>
      )}

      {/* Hero / Shop Section */}
      <div className="w-full space-y-16 md:space-y-24 relative">
        
        {/* First Sight Live Pulse & Curated Value Bar */}
        <div className="w-full bg-gradient-to-r from-neutral-900 via-stone-900 to-neutral-950 text-white rounded-2xl px-4 py-3 border border-white/10 shadow-md flex flex-wrap items-center justify-between gap-3 text-xs animate-in fade-in slide-in-from-top-3 duration-700">
          <div className="flex items-center gap-2 font-medium">
            <span className="flex h-2.5 w-2.5 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
            <span className="text-amber-300 font-bold flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 text-rose-500 fill-rose-500" /> ৪২ জন
            </span>
            <span className="text-neutral-300 hidden sm:inline">ফ্যাশনপ্রেমী এখন স্টোর ব্রাউজ করছেন</span>
          </div>

          <div className="flex items-center gap-4 text-[11px] text-neutral-300">
            <span className="hidden md:flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-amber-400" /> ২৪ ঘণ্টায় দ্রুত এক্সপ্রেস ডেলিভারি
            </span>
            <span className="hidden lg:inline">•</span>
            <span className="flex items-center gap-1 text-amber-200 font-bold">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" /> প্রথম অর্ডারে ১০% স্পেশাল ছাড়: <code className="bg-white/10 px-1.5 py-0.5 rounded text-white font-mono">SWAPNO10</code>
            </span>
            <span className="hidden md:inline">•</span>
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> ৭ দিনের ফ্রি এক্সচেঞ্জ
            </span>
          </div>
        </div>

        {/* Dynamic Promotional Carousel */}
        <PromoCarousel />

        {/* Interactive Wardrobe Mood Selector (First-Sight Engaging Touch) */}
        <section className="bg-white rounded-[2rem] p-6 md:p-8 border border-neutral-100 shadow-[0_4px_25px_rgb(0,0,0,0.03)] space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-100 pb-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-red-600 uppercase tracking-wider mb-1">
                <Compass className="w-3.5 h-3.5" /> ইনস্ট্যান্ট স্টাইল ফাইন্ডার
              </div>
              <h3 className="text-xl md:text-2xl font-serif font-bold text-neutral-900">
                আজকের জন্য আপনার পছন্দের স্টাইল কোনটি?
              </h3>
            </div>
            <p className="text-xs text-neutral-500 max-w-xs">
              ১-ক্লিকে নিজের অকেশন বা মেজাজ অনুযায়ী কিউরেটেড এক্সপোর্ট কালেকশন বেছে নিন
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {MOOD_FILTERS.map((mood, idx) => {
              const isSelected = activeCategory === mood.category;
              return (
                <button
                  key={idx}
                  onClick={() => {
                    setActiveCategory(mood.category);
                    const el = document.getElementById("products-section");
                    el?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className={`p-4 rounded-2xl text-left transition-all duration-300 border flex flex-col justify-between group ${
                    isSelected
                      ? "bg-gradient-to-br from-neutral-900 to-neutral-800 text-white border-neutral-900 shadow-lg scale-[1.02]"
                      : "bg-neutral-50 hover:bg-white border-neutral-200/80 hover:border-neutral-400 text-neutral-800 hover:shadow-md"
                  }`}
                >
                  <div>
                    <span className={`text-sm font-bold block mb-1 ${isSelected ? "text-amber-300" : "text-neutral-900"}`}>
                      {mood.label}
                    </span>
                    <p className={`text-xs leading-relaxed ${isSelected ? "text-neutral-300" : "text-neutral-500"}`}>
                      {mood.desc}
                    </p>
                  </div>
                  <div className="mt-4 flex items-center justify-between text-xs font-semibold">
                    <span className={isSelected ? "text-amber-200" : "text-red-600"}>কালেকশন দেখুন</span>
                    <ArrowRight className={`w-3.5 h-3.5 transition-transform group-hover:translate-x-1 ${isSelected ? "text-amber-300" : "text-red-600"}`} />
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Customer Referral & Rewards Showcase Banner */}
        <ReferralBanner />

        {/* Feature Highlights Section */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6 px-2 sm:px-4">
          {[
            { title: "Export Quality Fabric", desc: "১০০% অথেনটিক কম্বড সুতি ও আন্তর্জাতিক মানের টুইল ফেব্রিক।", icon: "🌟" },
            { title: "Virtual AI Trial Room", desc: "কেনার আগেই নিজের ছবিতে পোশাকটি পরলে কেমন দেখাবে ট্রাই করুন।", icon: "🤖" },
            { title: "Cash On Delivery Nationwide", desc: "পণ্য হাতে পেয়ে চেক করে সম্পূর্ণ নিশ্চিন্তে মূল্য পরিশোধ করুন।", icon: "🚀" }
          ].map((feature, idx) => (
            <div key={idx} className="bg-neutral-50 rounded-3xl p-8 border border-neutral-100 hover:shadow-lg transition-shadow">
              <div className="text-4xl mb-4">{feature.icon}</div>
              <h3 className="text-xl font-bold text-neutral-900 mb-2">{feature.title}</h3>
              <p className="text-neutral-500 font-medium leading-relaxed">{feature.desc}</p>
            </div>
          ))}
        </section>

        {/* Live Voice Stylist Studio Component */}
        <LiveVoiceStylist />

        {/* Category Grid Section */}
        <CategoryGrid />

        {/* Personalized Recommendations Section */}
        <RecommendationsSection />

        {/* Product Grid with Categories */}
        <section id="products-section" className="px-2 scroll-mt-24">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <h2 className="text-3xl font-serif font-bold text-neutral-900 mb-2">Our Exclusives</h2>
              <p className="text-neutral-500">Curated pieces just for you. Click any product to view details, reviews, and write ratings.</p>
            </div>
            
            {/* Category Navigation Dashboard */}
            <div className="flex flex-wrap items-center gap-2 bg-white p-1.5 rounded-full shadow-sm border border-neutral-100">
              {CATEGORIES.map(category => (
                <button
                  key={category}
                  onClick={() => setActiveCategory(category)}
                  className={`px-5 py-2.5 rounded-full text-sm font-medium transition-all duration-300 ${
                    activeCategory === category 
                      ? "bg-neutral-900 text-white shadow-md"
                      : "bg-transparent text-neutral-500 hover:text-neutral-900 hover:bg-neutral-50"
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {filteredProducts.map((product) => {
              const isWishlisted = wishlist.includes(product.id);
              const prodReviews = reviews.filter(r => r.productId === product.id);
              const displayRating = prodReviews.length > 0 
                ? (prodReviews.reduce((sum, r) => sum + r.rating, 0) / prodReviews.length).toFixed(1)
                : product.rating;

              return (
                <div 
                  key={product.id} 
                  className="group bg-white rounded-[2rem] overflow-hidden border border-neutral-100 shadow-[0_8px_30px_rgb(0,0,0,0.02)] hover:shadow-[0_8px_40px_rgb(0,0,0,0.08)] hover:-translate-y-1 transition-all duration-500 flex flex-col cursor-pointer"
                  onClick={() => {
                    addToBrowsingHistory(product.id);
                    setSelectedProduct(product);
                  }}
                >
                  <div className="aspect-[4/5] relative overflow-hidden bg-neutral-50">
                    <img 
                      src={product.image} 
                      alt={product.title} 
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-[cubic-bezier(0.25,0.46,0.45,0.94)]"
                    />
                    <div className="absolute top-4 left-4 flex flex-col gap-1.5">
                      <span className="px-3 py-1.5 bg-white/90 backdrop-blur-md rounded-full text-[11px] font-semibold tracking-wider uppercase text-neutral-900 shadow-sm">
                        {product.category}
                      </span>
                    </div>
                    {/* Wishlist Heart Button */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleWishlist(product.id);
                      }}
                      className={`absolute top-4 right-4 w-10 h-10 rounded-full flex items-center justify-center backdrop-blur-xl shadow-md transition-transform hover:scale-110 ${
                        isWishlisted ? "bg-red-600 text-white" : "bg-white/90 text-neutral-700 hover:bg-white"
                      }`}
                      title={isWishlisted ? "Remove from Wishlist" : "Add to Wishlist"}
                    >
                      <Heart className={`w-4 h-4 ${isWishlisted ? "fill-white" : ""}`} />
                    </button>
                  </div>
                  <div className="p-6 flex flex-col flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                        <span className="text-xs font-medium text-neutral-600">{displayRating} ({prodReviews.length || product.reviewCount})</span>
                      </div>
                      <span className="text-[10px] uppercase font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded-full">
                        এক্সপোর্ট কোয়ালিটি
                      </span>
                    </div>
                    <h3 className="font-medium text-neutral-900 leading-tight mb-2 text-lg">{product.title}</h3>
                    <p className="text-xl font-bold text-neutral-900 mb-6 mt-auto">{product.price}</p>
                    
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAddToCart(product);
                      }}
                      className="w-full py-3.5 rounded-xl bg-neutral-900 text-white font-medium text-sm hover:bg-neutral-800 transition-colors flex items-center justify-center gap-2 group/btn shadow-sm active:scale-95"
                    >
                      <ShoppingBag className="w-4 h-4 group-hover/btn:scale-110 transition-transform" />
                      Add to Cart
                    </button>
                  </div>
                </div>
              );
            })}
            
            {filteredProducts.length === 0 && (
              <div className="col-span-full py-20 text-center flex flex-col items-center justify-center">
                <div className="w-16 h-16 bg-neutral-50 rounded-full flex items-center justify-center mb-4">
                  <ShoppingBag className="w-6 h-6 text-neutral-300" />
                </div>
                <p className="text-neutral-500 font-medium">এই ক্যাটাগরিতে বর্তমানে কোনো পণ্য নেই।</p>
              </div>
            )}
          </div>
        </section>

        {/* Customer Testimonials & Reviews Section */}
        <CustomerReviews />

        {/* Google Workspace & Firebase Cloud Hub Integration */}
        <WorkspaceHub />

        {/* Detailed Brand Story & Technical Specifications */}
        <DetailedDescription />
      </div>

      <FloatingAgent />
    </div>
  );
}
