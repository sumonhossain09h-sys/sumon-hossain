import React, { useState, useMemo } from "react";
import {
  ShoppingBag, Heart, Star, Eye, Ruler, Check,
  ArrowUpDown, Filter, RefreshCw, GitCompare, X
} from "lucide-react";
import { Product } from "../types";
import { useShop } from "../context/ShopContext";
import { useLaisa } from "../context/LaisaContext";
import SmartImage from "./SmartImage";

interface ProductCatalogProps {
  initialCategory?: string;
  category?: string;
  onCategoryChange?: (category: string) => void;
  title?: string;
  subtitle?: string;
  showFilters?: boolean;
}

const CATEGORIES = [
  "সব কালেকশন",
  "পাঞ্জাবি ও এথনিক",
  "প্যান্টের কালেকশন",
  "গেঞ্জির কালেকশন",
  "ছেলেদের কালেকশন",
  "বাচ্চাদের কালেকশন",
  "মেয়েদের কালেকশন"
];

export default function ProductCatalog({
  initialCategory = "সব কালেকশন",
  category: controlledCategory,
  onCategoryChange,
  title = "কিউরেটেড পোশাক কালেকশন",
  subtitle = "আন্তর্জাতিক স্ট্যান্ডার্ড এক্সপোর্ট কোয়ালিটি ফেব্রিক, ডাবল-লক সেলাই ও ভার্চুয়াল ট্রায়াল সুবিধা",
  showFilters = true
}: ProductCatalogProps) {
  const {
    products,
    wishlist,
    toggleWishlist,
    addToCart,
    setSelectedProduct,
    searchQuery,
    setIsCartOpen,
    openSizeGuide,
    comparisonList,
    toggleComparison,
    clearComparison,
    setIsComparisonModalOpen
  } = useShop();

  const laisaVoice = useLaisa();

  const [internalCategory, setInternalCategory] = useState<string>(initialCategory);
  const selectedCategory = controlledCategory !== undefined ? controlledCategory : internalCategory;

  const handleCategorySelect = (cat: string) => {
    if (onCategoryChange) {
      onCategoryChange(cat);
    } else {
      setInternalCategory(cat);
    }
  };

  const [sortBy, setSortBy] = useState<"featured" | "price-low" | "price-high" | "rating">("featured");
  const [selectedSizes, setSelectedSizes] = useState<Record<number, string>>({});
  const [addedToast, setAddedToast] = useState<{ title: string; image: string } | null>(null);

  const [priceRange, setPriceRange] = useState<[number, number]>([0, 5000]);
  const [showPriceFilter, setShowPriceFilter] = useState(false);
  const [selectedFilterSizes, setSelectedFilterSizes] = useState<string[]>([]);
  const [showSizeFilter, setShowSizeFilter] = useState(false);

  const filteredProducts = useMemo(() => {
    return products
      .filter((p) => {
        const matchesCat = selectedCategory === "সব কালেকশন" || p.category === selectedCategory;
        const query = searchQuery.toLowerCase().trim();
        const matchesSearch = !query ||
          p.title.toLowerCase().includes(query) ||
          p.category.toLowerCase().includes(query) ||
          p.description.toLowerCase().includes(query) ||
          (p.tags && p.tags.some(t => t.toLowerCase().includes(query)));

        const matchesPrice = p.numericPrice >= priceRange[0] && p.numericPrice <= priceRange[1];

        const matchesSize = selectedFilterSizes.length === 0 ||
          (p.sizes && p.sizes.some(s => selectedFilterSizes.includes(s)));

        return matchesCat && matchesSearch && matchesPrice && matchesSize;
      })
      .sort((a, b) => {
        if (sortBy === "price-low") return a.numericPrice - b.numericPrice;
        if (sortBy === "price-high") return b.numericPrice - a.numericPrice;
        if (sortBy === "rating") return b.rating - a.rating;
        return a.id - b.id;
      });
  }, [products, selectedCategory, searchQuery, sortBy, priceRange, selectedFilterSizes]);

  const handleSelectSize = (productId: number, size: string) => {
    setSelectedSizes(prev => ({ ...prev, [productId]: size }));
  };

  const handleAddToCart = (product: Product, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const chosenSize = selectedSizes[product.id] || (product.sizes && product.sizes[0]) || "Standard";
    const chosenColor = (product.colors && product.colors[0]) || "Default";

    addToCart(product, chosenSize, chosenColor);
    laisaVoice.triggerCartEncouragement(product.title, product.numericPrice);

    setAddedToast({ title: product.title, image: product.image });
    setTimeout(() => setAddedToast(null), 3500);
  };

  const handleCardClick = (product: Product) => {
    setSelectedProduct(product);
    laisaVoice.triggerProductPitch(product);
  };

  return (
    <div id="product-catalog-section" className="w-full space-y-8">

      {/* Toast Notification */}
      {addedToast && (
        <div className="fixed top-24 right-4 z-50 bg-[#141722] text-white p-3.5 sm:p-4 rounded-xl shadow-2xl border border-amber-500/30 flex items-center gap-3.5 max-w-sm animate-in slide-in-from-top-4 duration-200">
          <SmartImage
            src={addedToast.image}
            alt={addedToast.title}
            className="w-11 h-11 rounded-lg object-cover bg-zinc-900 shrink-0"
          />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5 text-xs text-emerald-400 font-medium">
              <Check className="w-3.5 h-3.5" />
              <span>ব্যাগে যোগ হয়েছে</span>
            </div>
            <p className="text-xs font-semibold text-white truncate mt-0.5">{addedToast.title}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              setAddedToast(null);
              setIsCartOpen(true);
            }}
            className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-rose-600 to-amber-600 text-white text-xs font-semibold shrink-0 transition-opacity hover:opacity-90 cursor-pointer whitespace-nowrap"
          >
            ব্যাগ দেখুন
          </button>
        </div>
      )}

      {/* Catalog Header & Filter Controls */}
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-white/10">
          <div className="space-y-1">
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-white tracking-tight text-balance">
              {title}
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400 max-w-xl">
              {subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span className="hidden sm:inline text-xs text-zinc-400 font-normal">
              <strong className="text-amber-400 font-semibold font-mono tabular-nums">{filteredProducts.length}</strong> টি পোশাক
            </span>

            <button
              type="button"
              onClick={() => {
                setShowPriceFilter(!showPriceFilter);
                setShowSizeFilter(false);
              }}
              className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                showPriceFilter
                  ? "bg-gradient-to-r from-rose-600 to-amber-600 text-white border-transparent"
                  : "bg-[#131620] text-zinc-300 border-white/10 hover:border-white/25 hover:text-white"
              }`}
            >
              <Filter className="w-3.5 h-3.5" />
              <span>বাজেট</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setShowSizeFilter(!showSizeFilter);
                setShowPriceFilter(false);
              }}
              className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                showSizeFilter
                  ? "bg-gradient-to-r from-rose-600 to-amber-600 text-white border-transparent"
                  : "bg-[#131620] text-zinc-300 border-white/10 hover:border-white/25 hover:text-white"
              }`}
            >
              <Ruler className="w-3.5 h-3.5" />
              <span>সাইজ</span>
            </button>

            <div className="flex items-center gap-1.5 bg-[#131620] border border-white/10 rounded-lg px-3 py-1.5">
              <ArrowUpDown className="w-3.5 h-3.5 text-amber-400" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="text-xs text-zinc-200 bg-transparent focus:outline-none cursor-pointer font-medium [&>option]:bg-[#131620] [&>option]:text-white"
              >
                <option value="featured">ফিচার্ড কালেকশন</option>
                <option value="price-low">দাম: কম থেকে বেশি</option>
                <option value="price-high">দাম: বেশি থেকে কম</option>
                <option value="rating">সর্বোচ্চ রেটিং</option>
              </select>
            </div>
          </div>
        </div>

        {/* Budget Filter Drawer */}
        {showPriceFilter && (
          <div className="bg-[#11131B] border border-white/10 rounded-xl p-4 sm:p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-0.5">
                <span className="text-xs font-semibold text-white block">মূল্যসীমা অনুযায়ী ফিল্টার</span>
                <p className="text-[11px] text-zinc-400">আপনার বাজেটের মধ্যে পোশাক বেছে নিন</p>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-zinc-400">সর্বনিম্ন:</span>
                  <input
                    type="number"
                    value={priceRange[0]}
                    onChange={(e) => setPriceRange([Number(e.target.value), priceRange[1]])}
                    className="w-20 px-2 py-1 bg-[#181B26] border border-white/15 rounded-md text-xs font-mono text-white font-medium focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-zinc-400">সর্বোচ্চ:</span>
                  <input
                    type="number"
                    value={priceRange[1]}
                    onChange={(e) => setPriceRange([priceRange[0], Number(e.target.value)])}
                    className="w-20 px-2 py-1 bg-[#181B26] border border-white/15 rounded-md text-xs font-mono text-white font-medium focus:outline-none focus:border-amber-400"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setPriceRange([0, 5000])}
                  className="p-1.5 rounded-md hover:bg-white/10 text-zinc-400 hover:text-white transition-colors cursor-pointer"
                  title="রিসেট করুন"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Size Filter Drawer */}
        {showSizeFilter && (
          <div className="bg-[#11131B] border border-white/10 rounded-xl p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-white block">সাইজ ফিল্টার</span>
              <button
                type="button"
                onClick={() => setSelectedFilterSizes([])}
                className="text-xs text-amber-400 hover:text-amber-300 hover:underline cursor-pointer"
              >
                সব রিসেট
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {["S", "M", "L", "XL", "XXL", "26", "28", "30", "32", "34", "36", "38", "40", "42", "44"].map(size => {
                const isSelected = selectedFilterSizes.includes(size);
                return (
                  <button
                    type="button"
                    key={size}
                    onClick={() => {
                      setSelectedFilterSizes(prev =>
                        prev.includes(size) ? prev.filter(s => s !== size) : [...prev, size]
                      );
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      isSelected
                        ? "bg-gradient-to-r from-rose-600 to-amber-600 text-white"
                        : "bg-[#181B26] text-zinc-300 border border-white/10 hover:border-white/25"
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Segmented Category Filter Controls */}
        {showFilters && (
          <div className="flex items-center gap-1.5 p-1.5 bg-[#10131C] border border-white/[0.08] rounded-xl overflow-x-auto no-scrollbar w-fit max-w-full">
            {CATEGORIES.map((cat) => {
              const isActive = selectedCategory === cat;
              return (
                <button
                  type="button"
                  key={cat}
                  onClick={() => handleCategorySelect(cat)}
                  className={`px-4 py-2 text-xs font-medium rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? "bg-gradient-to-r from-rose-600 to-amber-600 text-white shadow-md font-semibold"
                      : "text-zinc-400 hover:text-white hover:bg-white/[0.06]"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* 3-Column Dark Luxury Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="py-20 text-center bg-[#10121A] rounded-2xl border border-white/10 p-8 space-y-3">
          <p className="text-sm font-semibold text-white">কোনো পোশাক পাওয়া যায়নি</p>
          <p className="text-xs text-zinc-400">অন্য কোনো ক্যাটাগরি বা সার্চ কিওয়ার্ড দিয়ে চেষ্টা করুন।</p>
          <button
            type="button"
            onClick={() => {
              handleCategorySelect("সব কালেকশন");
              setPriceRange([0, 5000]);
              setSelectedFilterSizes([]);
            }}
            className="px-5 py-2.5 bg-gradient-to-r from-rose-600 to-amber-600 text-white rounded-lg text-xs font-semibold hover:opacity-95 transition-opacity cursor-pointer"
          >
            সব কালেকশন দেখুন
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {filteredProducts.map((product) => {
            const isWishlisted = wishlist.includes(product.id);
            const activeSize = selectedSizes[product.id] || (product.sizes && product.sizes[0]);

            return (
              <div
                key={product.id}
                className="bg-[#10121B] rounded-2xl overflow-hidden border border-white/[0.08] hover:border-amber-500/35 transition-all duration-200 flex flex-col justify-between group hover:-translate-y-0.5 shadow-xl shadow-black/40"
              >
                {/* 1. Imagery Lead */}
                <div
                  onClick={() => handleCardClick(product)}
                  className="relative aspect-[4/3] w-full overflow-hidden bg-[#0A0C12] cursor-pointer"
                >
                  <SmartImage
                    src={product.image}
                    alt={product.title}
                    fallbackTitle={product.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#10121B]/70 via-transparent to-transparent pointer-events-none" />

                  {/* Top Right Quick Actions */}
                  <div className="absolute top-3 right-3 flex flex-col gap-1.5 z-20">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleWishlist(product.id);
                      }}
                      aria-pressed={isWishlisted}
                      aria-label={isWishlisted ? "পছন্দের তালিকা থেকে বাদ দিন" : "পছন্দের তালিকায় রাখুন"}
                      className={`w-8 h-8 rounded-full backdrop-blur-md border flex items-center justify-center transition-all active:scale-95 cursor-pointer ${
                        isWishlisted
                          ? "bg-rose-500/25 border-rose-500/50 text-rose-400 shadow-sm shadow-rose-950/50"
                          : "bg-[#090B10]/80 border-white/10 text-zinc-300 hover:text-rose-400"
                      }`}
                      title={isWishlisted ? "পছন্দের তালিকা থেকে বাদ দিন" : "পছন্দের তালিকায় রাখুন"}
                    >
                      <Heart className={`w-3.5 h-3.5 ${isWishlisted ? "text-rose-500 fill-rose-500" : ""}`} />
                    </button>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleComparison(product.id);
                      }}
                      className={`w-8 h-8 rounded-full backdrop-blur-md border border-white/10 flex items-center justify-center transition-transform active:scale-95 cursor-pointer ${
                        comparisonList.includes(product.id)
                          ? "bg-amber-500 text-zinc-950 border-amber-400"
                          : "bg-[#090B10]/80 text-zinc-300 hover:text-white"
                      }`}
                      title={comparisonList.includes(product.id) ? "তুলনা থেকে বাদ দিন" : "তুলনা করুন"}
                    >
                      <GitCompare className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* 2. Product Content (Clean Zero-Pill Metadata Hierarchy) */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs text-zinc-400">
                      <span className="truncate">{product.category}</span>
                      <span className="flex items-center gap-1 font-mono tabular-nums text-zinc-300 shrink-0">
                        <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                        <span>{product.rating}</span>
                        <span className="text-zinc-500">({product.reviewCount})</span>
                      </span>
                    </div>

                    <h3
                      onClick={() => handleCardClick(product)}
                      className="font-serif font-bold text-base text-white hover:text-amber-300 transition-colors cursor-pointer line-clamp-1"
                    >
                      {product.title}
                    </h3>

                    <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed">
                      {product.description}
                    </p>
                  </div>

                  {/* Size Selector */}
                  {product.sizes && product.sizes.length > 0 && (
                    <div className="space-y-1.5 pt-2 border-t border-white/[0.06]">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-zinc-400 font-medium">সাইজ নির্বাচন:</span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openSizeGuide(product.category);
                          }}
                          className="text-amber-400 hover:text-amber-300 font-medium flex items-center gap-1 text-[10px] cursor-pointer"
                        >
                          <Ruler className="w-3 h-3" />
                          <span>মাপের গাইড</span>
                        </button>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {product.sizes.map((sz) => (
                          <button
                            type="button"
                            key={sz}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSelectSize(product.id, sz);
                            }}
                            className={`px-2.5 py-0.5 rounded text-xs font-medium transition-colors cursor-pointer font-mono tabular-nums ${
                              activeSize === sz
                                ? "bg-amber-400 text-zinc-950 font-bold"
                                : "bg-[#191D29] text-zinc-300 hover:bg-[#232838] border border-white/[0.06]"
                            }`}
                          >
                            {sz}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* 3. Price & Actions */}
                  <div className="pt-3 border-t border-white/[0.06] flex items-center justify-between gap-3">
                    <div>
                      <span className="text-[10px] text-zinc-500 uppercase tracking-wider block font-medium">
                        এক্সপোর্ট মূল্য
                      </span>
                      <span className="text-lg font-bold text-amber-300 font-mono tracking-tight tabular-nums">
                        {product.price}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleCardClick(product)}
                        className="p-2 rounded-lg bg-[#191D29] hover:bg-[#232838] text-zinc-300 hover:text-white border border-white/10 transition-colors cursor-pointer"
                        title="বিস্তারিত দেখুন"
                      >
                        <Eye className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={(e) => handleAddToCart(product, e)}
                        className="px-4 py-2 rounded-lg bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer active:scale-95 shadow-md shadow-rose-950/30 whitespace-nowrap"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>ব্যাগে নিন</span>
                      </button>
                    </div>
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* Floating Comparison Bar */}
      {comparisonList.length > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 w-[95%] max-w-xl bg-[#12151F] text-white rounded-2xl shadow-2xl p-4 flex items-center justify-between gap-4 border border-amber-500/30">
          <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar">
            {comparisonList.map(id => {
              const prod = products.find(p => p.id === id);
              if (!prod) return null;
              return (
                <div key={id} className="relative shrink-0">
                  <SmartImage src={prod.image} alt={prod.title} className="w-10 h-10 rounded-lg object-cover bg-zinc-900" />
                  <button
                    type="button"
                    onClick={() => toggleComparison(id)}
                    className="absolute -top-1 -right-1 bg-rose-600 hover:bg-rose-500 text-white rounded-full p-0.5 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              );
            })}
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={clearComparison}
              className="text-xs text-zinc-400 hover:text-white cursor-pointer"
            >
              মুছে ফেলুন
            </button>
            <button
              type="button"
              onClick={() => setIsComparisonModalOpen(true)}
              className="px-4 py-2 rounded-lg bg-gradient-to-r from-rose-600 to-amber-600 text-white text-xs font-semibold hover:opacity-95 transition-opacity flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <GitCompare className="w-3.5 h-3.5" />
              <span>তুলনা করুন ({comparisonList.length})</span>
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
