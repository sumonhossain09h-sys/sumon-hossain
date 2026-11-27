import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  Check,
  MapPin,
  Phone,
  Clock,
  Truck,
  ShieldCheck,
  RefreshCw,
  ExternalLink,
  Ruler,
  ShoppingBag
} from "lucide-react";
import { saveNewsletterSubscriberToFirestore } from "../lib/firebase";
import { useShop } from "../context/ShopContext";
import { useNotifications } from "../context/NotificationContext";

export default function Footer() {
  const { openSizeGuide } = useShop();
  const { notifyNewsletterSubscribed } = useNotifications();
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim();
    if (!cleanEmail || !cleanEmail.includes("@")) return;

    setIsSubmitting(true);
    try {
      await saveNewsletterSubscriberToFirestore({
        email: cleanEmail,
        source: "footer_newsletter"
      });
      setIsSuccess(true);
      await notifyNewsletterSubscribed(cleanEmail, "WELCOME");
    } catch {
      setIsSuccess(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <footer className="bg-[#050609] text-zinc-400 border-t border-white/[0.08] pt-16 pb-12 relative z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">

          {/* Col 1: Brand & Origin */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-rose-600 to-amber-500 text-white flex items-center justify-center font-serif text-xs font-bold">
                RB
              </div>
              <div className="flex flex-col">
                <span className="text-xl font-serif font-bold text-white tracking-tight leading-none">স্বপ্নকুঠির</span>
                <span className="text-[10px] font-medium text-amber-400 uppercase tracking-widest mt-0.5">Redbird International</span>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed max-w-sm">
              স্বপ্নকুঠির মূলত রেডবার্ড ইন্টারন্যাশনাল (Redbird International)-এর একটি বিশেষায়িত আন্তর্জাতিক পোশাক রপ্তানি উইং। বিশ্বমানের ১০০% অরিজিনাল এক্সপোর্ট কোয়ালিটির পোশাক আমরা সরাসরি গ্রাহকদের দোরগোড়ায় পৌঁছে দিই।
            </p>

            <div className="space-y-2 text-xs text-zinc-400 pt-2">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <span>বাড়ি #১২, রোড #০৫, গুলশান-১, ঢাকা - ১২১২, বাংলাদেশ</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-amber-400 shrink-0" />
                <span className="tabular-nums">হটলাইন: +880 1700-123456 (সকাল ৯টা - রাত ১০টা)</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-indigo-400 shrink-0" />
                <span>ডেলিভারি: সারাদেশে ক্যাশ অন ডেলিভারি (২৪ - ৭২ ঘণ্টা)</span>
              </div>
            </div>
          </div>

          {/* Col 2: Collections */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-white">পোশাক সংগ্রহ</h4>
            <ul className="space-y-2 text-xs text-zinc-400">
              <li>
                <a href="#products-section" className="hover:text-amber-300 transition-colors">টুইল চিনো প্যান্ট</a>
              </li>
              <li>
                <a href="#products-section" className="hover:text-amber-300 transition-colors">এক্সপোর্ট কম্বড টি-শার্ট</a>
              </li>
              <li>
                <a href="#products-section" className="hover:text-amber-300 transition-colors">রয়েল সুতি-সিল্ক পাঞ্জাবি</a>
              </li>
              <li>
                <a href="#products-section" className="hover:text-amber-300 transition-colors">মেয়েদের ট্রেন্ডি ডেনিম</a>
              </li>
              <li>
                <Link to="/trial" className="hover:text-amber-300 transition-colors">ভার্চুয়াল ট্রায়াল রুম</Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Customer Service */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-white">গ্রাহক সেবা ও নীতি</h4>
            <ul className="space-y-2 text-xs text-zinc-400">
              <li>
                <button
                  type="button"
                  onClick={() => openSizeGuide()}
                  className="hover:text-amber-300 transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <Ruler className="w-3.5 h-3.5 text-zinc-500" />
                  <span>সাইজ গাইড ও মাপের চার্ট</span>
                </button>
              </li>
              <li>
                <Link to="/order-status" className="hover:text-amber-300 transition-colors flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5 text-zinc-500" />
                  <span>অর্ডার ট্র্যাকিং</span>
                </Link>
              </li>
              <li>
                <Link to="/orders" className="hover:text-amber-300 transition-colors flex items-center gap-1.5">
                  <ShoppingBag className="w-3.5 h-3.5 text-zinc-500" />
                  <span>অর্ডারের ইতিহাস</span>
                </Link>
              </li>
              <li className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>প্যাকেট চেক করে ক্যাশ অন ডেলিভারি</span>
              </li>
              <li className="flex items-center gap-1.5">
                <RefreshCw className="w-3.5 h-3.5 text-amber-400" />
                <span>৭ দিনের সম্পূর্ণ ফ্রি সাইজ এক্সচেঞ্জ</span>
              </li>
            </ul>
          </div>

          {/* Col 4: Newsletter & Owner Info */}
          <div className="lg:col-span-3 space-y-4">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-white">নিউজলেটার ও পরিচিতি</h4>
            <p className="text-xs text-zinc-400 leading-relaxed">
              নতুন এক্সপোর্ট লট ও কালেকশন উন্মোচনের খবর পেতে যুক্ত থাকুন।
            </p>

            {isSuccess ? (
              <div className="p-3 bg-[#121520] rounded-lg border border-emerald-500/30 text-xs text-emerald-300 flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>ধন্যবাদ! আপনি সফলভাবে যুক্ত হয়েছেন।</span>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex gap-2">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="আপনার ইমেইল..."
                  className="w-full px-3 py-2 bg-[#121520] border border-white/10 rounded-lg text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-amber-400"
                />
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 bg-gradient-to-r from-rose-600 to-amber-600 hover:opacity-95 text-white rounded-lg text-xs font-semibold shrink-0 transition-opacity cursor-pointer"
                >
                  যুক্ত হোন
                </button>
              </form>
            )}

            <div className="pt-2 border-t border-white/[0.08] space-y-1 text-xs">
              <span className="text-zinc-500 block">মালিক ও টেকনোলজি লিড:</span>
              <span className="text-zinc-200 block font-medium">সুমন হোসাইন (ফরিদপুর) · AI & Software Expert</span>
              <a
                href="https://www.redbird-international.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-amber-400 hover:text-amber-300 inline-flex items-center gap-1 transition-colors mt-0.5"
              >
                <span>www.redbird-international.com</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

        </div>

        {/* Clean Copyright Bar */}
        <div className="pt-8 border-t border-white/[0.06] flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <p>
            &copy; {new Date().getFullYear()} Redbird International × স্বপ্নকুঠির (Shopnokuthir). সর্বস্বত্ব সংরক্ষিত।
          </p>
          <div className="flex items-center gap-3 text-zinc-400 text-[11px]">
            <span>ক্যাশ অন ডেলিভারি (COD)</span>
            <span aria-hidden="true">·</span>
            <span>বিকাশ</span>
            <span aria-hidden="true">·</span>
            <span>নগদ</span>
            <span aria-hidden="true">·</span>
            <span>ভিসা / মাস্টারকার্ড</span>
          </div>
        </div>

      </div>
    </footer>
  );
}
