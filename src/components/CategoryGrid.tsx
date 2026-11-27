import React from "react";
import { ArrowUpRight, Ruler } from "lucide-react";
import { useShop } from "../context/ShopContext";

const CATEGORIES = [
  {
    id: "women",
    title: "Women's Collection",
    subtitle: "Elegant & Trendy",
    image: "/assets/shopnokuthir-fashion-studio.png",
    colSpan: "md:col-span-2 lg:col-span-2",
    rowSpan: "md:row-span-2",
  },
  {
    id: "pants",
    title: "Premium Pants",
    subtitle: "Chinos & Denim",
    image: "/assets/shopnokuthir-collection.webp",
    colSpan: "md:col-span-1 lg:col-span-1",
    rowSpan: "md:row-span-1",
  },
  {
    id: "shirts",
    title: "Shirts & Tees",
    subtitle: "Casual & Formal",
    image: "/assets/redbird-qc-workshop.webp",
    colSpan: "md:col-span-1 lg:col-span-1",
    rowSpan: "md:row-span-1",
  },
  {
    id: "kids",
    title: "Kids Wear",
    subtitle: "Comfortable & Cute",
    image: "/assets/aistudio/Redbird_International_______________Fashion_Homepage_b0f771c4.png",
    colSpan: "md:col-span-2 lg:col-span-2",
    rowSpan: "md:row-span-1",
  },
];

export default function CategoryGrid() {
  const { openSizeGuide } = useShop();

  return (
    <section className="py-8 px-2">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <div>
          <h2 className="text-3xl font-serif font-bold text-white mb-2">Shop by Category</h2>
          <p className="text-zinc-400">Find exactly what you're looking for.</p>
        </div>

        <button
          onClick={() => openSizeGuide()}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#121520] hover:bg-[#191D2C] border border-white/15 text-zinc-100 text-xs font-bold transition-all shadow-xs group cursor-pointer w-fit"
          title="সকল পোশাকের সাইজ গাইড দেখুন"
        >
          <Ruler className="w-4 h-4 text-rose-400 group-hover:rotate-45 transition-transform" />
          <span>সকল কালেকশনের সাইজ গাইড দেখুন</span>
        </button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 auto-rows-[250px] gap-6">
        {CATEGORIES.map((category) => (
          <div
            key={category.id}
            className={`group relative overflow-hidden rounded-[2rem] bg-[#10121A] border border-white/10 cursor-pointer ${category.colSpan} ${category.rowSpan}`}
          >
            {/* Background Image */}
            <img
              src={category.image}
              alt={category.title}
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.25,0.46,0.45,0.94)] group-hover:scale-105"
            />
            
            {/* Dark Gradient Overlay for Readability */}
            <div className="absolute inset-0 bg-gradient-to-t from-neutral-900/80 via-neutral-900/20 to-transparent transition-opacity duration-500 group-hover:opacity-90" />
            
            {/* Content */}
            <div className="absolute inset-0 p-8 flex flex-col justify-end text-white">
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-sm font-medium tracking-wide text-white/80 uppercase mb-1">{category.subtitle}</p>
                  <h3 className="text-2xl font-bold font-serif">{category.title}</h3>
                </div>
                
                <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center opacity-0 -translate-x-4 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-500 ease-out">
                  <ArrowUpRight className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
