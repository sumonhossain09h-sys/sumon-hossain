import { 
  Sparkles, 
  ShieldCheck, 
  Shirt, 
  Globe, 
  Award, 
  Layers, 
  Zap, 
  Bot, 
  CheckCircle, 
  ArrowUpRight,
  TrendingUp,
  Cpu
} from "lucide-react";

export default function DetailedDescription() {
  return (
    <section className="w-full space-y-16 py-12 px-2">
      {/* Primary Brand & Story Section */}
      <div className="bg-gradient-to-br from-white via-neutral-50 to-neutral-100 rounded-[2.5rem] p-8 md:p-14 border border-neutral-200/80 shadow-[0_20px_50px_rgba(0,0,0,0.04)] relative overflow-hidden">
        <div className="max-w-4xl space-y-6 relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-red-100/80 border border-red-200 text-red-700 text-xs font-bold uppercase tracking-wider">
            <Award className="w-4 h-4" /> About Swapno Kutheir • স্বপ্ন কুঠির পরিচিতি
          </div>
          
          <h2 className="text-3xl md:text-5xl font-serif font-bold text-neutral-900 leading-tight">
            রেড বাতি ইন্টারন্যাশনাল-এর একটি বিশ্বস্ত ও স্বনামধন্য <br />
            <span className="text-red-600 italic font-light">এক্সপোর্ট কোয়ালিটি ফ্যাশন ব্র্যান্ড</span>
          </h2>
          
          <p className="text-neutral-700 text-base md:text-lg leading-relaxed font-normal">
            <strong>স্বপ্ন কুঠির (Swapno Kutheir)</strong> তরুণ ও ফ্যাশন সচেতন গ্রাহকদের জন্য সেরা ফেব্রিক ও আকর্ষণীয় ডিজাইনের প্রিমিয়াম এক্সপোর্ট কোয়ালিটির পোশাক পরিবেশন করে আসছে। আমাদের প্রতিটি পণ্য সর্বোচ্চ গুণমান বজায় রেখে আধুনিক প্রযুক্তি ও নিখুঁত কারুকার্যের মাধ্যমে প্রস্তুত করা হয়।
          </p>
        </div>

        {/* Feature Grid inside Detailed Description */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-12 relative z-10">
          {[
            {
              icon: <Shirt className="w-6 h-6 text-red-600" />,
              title: "১০০% প্রিমিয়াম ফেব্রিক",
              desc: "কম্বড কটন, টুইল এবং এক্সপোর্ট গ্রেইডের সফট স্ট্রেচ ডেনিম উপাদান।"
            },
            {
              icon: <Bot className="w-6 h-6 text-fuchsia-600" />,
              title: "লাইভ ভয়েস অ্যাসিস্ট্যান্ট",
              desc: "লাইসার (Laisa AI) সাথে সরাসরি কথা বলে মুহূর্তেই সঠিক সাইজ নির্ধারণ।"
            },
            {
              icon: <Zap className="w-6 h-6 text-indigo-600" />,
              title: "ভার্চুয়াল ট্রায়াল রুম",
              desc: "ক্যামেরা ও এআই জেনারেটিভ মডেলিংশৈলীতে পোশাকের মান যাচাই।"
            },
            {
              icon: <Globe className="w-6 h-6 text-emerald-600" />,
              title: "গ্লোবাল ক্লাউড সিঙ্ক",
              desc: "গুগল ড্রাইভ, শীটস ও ক্যালেন্ডারে ১-ক্লিকে অর্ডার ও রিমাইন্ডার ব্যাকআপ।"
            }
          ].map((item, idx) => (
            <div key={idx} className="bg-white p-6 rounded-2xl border border-neutral-200/60 shadow-sm hover:shadow-md transition-shadow space-y-3">
              <div className="p-3 bg-neutral-50 rounded-xl w-fit">{item.icon}</div>
              <h3 className="font-bold text-neutral-900 text-lg">{item.title}</h3>
              <p className="text-neutral-600 text-sm leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Product & Manufacturing Quality Specifications */}
      <div className="bg-neutral-900 text-white rounded-[2.5rem] p-8 md:p-14 shadow-2xl border border-neutral-800 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <div className="space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-bold uppercase tracking-wider text-amber-300">
            <ShieldCheck className="w-4 h-4 text-amber-300" /> Export Standards & Manufacturing
          </div>
          <h2 className="text-3xl md:text-4xl font-serif font-bold text-white leading-tight">
            গুণগত মান ও কারিগরি উৎকর্ষতা
          </h2>
          <p className="text-neutral-300 text-sm md:text-base leading-relaxed">
            স্বপ্ন কুঠির পোশাক তৈরিতে আন্তর্জাতিক কোয়ালিটি কন্ট্রোল মানদণ্ড অনুসরণ করে। ১০০% রঙিন সুতার গুণমান (Color Fastness), স্থায়িত্ব এবং সঠিক সাইজিং নিখুঁত রাখতে প্রতিটি ব্যাচ ল্যাব টেস্ট করা হয়।
          </p>

          <div className="space-y-3 pt-2">
            {[
              "কম্বড বায়ো-ওয়াশড কটন (Pilling Resistant Fabric)",
              "ডাবল নিডেল স্টিচিং ও শক্তপোক্ত প্রিমিয়াম সেলাই",
              "ইকো-ফ্রেন্ডলি ক্ষতিকারক রাসায়নিকমুক্ত ড্রাই ডাইং",
              "সাইজ নির্ভুলতার জন্য আন্তর্জাতিক ইউরো-এশিয়ান ফিটিং চার্ট"
            ].map((text, i) => (
              <div key={i} className="flex items-center gap-3 text-sm text-neutral-200 font-medium">
                <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span>{text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Expansion Roadmap Card */}
        <div className="bg-white/5 border border-white/10 rounded-3xl p-8 space-y-6 backdrop-blur-xl">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-fuchsia-400" /> ভবিষ্যতের প্রসারণ পরিকল্পনা (Expansion Plan)
            </h3>
            <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 bg-fuchsia-500/20 text-fuchsia-300 rounded-full border border-fuchsia-500/30">
              Roadmap 2026+
            </span>
          </div>

          <div className="space-y-4 text-xs text-neutral-300 leading-relaxed">
            <div className="p-4 rounded-xl bg-white/5 border border-white/5 flex gap-3">
              <Cpu className="w-5 h-5 text-indigo-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-white text-sm mb-1">স্মার্ট রিটেইল কিওস্ক (Smart Fitting Kiosks)</p>
                <p>দেশজুড়ে আউটলেট সমূহে এআই পরিচালিত স্মার্ট মিরর যুক্ত কাস্টম ট্রায়াল সিস্টেম চালু।</p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-white/5 border border-white/5 flex gap-3">
              <Globe className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-white text-sm mb-1">আন্তর্জাতিক শিপিং (Cross-Border E-Commerce)</p>
                <p>দক্ষিণ এশিয়া ও মধ্যপ্রাচ্যের গ্রাহকদের জন্য সরাসরি এক্সপ্রেস ডেলিভারি সুবিধা।</p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-white/5 border border-white/5 flex gap-3">
              <Layers className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-white text-sm mb-1">কাস্টম ফিটিং ও পার্সোনালাইজেশন</p>
                <p>গ্রাহকের ৩ডি বডি মেজারমেন্ট ডাটা অনুযায়ী নিজস্ব মেজারমেন্ট কাস্টমাইজড অর্ডারিং।</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
