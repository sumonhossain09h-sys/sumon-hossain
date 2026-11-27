import React, { useState } from "react";
import { ChevronDown, ChevronUp, Bot, ExternalLink } from "lucide-react";

interface FAQItem {
  question: string;
  answer: string;
  laisaQuery: string;
}

const faqs: FAQItem[] = [
  {
    question: "স্বপ্নকুঠির ও রেডবার্ড ইন্টারন্যাশনালের সম্পর্ক কী?",
    answer: "স্বপ্নকুঠির একটি প্রিমিয়াম ফ্যাশন ব্র্যান্ড এবং এটি মূলত 'রেডবার্ড ইন্টারন্যাশনাল' (Redbird International)-এর একটি বিশেষায়িত শাখা। রেডবার্ড ইন্টারন্যাশনাল একটি প্রিমিয়ার আন্তর্জাতিক পোশাক রপ্তানিকারক প্রতিষ্ঠান, যা বিশ্বজুড়ে উচ্চমানের পোশাক তৈরি ও রপ্তানি করে।",
    laisaQuery: "স্বপ্নকুঠির এবং রেডবার্ড ইন্টারন্যাশনালের সম্পর্ক কী এবং তারা কী কাজ করে?"
  },
  {
    question: "আপনাদের পোশাকের এক্সপোর্ট কোয়ালিটি কীভাবে নিশ্চিত করেন?",
    answer: "আমাদের প্রতিটি প্রোডাক্ট আন্তর্জাতিক স্ট্যান্ডার্ড এক্সপোর্ট কোয়ালিটি নিশ্চিত করে তৈরি। নিখুঁত লং-স্ট্যাপল কটন, প্রি-শ্রাঙ্ক ওয়াশড ফিনিশ ও ডাবল-লক সেলাইয়ে তৈরি হওয়ায় ধোয়ার পরেও আকার ও রং পুরোপুরি অক্ষুণ্ণ থাকে।",
    laisaQuery: "আপনাদের পোশাকের কোয়ালিটি এবং এক্সপোর্ট স্ট্যান্ডার্ড সম্পর্কে বিস্তারিত বলো।"
  },
  {
    question: "প্রতিষ্ঠানের প্রতিষ্ঠাতা ও ব্যবস্থাপনা সম্পর্কে জানতে চাই।",
    answer: "স্বপ্নকুঠির ও রেডবার্ড ইন্টারন্যাশনালের প্রতিষ্ঠাতা সুমন হোসাইন (Sumon Hossain), যাঁর হোম ডিস্ট্রিক্ট ফরিদপুর। তিনি একজন এআই, সফটওয়্যার ডেভেলপমেন্ট ও সিস্টেম ইঞ্জিনিয়ারিং বিশেষজ্ঞ। প্রযুক্তি ও বিশ্বমানের পোশাক শিল্পের সমন্বয়ে তিনি এই প্রতিষ্ঠান পরিচালনা করছেন।",
    laisaQuery: "স্বপ্নকুঠিরের ওনার সুমন হোসাইন স্যার সম্পর্কে বিস্তারিত বলো।"
  },
  {
    question: "অফিশিয়াল ওয়েবসাইট ও ডিজিটাল বিজনেস কার্ড ভিজিট করার উপায় কী?",
    answer: "আমাদের ওনার সুমন হোসাইন স্যারের ভার্চুয়াল ডিজিটাল বিজনেস কার্ড ও প্রাতিষ্ঠানিক তথ্য পেতে ভিজিট করুন www.redbird-international.com। সেখানে সরাসরি যোগাযোগের সকল তথ্য ও পোর্টফোলিও পাওয়া যাবে।",
    laisaQuery: "আমি কি ওনারের সাথে কথা বলতে পারি বা আপনাদের অফিশিয়াল ওয়েবসাইট দেখতে পারি?"
  },
  {
    question: "ডেলিভারি এবং ক্যাশ অন ডেলিভারি (COD) পলিসি কী?",
    answer: "আমরা সারাদেশে ক্যাশ অন ডেলিভারি সুবিধা দিচ্ছি। পার্সেল পৌঁছালে আপনি প্যাকেট খুলে কাপড়ের কোয়ালিটি ও সাইজ যাচাই করে মূল্য পরিশোধ করতে পারবেন। সাইজে সামান্য অমিল হলেও ৭ দিনের ফ্রি সাইজ এক্সচেঞ্জ সুবিধা রয়েছে।",
    laisaQuery: "ক্যাশ অন ডেলিভারিতে চেক করার নিয়ম কী?"
  }
];

export default function FAQs() {
  const [activeIndex, setActiveIndex] = useState<number | null>(0);

  const toggleFAQ = (index: number) => {
    setActiveIndex(activeIndex === index ? null : index);
  };

  const askLaisa = (query: string) => {
    const event = new CustomEvent("laisa:ask", { detail: { query } });
    window.dispatchEvent(event);
  };

  return (
    <section className="bg-[#10121A] rounded-2xl p-8 sm:p-12 border border-white/10 space-y-10 shadow-xl">
      <div className="space-y-2 text-center max-w-2xl mx-auto">
        <span className="text-xs font-semibold uppercase tracking-widest text-rose-400">
          সাধারণ জিজ্ঞাসা
        </span>
        <h2 className="text-2xl sm:text-3xl font-serif font-bold text-white tracking-tight text-balance">
          সচরাচর জিজ্ঞাসিত প্রশ্ন ও স্পষ্ট উত্তর
        </h2>
        <p className="text-zinc-400 text-sm">
          আমাদের পণ্য, এক্সপোর্ট স্ট্যান্ডার্ড ও ডেলিভারি সেবা সম্পর্কে যেকোনো প্রশ্নের উত্তর সহজে জেনে নিন।
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

        {/* FAQ Accordion */}
        <div className="lg:col-span-7 space-y-3">
          {faqs.map((faq, index) => (
            <div
              key={index}
              className="border border-white/10 rounded-xl overflow-hidden bg-[#151824] transition-colors"
            >
              <button
                type="button"
                onClick={() => toggleFAQ(index)}
                className="w-full px-5 py-4 flex items-center justify-between text-left gap-4 hover:bg-white/[0.03] transition-colors cursor-pointer"
              >
                <span className="font-medium text-sm text-white">
                  {faq.question}
                </span>
                {activeIndex === index ? (
                  <ChevronUp className="w-4 h-4 text-amber-400 shrink-0" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-zinc-400 shrink-0" />
                )}
              </button>

              {activeIndex === index && (
                <div className="px-5 pb-5 pt-2 space-y-3 bg-[#10121B] border-t border-white/[0.06]">
                  <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
                    {faq.answer}
                  </p>
                  <button
                    type="button"
                    onClick={() => askLaisa(faq.laisaQuery)}
                    className="inline-flex items-center gap-1.5 text-xs text-amber-400 hover:text-amber-300 font-medium underline underline-offset-4 cursor-pointer"
                  >
                    <Bot className="w-3.5 h-3.5" />
                    <span>লাইসাকে এই বিষয়ে বিস্তারিত জিজ্ঞেস করুন</span>
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Corporate Credential Card */}
        <div className="lg:col-span-5 bg-gradient-to-br from-[#161926] to-[#11131D] border border-white/10 p-6 sm:p-8 rounded-2xl space-y-5 relative overflow-hidden">
          <div className="space-y-1 pb-4 border-b border-white/10">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-400">
              কর্পোরেট পরিচিতি
            </span>
            <h3 className="text-xl font-serif font-bold text-white">
              Redbird International
            </h3>
            <p className="text-xs text-zinc-400">
              একটি স্বনামধন্য আন্তর্জাতিক পোশাক রপ্তানিকারক প্রতিষ্ঠান
            </p>
          </div>

          <div className="space-y-3 text-xs text-zinc-300">
            <div>
              <span className="font-semibold text-white block">ব্যবস্থাপনা ও প্রযুক্তি প্রধান:</span>
              <span>সুমন হোসাইন (Sumon Hossain), ফরিদপুর</span>
            </div>
            <div>
              <span className="font-semibold text-white block">বিশেষত্ব:</span>
              <span>আর্টিফিশিয়াল ইন্টেলিজেন্স, সফটওয়্যার ডেভেলপমেন্ট ও গার্মেন্টস এক্সপোর্ট</span>
            </div>
            <div>
              <span className="font-semibold text-white block">ডিজিটাল বিজনেস কার্ড:</span>
              <a
                href="https://www.redbird-international.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-amber-400 hover:text-amber-300 font-semibold hover:underline inline-flex items-center gap-1 mt-0.5"
              >
                <span>www.redbird-international.com</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={() => {
                const chatBtn = document.querySelector('button[aria-label="Open AI Assistant"]') as HTMLButtonElement;
                if (chatBtn) chatBtn.click();
              }}
              className="w-full py-3 px-4 bg-gradient-to-r from-rose-600 to-amber-600 hover:opacity-95 text-white rounded-xl text-xs font-semibold transition-opacity flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-rose-950/40"
            >
              <Bot className="w-4 h-4" />
              <span>লাইসা এআই স্টাইলিস্টের সাথে কথা বলুন</span>
            </button>
          </div>
        </div>

      </div>
    </section>
  );
}
