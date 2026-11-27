import React from "react";
import { X, GitCompare, Star, CheckCircle2, ShoppingBag, Ruler, Heart } from "lucide-react";
import { useShop } from "../context/ShopContext";
import { getProductFabricDetails } from "./ProductQuickViewModal";
import SmartImage from "./SmartImage";

export default function ProductComparisonModal() {
  const {
    comparisonList,
    toggleComparison,
    wishlist,
    toggleWishlist,
    products,
    isComparisonModalOpen,
    setIsComparisonModalOpen,
    addToCart,
    openSizeGuide
  } = useShop();

  if (!isComparisonModalOpen) return null;

  const comparisonProducts = comparisonList
    .map(id => products.find(p => p.id === id))
    .filter(Boolean);

  const handleClose = () => setIsComparisonModalOpen(false);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={handleClose}
    >
      <div
        className="bg-[#0D0F16] text-zinc-100 rounded-2xl w-full max-w-5xl max-h-[90vh] overflow-hidden shadow-2xl border border-white/15 flex flex-col relative"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 border-b border-white/10 flex items-center justify-between bg-[#121520]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-rose-600 to-amber-500 flex items-center justify-center text-white">
              <GitCompare className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-serif font-bold text-white">পোশাকের বৈশিষ্ট্য তুলনা</h2>
              <p className="text-xs text-zinc-400 font-medium">নির্বাচিত পোশাকগুলোর ফেব্রিক ও সাইজ তুলনা করুন</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="w-9 h-9 rounded-full bg-white/[0.06] hover:bg-white/[0.12] text-zinc-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-x-auto custom-scrollbar p-6">
          {comparisonProducts.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-3 py-16">
              <GitCompare className="w-12 h-12 text-zinc-600" />
              <p className="text-zinc-400 font-medium text-xs">তুলনা করার জন্য কোনো পোশাক নির্বাচন করা হয়নি</p>
              <button
                type="button"
                onClick={handleClose}
                className="px-5 py-2 bg-gradient-to-r from-rose-600 to-amber-600 text-white rounded-lg text-xs font-semibold hover:opacity-95 transition-opacity cursor-pointer"
              >
                ক্যাটালগ দেখুন
              </button>
            </div>
          ) : (
            <table className="w-full min-w-[700px] border-collapse bg-[#131622] rounded-xl overflow-hidden border border-white/10">
              <thead>
                <tr className="bg-[#181B27]">
                  <th className="w-1/4 p-4 text-left border-b border-white/10 text-xs font-semibold text-zinc-300">বৈশিষ্ট্য</th>
                  {comparisonProducts.map(p => (
                    <th key={p!.id} className="w-1/4 p-4 border-b border-white/10">
                      <div className="space-y-3">
                        <div className="relative aspect-[4/5] rounded-lg overflow-hidden border border-white/10">
                          <SmartImage src={p!.image} alt={p!.title} className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={() => toggleWishlist(p!.id)}
                            aria-pressed={wishlist.includes(p!.id)}
                            aria-label={wishlist.includes(p!.id) ? "পছন্দের তালিকা থেকে বাদ দিন" : "পছন্দের তালিকায় রাখুন"}
                            className={`absolute top-2 left-2 p-1.5 rounded-full backdrop-blur-sm border transition-colors cursor-pointer ${
                              wishlist.includes(p!.id)
                                ? "bg-rose-500/25 border-rose-500/50 text-rose-400"
                                : "bg-black/80 border-white/10 text-zinc-300 hover:text-rose-400"
                            }`}
                            title={wishlist.includes(p!.id) ? "পছন্দের তালিকা থেকে বাদ দিন" : "পছন্দের তালিকায় রাখুন"}
                          >
                            <Heart className={`w-3 h-3 ${wishlist.includes(p!.id) ? "fill-rose-500 text-rose-500" : ""}`} />
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleComparison(p!.id)}
                            className="absolute top-2 right-2 p-1 bg-black/80 hover:bg-rose-600 text-white rounded-full transition-colors cursor-pointer"
                            title="তালিকা থেকে বাদ দিন"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                        <div className="text-center">
                          <h3 className="font-semibold text-xs text-white line-clamp-2 min-h-[32px]">{p!.title}</h3>
                          <span className="text-sm font-mono tabular-nums font-bold text-amber-300 mt-0.5 block">{p!.price}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => addToCart(p!, p!.sizes[0], p!.colors[0])}
                          className="w-full py-2 bg-gradient-to-r from-rose-600 to-amber-600 text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 hover:opacity-95 transition-opacity cursor-pointer"
                        >
                          <ShoppingBag className="w-3.5 h-3.5" /> ব্যাগে নিন
                        </button>
                      </div>
                    </th>
                  ))}
                  {Array.from({ length: 3 - comparisonProducts.length }).map((_, i) => (
                    <th key={`empty-${i}`} className="w-1/4 p-4 border-b border-white/10 opacity-40">
                      <div className="aspect-[4/5] bg-[#10121B] rounded-lg border border-dashed border-white/15 flex items-center justify-center">
                        <span className="text-zinc-500 font-medium text-xs">+ যোগ করুন</span>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="text-xs divide-y divide-white/[0.06]">
                <tr>
                  <td className="p-3.5 font-medium text-zinc-400 bg-[#151824]">কাস্টমার রেটিং</td>
                  {comparisonProducts.map(p => (
                    <td key={p!.id} className="p-3.5 text-center">
                      <div className="flex items-center justify-center gap-1 text-amber-400 font-mono">
                        <Star className="w-3.5 h-3.5 fill-amber-400" />
                        <span className="text-white">{p!.rating}</span>
                        <span className="text-zinc-500 font-normal">({p!.reviewCount})</span>
                      </div>
                    </td>
                  ))}
                  {Array.from({ length: 3 - comparisonProducts.length }).map((_, i) => <td key={`e-r-${i}`} className="p-3.5"></td>)}
                </tr>

                <tr>
                  <td className="p-3.5 font-medium text-zinc-400 bg-[#151824]">ফেব্রিক উপাদান</td>
                  {comparisonProducts.map(p => {
                    const fabric = getProductFabricDetails(p!);
                    return (
                      <td key={p!.id} className="p-3.5 text-center font-medium text-zinc-200">
                        {fabric.composition}
                      </td>
                    );
                  })}
                  {Array.from({ length: 3 - comparisonProducts.length }).map((_, i) => <td key={`e-f-${i}`} className="p-3.5"></td>)}
                </tr>

                <tr>
                  <td className="p-3.5 font-medium text-zinc-400 bg-[#151824]">ফেব্রিক ওজন (GSM)</td>
                  {comparisonProducts.map(p => {
                    const fabric = getProductFabricDetails(p!);
                    return (
                      <td key={p!.id} className="p-3.5 text-center font-mono font-medium text-amber-300">
                        {fabric.gsm}
                      </td>
                    );
                  })}
                  {Array.from({ length: 3 - comparisonProducts.length }).map((_, i) => <td key={`e-g-${i}`} className="p-3.5"></td>)}
                </tr>

                <tr>
                  <td className="p-3.5 font-medium text-zinc-400 bg-[#151824]">বুনন শৈলী</td>
                  {comparisonProducts.map(p => {
                    const fabric = getProductFabricDetails(p!);
                    return (
                      <td key={p!.id} className="p-3.5 text-center text-zinc-300">
                        {fabric.weaveType}
                      </td>
                    );
                  })}
                  {Array.from({ length: 3 - comparisonProducts.length }).map((_, i) => <td key={`e-w-${i}`} className="p-3.5"></td>)}
                </tr>

                <tr>
                  <td className="p-3.5 font-medium text-zinc-400 bg-[#151824]">উপলব্ধ সাইজসমূহ</td>
                  {comparisonProducts.map(p => (
                    <td key={p!.id} className="p-3.5 text-center">
                      <div className="flex flex-wrap justify-center gap-1">
                        {p!.sizes.map(sz => (
                          <span key={sz} className="px-1.5 py-0.5 bg-[#1B1F2E] rounded text-[10px] font-mono text-zinc-300 border border-white/10">{sz}</span>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() => openSizeGuide(p!.category)}
                        className="text-[10px] text-amber-400 font-medium mt-1.5 hover:underline flex items-center justify-center gap-1 mx-auto cursor-pointer"
                      >
                        <Ruler className="w-3 h-3" /> গাইড
                      </button>
                    </td>
                  ))}
                  {Array.from({ length: 3 - comparisonProducts.length }).map((_, i) => <td key={`e-s-${i}`} className="p-3.5"></td>)}
                </tr>

                <tr>
                  <td className="p-3.5 font-medium text-zinc-400 bg-[#151824]">কোয়ালিটি স্ট্যান্ডার্ড</td>
                  {comparisonProducts.map(p => {
                    const fabric = getProductFabricDetails(p!);
                    return (
                      <td key={p!.id} className="p-3.5 text-center">
                        <div className="flex flex-col items-center gap-1 text-[11px] font-medium text-emerald-400">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{fabric.qcStandard}</span>
                        </div>
                      </td>
                    );
                  })}
                  {Array.from({ length: 3 - comparisonProducts.length }).map((_, i) => <td key={`e-q-${i}`} className="p-3.5"></td>)}
                </tr>
              </tbody>
            </table>
          )}
        </div>

        <div className="p-4 bg-[#121520] border-t border-white/10 flex justify-end">
          <button
            type="button"
            onClick={handleClose}
            className="px-6 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg text-xs font-medium transition-colors cursor-pointer"
          >
            বন্ধ করুন
          </button>
        </div>
      </div>
    </div>
  );
}
