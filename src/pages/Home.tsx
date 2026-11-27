import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  ArrowRight, Sparkles, ShoppingBag, ExternalLink, Bot, Award
} from "lucide-react";
import ProductCatalog from "../components/ProductCatalog";
import RecommendationsSection from "../components/RecommendationsSection";
import CustomerReviews from "../components/CustomerReviews";
import FAQs from "../components/FAQs";
import SmartImage from "../components/SmartImage";
import { useShop } from "../context/ShopContext";
import { useLaisa } from "../context/LaisaContext";

const HERO_IMAGE = "/assets/images/hero_dark_atelier_editorial_1794978078551.jpg";

export default function Home() {
  const [activeCategory, setActiveCategory] = useState("সব কালেকশন");
  const { openSizeGuide } = useShop();
  const laisaVoice = useLaisa();
  const location = useLocation();

  // Sync URL hash anchors (#panjabi-ethnic, #mens-collection, #womens-collection) to active category
  useEffect(() => {
    if (location.hash === "#panjabi-ethnic") {
      setActiveCategory("পাঞ্জাবি ও এথনিক");
      document.getElementById("products-section")?.scrollIntoView({ behavior: "smooth" });
    } else if (location.hash === "#mens-collection") {
      setActiveCategory("ছেলেদের কালেকশন");
      document.getElementById("products-section")?.scrollIntoView({ behavior: "smooth" });
    } else if (location.hash === "#womens-collection") {
      setActiveCategory("মেয়েদের কালেকশন");
      document.getElementById("products-section")?.scrollIntoView({ behavior: "smooth" });
    }
  }, [location.hash]);

  return (
    <div className="flex flex-col relative w-full space-y-20 md:space-y-28">

      {/* 1. Dark Mode Atelier Hero with High-Impact Graphic Gradients */}
      <section className="relative rounded-3xl overflow-hidden bg-[#10121A] border border-white/10 shadow-2xl">
        {/* Ambient Graphic Mesh Behind Content */}
        <div
          className="absolute -top-24 -left-24 w-96 h-96 rounded-full pointer-events-none opacity-30 blur-3xl"
          style={{ background: "radial-gradient(circle, rgba(244,63,94,0.45) 0%, transparent 70%)" }}
          aria-hidden="true"
        />
        <div
          className="absolute -bottom-24 left-1/3 w-96 h-96 rounded-full pointer-events-none opacity-25 blur-3xl"
          style={{ background: "radial-gradient(circle, rgba(245,158,11,0.4) 0%, transparent 70%)" }}
          aria-hidden="true"
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[540px] items-stretch relative z-10">

          {/* Left Hero Value Proposition */}
          <div className="lg:col-span-6 p-8 sm:p-12 md:p-16 flex flex-col justify-between space-y-8">
            <div className="space-y-5">
              <div className="flex items-center gap-2.5 text-xs font-semibold uppercase tracking-widest text-amber-400">
                <span>Redbird International</span>
                <span className="text-zinc-600" aria-hidden="true">·</span>
                <span className="text-zinc-300">আন্তর্জাতিক পোশাক রপ্তানিকারক</span>
              </div>

              <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-white tracking-tight leading-[1.16] text-balance">
                আন্তর্জাতিক মানের পোশাক,{" "}
                <span className="italic font-normal graphic-text-gradient">
                  ডার্ক লাক্সারি ও আভিজাত্য
                </span>
              </h1>

              <p className="text-zinc-300 text-sm sm:text-base leading-relaxed max-w-xl">
                স্বপ্নকুঠির হলো রেডবার্ড ইন্টারন্যাশনালের বিশেষায়িত ডিরেক্ট-টু-কনজিউমার ফ্যাশন হাউস। বিশ্ববাজারে রপ্তানি হওয়া ১০০% কম্বড কটন, ২/১ টুইল চিনো ও ঐতিহ্যবাহী পাঞ্জাবি এখন সরাসরি ফ্যাক্টরি ফিনিশে।
              </p>
            </div>

            {/* Action Controls */}
            <div className="space-y-6 pt-2">
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href="#products-section"
                  className="px-6 py-3.5 bg-gradient-to-r from-rose-600 via-red-600 to-amber-500 hover:opacity-95 text-white text-xs sm:text-sm font-semibold rounded-xl transition-all flex items-center gap-2 shadow-lg shadow-rose-950/50 whitespace-nowrap shrink-0"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>কালেকশন দেখুন</span>
                </a>

                <Link
                  to="/trial"
                  className="px-5 py-3.5 bg-[#191D29] hover:bg-[#222738] border border-white/15 text-zinc-100 text-xs sm:text-sm font-medium rounded-xl transition-colors flex items-center gap-2 whitespace-nowrap shrink-0"
                >
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  <span>ভার্চুয়াল ট্রায়াল রুম</span>
                </Link>

                <button
                  type="button"
                  onClick={() => laisaVoice.triggerWelcome({ force: true })}
                  className="px-4 py-3.5 text-zinc-300 hover:text-amber-300 text-xs font-medium transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                  title="লাইসা স্টাইলিস্টের সাথে পরিচিত হোন"
                >
                  <Bot className="w-4 h-4 text-rose-400" />
                  <span>লাইসার কথা শুনুন</span>
                </button>
              </div>

              {/* 3-Point Quantitative Export Standard Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-white/10 text-xs">
                <div className="space-y-0.5">
                  <span className="font-semibold text-white block">১০০% এক্সপোর্ট গ্রেড</span>
                  <span className="text-zinc-400 text-[11px]">প্রি-শ্রাঙ্ক ১৮০+ GSM সুতি</span>
                </div>
                <div className="space-y-0.5">
                  <span className="font-semibold text-white block">প্যাকেট দেখে পেমেন্ট</span>
                  <span className="text-zinc-400 text-[11px]">ক্যাশ অন ডেলিভারি সুবিধা</span>
                </div>
                <div className="space-y-0.5">
                  <span className="font-semibold text-white block">৭ দিনের সাইজ এক্সচেঞ্জ</span>
                  <span className="text-zinc-400 text-[11px]">ঝামেলাহীন দ্রুত পরিবর্তন</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Hero Photography Showcase */}
          <div className="lg:col-span-6 relative overflow-hidden bg-[#0A0C12] min-h-[380px] lg:min-h-full">
            <SmartImage
              src={HERO_IMAGE}
              alt="Redbird International x Swapnokuthir Dark Luxury Atelier Collection"
              fallbackTitle="Redbird International Signature Atelier"
              className="w-full h-full object-cover object-center"
              loading="eager"
            />
            {/* Measured Scrim Overlay for Guaranteed WCAG AA Contrast */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#07080C] via-[#07080C]/20 to-transparent pointer-events-none" />

            <div className="absolute bottom-5 left-5 right-5 bg-[#0E1118]/85 backdrop-blur-xl text-zinc-200 p-4 rounded-xl flex items-center justify-between gap-4 border border-white/10 shadow-xl">
              <div className="space-y-0.5 min-w-0">
                <p className="font-semibold text-white text-xs sm:text-sm truncate">রেডবার্ড সিগনেচার এক্সপোর্ট ফিনিশ</p>
                <p className="text-zinc-400 text-[11px] truncate">প্রিমিয়াম হ্যান্ড-লুম পাঞ্জাবি ও ২/১ টুইল চিনো</p>
              </div>
              <button
                type="button"
                onClick={() => openSizeGuide()}
                className="text-amber-400 hover:text-amber-300 text-xs flex items-center gap-1 font-semibold whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>মাপের চার্ট</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

        </div>
      </section>

      {/* 2. Redbird International Corporate Heritage & Virtual Business Card */}
      <section className="bg-[#10121A] rounded-2xl border border-white/10 p-8 sm:p-10 shadow-xl relative overflow-hidden">
        <div
          className="absolute top-0 right-0 w-72 h-72 rounded-full pointer-events-none opacity-20 blur-3xl"
          style={{ background: "radial-gradient(circle, rgba(245,158,11,0.4) 0%, transparent 70%)" }}
          aria-hidden="true"
        />

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center relative z-10">
          <div className="md:col-span-7 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-400 uppercase tracking-wider">
              <Award className="w-4 h-4 text-rose-400" />
              <span>রেডবার্ড ইন্টারন্যাশনাল পরিচিতি</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-white tracking-tight text-balance">
              একই সুতায় গাঁথা স্বপ্ন, বিশ্বমানের রপ্তানি মান
            </h2>
            <p className="text-zinc-300 text-sm leading-relaxed">
              রেডবার্ড ইন্টারন্যাশনাল একটি স্বনামধন্য পোশাক প্রস্তুতকারক ও আন্তর্জাতিক রপ্তানিকারক প্রতিষ্ঠান। আমাদের প্রতিষ্ঠাতা সুমন হোসাইন (হোম ডিস্ট্রিক্ট ফরিদপুর), একজন এআই, কোডিং ও সফটওয়্যার ডেভেলপিং বিশেষজ্ঞ। আন্তর্জাতিক বাজারে যে বিশ্বমানের পোশাক পৌঁছায়, দেশের গ্রাহকদের হাতে সেই একই নির্ভুল ফিনিশ পৌঁছে দেওয়াই আমাদের অঙ্গীকার।
            </p>
          </div>

          <div className="md:col-span-5 flex flex-col gap-3 justify-center">
            <div className="bg-[#161925] p-4 rounded-xl border border-white/10 hover:border-amber-500/40 transition-colors">
              <span className="text-xs text-zinc-400 font-medium block">অফিশিয়াল ওয়েবসাইট ও ডিজিটাল বিজনেস কার্ড</span>
              <a
                href="https://www.redbird-international.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-amber-400 hover:text-amber-300 font-semibold text-sm inline-flex items-center gap-1.5 mt-1 transition-colors"
              >
                <span>www.redbird-international.com</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            <div className="bg-[#161925] p-4 rounded-xl border border-white/10">
              <span className="text-xs text-zinc-400 font-medium block">ব্যক্তিগত স্টাইলিং ও কাস্টমার সহায়তা</span>
              <span className="text-white font-semibold text-sm block mt-1">
                লাইসা এআই ভয়েস স্টাইলিস্ট · ২৪/৭ ডিরেক্ট গাইডেন্স
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Main Curated Product Catalog */}
      <section id="products-section" className="scroll-mt-24 space-y-8">
        <ProductCatalog
          category={activeCategory}
          onCategoryChange={setActiveCategory}
        />
      </section>

      {/* 4. Personalized Hybrid AI Recommendation Engine */}
      <section className="space-y-8">
        <RecommendationsSection />
      </section>

      {/* 5. Verified Customer Reviews */}
      <section className="space-y-8">
        <CustomerReviews />
      </section>

      {/* 6. Brand FAQs */}
      <section className="space-y-8">
        <FAQs />
      </section>

    </div>
  );
}
