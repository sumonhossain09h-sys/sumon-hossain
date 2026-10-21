import { useState, useEffect } from "react";
import { ArrowRight, Sparkles, ChevronLeft, ChevronRight, ShieldCheck, Truck, RefreshCw } from "lucide-react";

const PROMOS = [
  {
    id: 1,
    badge: "এক্সক্লুসিভ কালেকশন ২০২৬",
    title: "Discover Your",
    highlight: "Signature Style",
    subtitle: "উচ্চমানের ফেব্রিক এবং ট্রেন্ডি ডিজাইনের এক্সপোর্ট কোয়ালিটি পোশাকের সেরা কালেকশন। স্বপ্ন কুঠিরের সাথে সাজুন আপনার স্বপ্নের মতো।",
    image: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2564&auto=format&fit=crop",
    colors: "from-red-950/90 via-purple-900/80 to-indigo-950/90",
    themeGlow: "rgba(225, 29, 72, 0.25)"
  },
  {
    id: 2,
    badge: "গ্রীষ্মকালীন বিশেষ অফার",
    title: "Summer Collection",
    highlight: "Upto 30% Off",
    subtitle: "এই গরমে প্রশান্তি পেতে আমাদের নতুন সুতির কালেকশন ট্রাই করুন। স্টাইল এবং আরামের এক অনন্য সমন্বয়।",
    image: "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?q=80&w=2564&auto=format&fit=crop",
    colors: "from-emerald-950/90 via-teal-900/80 to-cyan-950/90",
    themeGlow: "rgba(16, 185, 129, 0.25)"
  },
  {
    id: 3,
    badge: "স্মার্ট এআই ড্রেসিং রুম",
    title: "Virtual Trial",
    highlight: "Experience Now",
    subtitle: "আপনার ছবি আপলোড করুন আর দেখুন কোন পোশাকটি আপনাকে সবচেয়ে বেশি মানায়। এআই দিয়ে স্মার্ট শপিং।",
    image: "https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?q=80&w=2564&auto=format&fit=crop",
    colors: "from-indigo-950/90 via-fuchsia-900/80 to-rose-950/90",
    themeGlow: "rgba(99, 102, 241, 0.25)"
  }
];

export default function PromoCarousel() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    // Trigger smooth entrance on mount
    const mountTimer = setTimeout(() => {
      setHasMounted(true);
    }, 50);

    return () => clearTimeout(mountTimer);
  }, []);

  useEffect(() => {
    if (isHovered) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % PROMOS.length);
    }, 6500); // Relaxed, elegant timing per slide
    return () => clearInterval(timer);
  }, [isHovered]);

  const nextSlide = () => setCurrentIndex((prev) => (prev + 1) % PROMOS.length);
  const prevSlide = () => setCurrentIndex((prev) => (prev - 1 + PROMOS.length) % PROMOS.length);

  return (
    <section 
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`relative overflow-hidden rounded-[2.5rem] bg-neutral-950 text-white min-h-[720px] flex items-center shadow-2xl border border-white/10 group transition-all duration-1000 ${
        hasMounted ? "animate-hero-fade opacity-100" : "opacity-0 translate-y-6"
      }`}
    >
      {PROMOS.map((promo, index) => {
        const isActive = index === currentIndex;

        return (
          <div 
            key={promo.id}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              isActive ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"
            }`}
          >
            {/* Animated Watermark Typography Rows */}
            <div className="absolute inset-0 overflow-hidden opacity-[0.04] pointer-events-none select-none z-0 flex flex-col justify-between py-12">
              <div className="flex whitespace-nowrap animate-watermark font-serif font-black text-[10rem] tracking-widest text-white uppercase">
                <span>SWAPNO KUTIR • EXPORT QUALITY • RED BATI • EXCLUSIVE FASHION • PREMIUM WEAR • </span>
                <span>SWAPNO KUTIR • EXPORT QUALITY • RED BATI • EXCLUSIVE FASHION • PREMIUM WEAR • </span>
              </div>
              <div className="flex whitespace-nowrap animate-watermark-reverse font-serif font-black text-[12rem] tracking-widest text-amber-300 uppercase">
                <span>RED BATI • LUXURY APPAREL • VIRTUAL TRIAL ROOM • SIGNATURE STYLE • </span>
                <span>RED BATI • LUXURY APPAREL • VIRTUAL TRIAL ROOM • SIGNATURE STYLE • </span>
              </div>
              <div className="flex whitespace-nowrap animate-watermark font-serif font-black text-[10rem] tracking-widest text-indigo-300 uppercase">
                <span>SWAPNO KUTIR • HIGH FASHION • BENGAL EXPORTS • QUALITY ASSURED • </span>
                <span>SWAPNO KUTIR • HIGH FASHION • BENGAL EXPORTS • QUALITY ASSURED • </span>
              </div>
            </div>

            {/* Abstract Premium Background Image with Cinematic Ken Burns */}
            <div className="absolute inset-0">
              <img 
                src={promo.image} 
                alt={promo.title} 
                className={`w-full h-full object-cover opacity-50 mix-blend-luminosity transition-transform duration-[7000ms] ease-out ${
                  isActive ? "scale-105 filter brightness-105" : "scale-100 filter brightness-95"
                }`}
              />
            </div>
            
            {/* Multi-Layer Premium Rich Gradient Overlays & Dynamic Atmosphere */}
            <div className={`absolute inset-0 bg-gradient-to-r ${promo.colors} mix-blend-multiply transition-colors duration-1000`}></div>
            <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/40 to-transparent opacity-95"></div>
            <div 
              className="absolute -top-24 left-1/4 w-[600px] h-[600px] rounded-full blur-[140px] pointer-events-none transition-all duration-1000"
              style={{ background: promo.themeGlow }}
            ></div>
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-fuchsia-500/15 via-transparent to-transparent mix-blend-screen"></div>
            
            {/* Main Content Area with Staggered Luxurious Entrance */}
            <div className="relative z-10 max-w-4xl p-8 sm:p-12 md:p-16 w-full h-full flex flex-col justify-center">
              
              {/* 1. Staggered Badge */}
              <div 
                className={`transform transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  isActive 
                    ? "opacity-100 translate-y-0 delay-150" 
                    : "opacity-0 -translate-y-4"
                }`}
              >
                <div className="inline-flex items-center gap-2 px-4 sm:px-5 py-2 rounded-full bg-white/10 border border-white/20 backdrop-blur-xl text-xs sm:text-sm font-medium mb-6 sm:mb-8 shadow-2xl relative overflow-hidden group/badge">
                  <div className="absolute inset-0 animate-shimmer pointer-events-none" />
                  <Sparkles className="w-4 h-4 text-amber-300 animate-spin" />
                  <span className="text-white uppercase tracking-widest text-[11px] sm:text-xs font-bold">
                    {promo.badge} • Red Bati
                  </span>
                </div>
              </div>

              {/* 2. Staggered Headline */}
              <h1 
                className={`text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-serif font-bold tracking-tight leading-[1.08] mb-6 text-white drop-shadow-2xl transform transition-all duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  isActive 
                    ? "opacity-100 translate-y-0 delay-300" 
                    : "opacity-0 translate-y-8"
                }`}
              >
                {promo.title} <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-300 via-amber-200 to-indigo-200 italic font-light drop-shadow-lg inline-block">
                  {promo.highlight}
                </span>
              </h1>

              {/* 3. Staggered Subtitle */}
              <p 
                className={`text-lg sm:text-xl md:text-2xl text-neutral-200 max-w-2xl font-normal leading-relaxed mb-8 drop-shadow-md transform transition-all duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  isActive 
                    ? "opacity-100 translate-y-0 delay-500" 
                    : "opacity-0 translate-y-6"
                }`}
              >
                {promo.subtitle}
              </p>

              {/* 4. Staggered CTA Buttons */}
              <div 
                className={`flex flex-col sm:flex-row items-start sm:items-center gap-4 transform transition-all duration-800 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  isActive 
                    ? "opacity-100 translate-y-0 scale-100 delay-700" 
                    : "opacity-0 translate-y-6 scale-95"
                }`}
              >
                <a 
                  href="#products-section" 
                  className="px-8 py-4 rounded-full bg-white text-neutral-950 font-bold hover:bg-neutral-100 transition-all flex items-center gap-2 shadow-[0_0_50px_rgba(255,255,255,0.35)] hover:shadow-[0_0_70px_rgba(255,255,255,0.6)] hover:scale-105 active:scale-95 group/btn"
                >
                  <span>Explore Collection</span> 
                  <ArrowRight className="w-5 h-5 group-hover/btn:translate-x-1 transition-transform" />
                </a>
                <a 
                  href="/trial" 
                  className="px-8 py-4 rounded-full bg-white/10 border border-white/20 text-white font-medium hover:bg-white/20 transition-all backdrop-blur-md hover:scale-105 active:scale-95 flex items-center gap-2"
                >
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  <span>Virtual AI Trial</span>
                </a>
              </div>

              {/* 5. Staggered Hallmarks / Trust Indicators */}
              <div 
                className={`mt-10 pt-6 border-t border-white/10 flex flex-wrap items-center gap-6 text-xs text-neutral-300 transform transition-all duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  isActive 
                    ? "opacity-100 translate-y-0 delay-[850ms]" 
                    : "opacity-0 translate-y-4"
                }`}
              >
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>১০০% অথেনটিক এক্সপোর্ট কোয়ালিটি</span>
                </div>
                <div className="flex items-center gap-2">
                  <Truck className="w-4 h-4 text-amber-400" />
                  <span>সারাদেশে ক্যাশ অন ডেলিভারি</span>
                </div>
                <div className="flex items-center gap-2">
                  <RefreshCw className="w-4 h-4 text-rose-400" />
                  <span>৭ দিনের ফ্রি সাইজ এক্সচেঞ্জ</span>
                </div>
              </div>

            </div>
          </div>
        );
      })}

      {/* Carousel Controls */}
      <div className="absolute bottom-10 right-10 z-20 flex gap-3">
        <button 
          onClick={prevSlide}
          aria-label="Previous slide"
          className="w-12 h-12 rounded-full bg-white/10 hover:bg-white/25 backdrop-blur-md border border-white/20 flex items-center justify-center text-white transition-all hover:scale-110 active:scale-95 shadow-lg"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
        <button 
          onClick={nextSlide}
          aria-label="Next slide"
          className="w-12 h-12 rounded-full bg-white/10 hover:bg-white/25 backdrop-blur-md border border-white/20 flex items-center justify-center text-white transition-all hover:scale-110 active:scale-95 shadow-lg"
        >
          <ChevronRight className="w-6 h-6" />
        </button>
      </div>

      {/* Slide Indicators with Elegant Progress Expansion */}
      <div className="absolute bottom-10 left-8 sm:left-12 z-20 flex items-center gap-2.5">
        {PROMOS.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setCurrentIndex(idx)}
            aria-label={`Go to slide ${idx + 1}`}
            className={`h-2 rounded-full transition-all duration-500 ${
              idx === currentIndex 
                ? "w-10 bg-gradient-to-r from-amber-300 to-white shadow-[0_0_12px_rgba(255,255,255,0.8)]" 
                : "w-2.5 bg-white/30 hover:bg-white/60"
            }`}
          />
        ))}
      </div>
    </section>
  );
}
