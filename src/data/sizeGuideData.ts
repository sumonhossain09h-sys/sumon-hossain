export interface SizeMeasurementRow {
  size: string;
  label?: string; // e.g. "Slim 30", "Small", "4-5 Years"
  measurements: Record<string, { in: number | string; cm: number | string }>;
  bestForWeightKg?: string; // e.g. "55-62 kg"
  bestForHeightFt?: string; // e.g. "5'5\" - 5'7\""
}

export interface SizeCategoryConfig {
  id: string;
  nameBn: string;
  nameEn: string;
  icon: string;
  matchedCategories: string[]; // matches Product.category or keywords
  descriptionBn: string;
  descriptionEn: string;
  measurementColumns: {
    key: string;
    labelBn: string;
    labelEn: string;
    descriptionBn: string;
  }[];
  sizes: SizeMeasurementRow[];
  measuringTipsBn: {
    title: string;
    instruction: string;
  }[];
  fitTypes: string[];
}

export const SIZE_CATEGORIES: SizeCategoryConfig[] = [
  {
    id: "pants",
    nameBn: "প্যান্ট ও চিনো কালেকশন",
    nameEn: "Pants, Chinos & Denim",
    icon: "👖",
    matchedCategories: ["প্যান্টের কালেকশন", "pants", "chino", "jeans", "denim"],
    descriptionBn: "স্বপ্ন কুঠিরের প্রতিটি চিনো ও ডেনিম আন্তর্জাতিক ফিট স্ট্যান্ডার্ডে তৈরি। কোমর এবং লম্বার নির্ভুল মাপ দেখে সঠিক সাইজ অর্ডার করুন।",
    descriptionEn: "Tailored to international slim and regular export specifications with stretch comfort.",
    measurementColumns: [
      { key: "waist", labelBn: "কোমর (Waist)", labelEn: "Waist", descriptionBn: "নাভির সামান্য নিচে যেখানে সচরাচর প্যান্ট পরেন" },
      { key: "hip", labelBn: "হিপ (Hip)", labelEn: "Hip", descriptionBn: "নিতম্বের সবচেয়ে চওড়া অংশের মাপ" },
      { key: "length", labelBn: "লম্বা (Length)", labelEn: "Outseam Length", descriptionBn: "কোমর থেকে গোড়ালির নিচ পর্যন্ত" },
      { key: "thigh", labelBn: "রান (Thigh)", labelEn: "Thigh", descriptionBn: "কুঁচকির এক ইঞ্চি নিচে রানের পরিধি" },
      { key: "legOpening", labelBn: "মোহরি (Opening)", labelEn: "Leg Opening", descriptionBn: "প্যান্টের পায়ের নিচের চওড়া মাপ" },
    ],
    sizes: [
      {
        size: "28",
        label: "28 (XS)",
        measurements: {
          waist: { in: 28, cm: 71 },
          hip: { in: 35, cm: 89 },
          length: { in: 39, cm: 99 },
          thigh: { in: 21, cm: 53.3 },
          legOpening: { in: 12.5, cm: 31.8 },
        },
        bestForWeightKg: "50 - 56 kg",
        bestForHeightFt: "5'3\" - 5'6\"",
      },
      {
        size: "30",
        label: "30 (S)",
        measurements: {
          waist: { in: 30, cm: 76.2 },
          hip: { in: 37, cm: 94 },
          length: { in: 40, cm: 101.6 },
          thigh: { in: 22, cm: 55.9 },
          legOpening: { in: 13, cm: 33 },
        },
        bestForWeightKg: "57 - 64 kg",
        bestForHeightFt: "5'5\" - 5'8\"",
      },
      {
        size: "32",
        label: "32 (M)",
        measurements: {
          waist: { in: 32, cm: 81.3 },
          hip: { in: 39, cm: 99.1 },
          length: { in: 41, cm: 104.1 },
          thigh: { in: 23, cm: 58.4 },
          legOpening: { in: 13.5, cm: 34.3 },
        },
        bestForWeightKg: "65 - 72 kg",
        bestForHeightFt: "5'7\" - 5'10\"",
      },
      {
        size: "34",
        label: "34 (L)",
        measurements: {
          waist: { in: 34, cm: 86.4 },
          hip: { in: 41, cm: 104.1 },
          length: { in: 41.5, cm: 105.4 },
          thigh: { in: 24, cm: 61 },
          legOpening: { in: 14, cm: 35.6 },
        },
        bestForWeightKg: "73 - 80 kg",
        bestForHeightFt: "5'8\" - 6'0\"",
      },
      {
        size: "36",
        label: "36 (XL)",
        measurements: {
          waist: { in: 36, cm: 91.4 },
          hip: { in: 43, cm: 109.2 },
          length: { in: 42, cm: 106.7 },
          thigh: { in: 25, cm: 63.5 },
          legOpening: { in: 14.5, cm: 36.8 },
        },
        bestForWeightKg: "81 - 89 kg",
        bestForHeightFt: "5'9\" - 6'2\"",
      },
      {
        size: "38",
        label: "38 (XXL)",
        measurements: {
          waist: { in: 38, cm: 96.5 },
          hip: { in: 45, cm: 114.3 },
          length: { in: 42.5, cm: 108 },
          thigh: { in: 26, cm: 66 },
          legOpening: { in: 15, cm: 38.1 },
        },
        bestForWeightKg: "90 - 98 kg",
        bestForHeightFt: "5'10\" - 6'3\"",
      },
    ],
    measuringTipsBn: [
      {
        title: "১. কোমর মাপার নিয়ম",
        instruction: "আপনি যে উচ্চতায় প্যান্ট পরতে পছন্দ করেন, সেখানে ফিতাটি বেশি ঢিলে বা বেশি আঁটসাঁট না করে পরিধি মাপুন।"
      },
      {
        title: "২. পছন্দের পুরোনো প্যান্ট দিয়ে মাপুন (সর্বোত্তম উপায়)",
        instruction: "আপনার সবচেয়ে ভালো ফিটিং প্যান্টটি সমতল বিছানায় বিছিয়ে কোমরের এক প্রান্ত থেকে অন্য প্রান্ত ফিতা দিয়ে মেপে ২ দিয়ে গুণ করুন।"
      },
      {
        title: "৩. চিনো ও ডেনিমের স্ট্রেচ সুবিধা",
        instruction: "আমাদের ফ্যাব্রিক্সে ৩% স্প্যানডেক্স রয়েছে, তাই কোমরে আধা ইঞ্চি পর্যন্ত আরামদায়ক নমনীয়তা উপভোগ করবেন।"
      }
    ],
    fitTypes: ["Slim Fit", "Regular Straight", "Relaxed Fit"]
  },
  {
    id: "tshirts",
    nameBn: "গেঞ্জি ও টি-শার্ট কালেকশন",
    nameEn: "T-Shirts & Polos",
    icon: "👕",
    matchedCategories: ["গেঞ্জির কালেকশন", "tshirt", "t-shirt", "tee", "polo"],
    descriptionBn: "১৮০+ জিএসএম খাঁটি কম্বড সুতির ড্রপ শোল্ডার ও রেগুলার ফিট টি-শার্ট। বুকের মাপ মেপে নিখুঁত সাইজ নির্বাচন করুন।",
    descriptionEn: "180+ GSM 100% combed cotton jersey, pre-shrunk for zero post-wash shrinkage.",
    measurementColumns: [
      { key: "chest", labelBn: "বুকের মাপ (Chest)", labelEn: "Chest", descriptionBn: "বুকের সবচেয়ে চওড়া অংশের সম্পূর্ণ পরিধি" },
      { key: "length", labelBn: "লম্বা (Length)", labelEn: "Body Length", descriptionBn: "কাঁধের শীর্ষ পয়েন্ট থেকে নিচের প্রান্ত পর্যন্ত" },
      { key: "shoulder", labelBn: "কাঁধ (Shoulder)", labelEn: "Shoulder Width", descriptionBn: "এক কাঁধের হাড় থেকে অপর কাঁধ পর্যন্ত" },
      { key: "sleeve", labelBn: "হাতা (Sleeve)", labelEn: "Sleeve Length", descriptionBn: "কাঁধের জোড়া থেকে হাতার শেষ প্রান্ত" },
    ],
    sizes: [
      {
        size: "S",
        label: "S (Small - 36)",
        measurements: {
          chest: { in: 36, cm: 91.4 },
          length: { in: 26.5, cm: 67.3 },
          shoulder: { in: 16.5, cm: 41.9 },
          sleeve: { in: 7.5, cm: 19 },
        },
        bestForWeightKg: "48 - 56 kg",
        bestForHeightFt: "5'2\" - 5'5\"",
      },
      {
        size: "M",
        label: "M (Medium - 38)",
        measurements: {
          chest: { in: 38, cm: 96.5 },
          length: { in: 27.5, cm: 69.8 },
          shoulder: { in: 17.5, cm: 44.5 },
          sleeve: { in: 8.0, cm: 20.3 },
        },
        bestForWeightKg: "57 - 66 kg",
        bestForHeightFt: "5'5\" - 5'8\"",
      },
      {
        size: "L",
        label: "L (Large - 40)",
        measurements: {
          chest: { in: 40, cm: 101.6 },
          length: { in: 28.5, cm: 72.4 },
          shoulder: { in: 18.5, cm: 47 },
          sleeve: { in: 8.5, cm: 21.6 },
        },
        bestForWeightKg: "67 - 77 kg",
        bestForHeightFt: "5'8\" - 5'11\"",
      },
      {
        size: "XL",
        label: "XL (Extra Large - 42)",
        measurements: {
          chest: { in: 42, cm: 106.7 },
          length: { in: 29.5, cm: 74.9 },
          shoulder: { in: 19.5, cm: 49.5 },
          sleeve: { in: 9.0, cm: 22.9 },
        },
        bestForWeightKg: "78 - 88 kg",
        bestForHeightFt: "5'9\" - 6'1\"",
      },
      {
        size: "XXL",
        label: "XXL (Double XL - 44)",
        measurements: {
          chest: { in: 44, cm: 111.8 },
          length: { in: 30.5, cm: 77.5 },
          shoulder: { in: 20.5, cm: 52 },
          sleeve: { in: 9.5, cm: 24.1 },
        },
        bestForWeightKg: "89 - 100 kg",
        bestForHeightFt: "5'10\" - 6'3\"",
      },
    ],
    measuringTipsBn: [
      {
        title: "১. বুকের সঠিক মাপ",
        instruction: "হাত দুটি স্বাভাবিকভাবে দুই পাশে রেখে ফিতাটি বগলের নিচ দিয়ে পিঠের ওপর দিয়ে বুকের সবচেয়ে স্ফীত অংশ বরাবর রাখুন।"
      },
      {
        title: "২. ঢিলেঢালা বা ওভারসাইজ লুক চান?",
        instruction: "যদি একটু লুজ বা ব্যাগী স্টাইল পছন্দ করেন, তবে আপনার স্বাভাবিক মাপের চেয়ে ১ সাইজ বড় (যেমন M হলে L) অর্ডার করুন।"
      },
      {
        title: "৩. প্রাক-ধৌত (Pre-Shrunk) নিশ্চয়তা",
        instruction: "স্বপ্ন কুঠিরের টি-শার্ট ধোয়ার পরেও সাইজ বা লম্বায় কোনো সংকোচন ঘটে না।"
      }
    ],
    fitTypes: ["Regular Fit", "Slim Fit", "Oversized / Relaxed"]
  },
  {
    id: "women",
    nameBn: "মেয়েদের কালেকশন (টপস ও ডেনিম)",
    nameEn: "Women's Collection (Tops & Denim)",
    icon: "👗",
    matchedCategories: ["মেয়েদের কালেকশন", "women", "top", "womens", "kurti", "dress"],
    descriptionBn: "নারীদের আরামদায়ক ফিটিং নিশ্চিত করতে বক্ষ (Bust), কোমর (Waist) ও হিপের (Hip) আনুপাতিক এক্সপোর্ট সাইজিং চার্ট।",
    descriptionEn: "Contemporary silhouettes flattering diverse body types with breathable fabrics.",
    measurementColumns: [
      { key: "bust", labelBn: "বক্ষ (Bust)", labelEn: "Bust", descriptionBn: "বুকের পূর্ণতম অংশের চারপাশে ফিতা ঘুরিয়ে পরিধি" },
      { key: "waist", labelBn: "কোমর (Waist)", labelEn: "Waist", descriptionBn: "নাভির উপরে প্রাকৃতিক কোমরের সবচেয়ে সংকীর্ণ অংশ" },
      { key: "hip", labelBn: "হিপ (Hip)", labelEn: "Hip", descriptionBn: "নিতম্বের সবচেয়ে প্রশস্ত অংশ" },
      { key: "length", labelBn: "লম্বা (Length)", labelEn: "Top/Dress Length", descriptionBn: "কাঁধ থেকে নিচের প্রান্ত পর্যন্ত" },
    ],
    sizes: [
      {
        size: "XS",
        label: "XS (Bust 32)",
        measurements: {
          bust: { in: 32, cm: 81.3 },
          waist: { in: 26, cm: 66 },
          hip: { in: 34, cm: 86.4 },
          length: { in: 25, cm: 63.5 },
        },
        bestForWeightKg: "40 - 47 kg",
        bestForHeightFt: "4'11\" - 5'2\"",
      },
      {
        size: "S",
        label: "S (Bust 34)",
        measurements: {
          bust: { in: 34, cm: 86.4 },
          waist: { in: 28, cm: 71.1 },
          hip: { in: 36, cm: 91.4 },
          length: { in: 26, cm: 66 },
        },
        bestForWeightKg: "48 - 54 kg",
        bestForHeightFt: "5'1\" - 5'4\"",
      },
      {
        size: "M",
        label: "M (Bust 36)",
        measurements: {
          bust: { in: 36, cm: 91.4 },
          waist: { in: 30, cm: 76.2 },
          hip: { in: 38, cm: 96.5 },
          length: { in: 27, cm: 68.6 },
        },
        bestForWeightKg: "55 - 62 kg",
        bestForHeightFt: "5'2\" - 5'6\"",
      },
      {
        size: "L",
        label: "L (Bust 38)",
        measurements: {
          bust: { in: 38, cm: 96.5 },
          waist: { in: 32, cm: 81.3 },
          hip: { in: 40, cm: 101.6 },
          length: { in: 28, cm: 71.1 },
        },
        bestForWeightKg: "63 - 70 kg",
        bestForHeightFt: "5'3\" - 5'7\"",
      },
      {
        size: "XL",
        label: "XL (Bust 40)",
        measurements: {
          bust: { in: 40, cm: 101.6 },
          waist: { in: 34, cm: 86.4 },
          hip: { in: 42, cm: 106.7 },
          length: { in: 29, cm: 73.7 },
        },
        bestForWeightKg: "71 - 80 kg",
        bestForHeightFt: "5'4\" - 5'9\"",
      },
    ],
    measuringTipsBn: [
      {
        title: "১. ডেনিম জিন্স পরিমাপের নিয়ম",
        instruction: "যদি মেয়েদের ডেনিম জিন্স পছন্দ করেন, তবে আপনার কোমর (Waist) মাপ অনুযায়ী সাইজ বাটন নির্বাচন করুন (২৬, ২৮, ৩০ বা ৩২)।"
      },
      {
        title: "২. টপস ও কুর্তির ক্ষেত্রে",
        instruction: "টপসের ক্ষেত্রে আপনার বাস্ট (Bust) মেজারমেন্টই মূল নির্ধারক। দুইটি সাইজের মাঝামাঝি হলে বড় সাইজটি নেওয়া শ্রেয়।"
      }
    ],
    fitTypes: ["Regular Fit", "Slim Stretch", "A-Line / Flowy"]
  },
  {
    id: "kids",
    nameBn: "বাচ্চাদের কালেকশন (বয়স ও উচ্চতা ভিত্তিক)",
    nameEn: "Kids Wear (Age & Height Based)",
    icon: "🧸",
    matchedCategories: ["বাচ্চাদের কালেকশন", "kids", "baby", "children"],
    descriptionBn: "বাচ্চারা দ্রুত বেড়ে ওঠে, তাই বয়সের পাশাপাশি শিশুর উচ্চতা ও ওজনের সাথে মিলিয়ে সাইজ বেছে নেওয়া বুদ্ধিমানের কাজ।",
    descriptionEn: "Skin-safe organic breathable cottons tailored for playful growth spurts.",
    measurementColumns: [
      { key: "age", labelBn: "বয়স (Age)", labelEn: "Age Group", descriptionBn: "শিশুর বর্তমান বয়স" },
      { key: "height", labelBn: "উচ্চতা (Height)", labelEn: "Height Range", descriptionBn: "মাথা থেকে পা পর্যন্ত মোট উচ্চতা" },
      { key: "chest", labelBn: "বুক (Chest)", labelEn: "Chest", descriptionBn: "বুকের পরিধি" },
      { key: "waist", labelBn: "কোমর (Waist)", labelEn: "Waist", descriptionBn: "কোমরের স্বাভাবিক পরিধি" },
      { key: "length", labelBn: "পোশাক লম্বা (Length)", labelEn: "Garment Length", descriptionBn: "পোশাকের দৈর্ঘ্য" },
    ],
    sizes: [
      {
        size: "2-3Y",
        label: "২ - ৩ বছর (Toddler)",
        measurements: {
          age: { in: "2 - 3 Years", cm: "২ - ৩ বছর" },
          height: { in: "35\" - 38\"", cm: "89 - 97 cm" },
          chest: { in: 21, cm: 53.3 },
          waist: { in: 20, cm: 50.8 },
          length: { in: 16, cm: 40.6 },
        },
        bestForWeightKg: "12 - 15 kg",
        bestForHeightFt: "2'11\" - 3'2\"",
      },
      {
        size: "4-5Y",
        label: "৪ - ৫ বছর (Pre-School)",
        measurements: {
          age: { in: "4 - 5 Years", cm: "৪ - ৫ বছর" },
          height: { in: "40\" - 44\"", cm: "102 - 112 cm" },
          chest: { in: 23, cm: 58.4 },
          waist: { in: 21.5, cm: 54.6 },
          length: { in: 18, cm: 45.7 },
        },
        bestForWeightKg: "16 - 20 kg",
        bestForHeightFt: "3'4\" - 3'8\"",
      },
      {
        size: "6-7Y",
        label: "৬ - ৭ বছর (Grade School)",
        measurements: {
          age: { in: "6 - 7 Years", cm: "৬ - ৭ বছর" },
          height: { in: "46\" - 49\"", cm: "117 - 124 cm" },
          chest: { in: 25, cm: 63.5 },
          waist: { in: 23, cm: 58.4 },
          length: { in: 20, cm: 50.8 },
        },
        bestForWeightKg: "21 - 25 kg",
        bestForHeightFt: "3'10\" - 4'1\"",
      },
      {
        size: "8-9Y",
        label: "৮ - ৯ বছর (Youth)",
        measurements: {
          age: { in: "8 - 9 Years", cm: "৮ - ৯ বছর" },
          height: { in: "50\" - 53\"", cm: "127 - 135 cm" },
          chest: { in: 27, cm: 68.6 },
          waist: { in: 24.5, cm: 62.2 },
          length: { in: 22, cm: 55.9 },
        },
        bestForWeightKg: "26 - 32 kg",
        bestForHeightFt: "4'2\" - 4'5\"",
      },
    ],
    measuringTipsBn: [
      {
        title: "১. বাচ্চাদের ক্ষেত্রে গোল্ডেন রুল",
        instruction: "বাচ্চারা দ্রুত বাড়ে, তাই কনফিউশন থাকলে সব সময় ১ সাইজ বড় অর্ডার করুন যাতে তারা বেশি দিন পরতে পারে।"
      },
      {
        title: "২. উচ্চতাকে প্রাধান্য দিন",
        instruction: "বয়সের চেয়ে বাচ্চার আসল উচ্চতা ও ওজনের সাথে চার্ট মিলিয়ে নেওয়া অনেক বেশি নির্ভরযোগ্য।"
      }
    ],
    fitTypes: ["Comfort Relaxed", "Standard Kids Fit"]
  },
  {
    id: "shirts",
    nameBn: "শার্ট কালেকশন (ফরমাল ও ক্যাজুয়াল)",
    nameEn: "Casual & Formal Shirts",
    icon: "👔",
    matchedCategories: ["শার্ট", "shirts", "casual shirt", "formal"],
    descriptionBn: "১০০% প্রিমিয়াম সুতি শার্ট। কলার সাইজ এবং বুকের মাপ মিলিয়ে আপনার পেশাদার বা ক্যাজুয়াল ফিট বেছে নিন।",
    descriptionEn: "Crafted with crisp collars, structured yokes, and breathable weave.",
    measurementColumns: [
      { key: "chest", labelBn: "বুকের মাপ (Chest)", labelEn: "Chest", descriptionBn: "বুকের পূর্ণ পরিধি" },
      { key: "length", labelBn: "লম্বা (Length)", labelEn: "Length", descriptionBn: "কলার পয়েন্ট থেকে নিচে পর্যন্ত" },
      { key: "shoulder", labelBn: "কাঁধ (Shoulder)", labelEn: "Shoulder", descriptionBn: "কাঁধের হাড়ের সংযোগস্থল" },
      { key: "neck", labelBn: "কলার (Collar)", labelEn: "Collar/Neck", descriptionBn: "কলার বোতাম আটকানোর পরিধি" },
    ],
    sizes: [
      {
        size: "38 (M)",
        label: "M (Collar 15\" / Chest 38\")",
        measurements: {
          chest: { in: 39, cm: 99 },
          length: { in: 28.5, cm: 72.4 },
          shoulder: { in: 17.5, cm: 44.5 },
          neck: { in: 15, cm: 38.1 },
        },
        bestForWeightKg: "58 - 66 kg",
        bestForHeightFt: "5'5\" - 5'8\"",
      },
      {
        size: "40 (L)",
        label: "L (Collar 15.5\" / Chest 40\")",
        measurements: {
          chest: { in: 41, cm: 104.1 },
          length: { in: 29.5, cm: 74.9 },
          shoulder: { in: 18.5, cm: 47 },
          neck: { in: 15.5, cm: 39.4 },
        },
        bestForWeightKg: "67 - 77 kg",
        bestForHeightFt: "5'8\" - 5'11\"",
      },
      {
        size: "42 (XL)",
        label: "XL (Collar 16\" / Chest 42\")",
        measurements: {
          chest: { in: 43, cm: 109.2 },
          length: { in: 30.5, cm: 77.5 },
          shoulder: { in: 19.5, cm: 49.5 },
          neck: { in: 16, cm: 40.6 },
        },
        bestForWeightKg: "78 - 88 kg",
        bestForHeightFt: "5'9\" - 6'1\"",
      },
      {
        size: "44 (XXL)",
        label: "XXL (Collar 16.5\" / Chest 44\")",
        measurements: {
          chest: { in: 45, cm: 114.3 },
          length: { in: 31.5, cm: 80 },
          shoulder: { in: 20.5, cm: 52 },
          neck: { in: 16.5, cm: 41.9 },
        },
        bestForWeightKg: "89 - 100 kg",
        bestForHeightFt: "5'10\" - 6'3\"",
      },
    ],
    measuringTipsBn: [
      {
        title: "১. কলারের সঠিক মাপ",
        instruction: "কলার মাপার সময় গলার চারপাশে ফিতা রেখে ভেতরে একটি আঙুল রাখুন যাতে বোতাম লাগালে দমবন্ধ না লাগে।"
      }
    ],
    fitTypes: ["Slim Fit", "Classic Regular Fit"]
  },
  {
    id: "panjabi",
    nameBn: "পাঞ্জাবি ও এথনিক কালেকশন",
    nameEn: "Panjabi & Ethnic Wear",
    icon: "✨",
    matchedCategories: ["পাঞ্জাবি", "panjabi", "kurta", "ethnic"],
    descriptionBn: "উৎসব ও জুমার নামাজের জন্য বিশেষ কাট ও নিখুঁত নকশার ক্লাসিক ও স্লিম ফিট পাঞ্জাবি কালেকশন।",
    descriptionEn: "Artisanal embroidery with comfortable drape and structured collars.",
    measurementColumns: [
      { key: "chest", labelBn: "বুকের মাপ (Chest)", labelEn: "Chest", descriptionBn: "বুকের সম্পূর্ণ পরিধি" },
      { key: "length", labelBn: "পাঞ্জাবি ঝুল (Length)", labelEn: "Body Length", descriptionBn: "কাঁধ থেকে হাঁটুর নিচ পর্যন্ত" },
      { key: "shoulder", labelBn: "কাঁধ (Shoulder)", labelEn: "Shoulder", descriptionBn: "কাঁধের প্রস্থ" },
      { key: "sleeve", labelBn: "হাতা (Sleeve)", labelEn: "Sleeve Length", descriptionBn: "কাঁধ থেকে কব্জি পর্যন্ত" },
    ],
    sizes: [
      {
        size: "38",
        label: "৩৮ (Small)",
        measurements: {
          chest: { in: 39, cm: 99.1 },
          length: { in: 40, cm: 101.6 },
          shoulder: { in: 17, cm: 43.2 },
          sleeve: { in: 24, cm: 61 },
        },
        bestForWeightKg: "55 - 63 kg",
        bestForHeightFt: "5'4\" - 5'7\"",
      },
      {
        size: "40",
        label: "৪০ (Medium)",
        measurements: {
          chest: { in: 41, cm: 104.1 },
          length: { in: 42, cm: 106.7 },
          shoulder: { in: 18, cm: 45.7 },
          sleeve: { in: 24.5, cm: 62.2 },
        },
        bestForWeightKg: "64 - 73 kg",
        bestForHeightFt: "5'7\" - 5'9\"",
      },
      {
        size: "42",
        label: "৪২ (Large)",
        measurements: {
          chest: { in: 43, cm: 109.2 },
          length: { in: 44, cm: 111.8 },
          shoulder: { in: 19, cm: 48.3 },
          sleeve: { in: 25, cm: 63.5 },
        },
        bestForWeightKg: "74 - 83 kg",
        bestForHeightFt: "5'9\" - 5'11\"",
      },
      {
        size: "44",
        label: "৪৪ (Extra Large)",
        measurements: {
          chest: { in: 45, cm: 114.3 },
          length: { in: 45, cm: 114.3 },
          shoulder: { in: 20, cm: 50.8 },
          sleeve: { in: 25.5, cm: 64.8 },
        },
        bestForWeightKg: "84 - 94 kg",
        bestForHeightFt: "5'10\" - 6'2\"",
      },
    ],
    measuringTipsBn: [
      {
        title: "১. পাঞ্জাবির সঠিক ঝুল বা লেন্থ",
        instruction: "পাঞ্জাবি সাধারণত হাঁটুর ঠিক নিচ পর্যন্ত সবচেয়ে সুন্দর দেখায়। আপনার উচ্চতা অনুযায়ী ঝুল মিলিয়ে নিন।"
      }
    ],
    fitTypes: ["Slim Fit Cut", "Classic Traditional Fit"]
  }
];

// Helper to determine the best matching category configuration based on product category or title
export function findMatchingCategoryConfig(categoryOrTitle?: string): SizeCategoryConfig {
  if (!categoryOrTitle) return SIZE_CATEGORIES[0];
  const lower = categoryOrTitle.toLowerCase();

  for (const cat of SIZE_CATEGORIES) {
    if (cat.matchedCategories.some(mc => lower.includes(mc.toLowerCase()))) {
      return cat;
    }
  }

  // fallback logic
  if (lower.includes("pant") || lower.includes("chino") || lower.includes("প্যান্ট")) return SIZE_CATEGORIES[0];
  if (lower.includes("tshirt") || lower.includes("গেঞ্জি") || lower.includes("t-shirt") || lower.includes("tee")) return SIZE_CATEGORIES[1];
  if (lower.includes("women") || lower.includes("মেয়ে") || lower.includes("female") || lower.includes("top")) return SIZE_CATEGORIES[2];
  if (lower.includes("kid") || lower.includes("বাচ্চা") || lower.includes("child") || lower.includes("baby")) return SIZE_CATEGORIES[3];
  if (lower.includes("shirt") || lower.includes("শার্ট")) return SIZE_CATEGORIES[4];
  if (lower.includes("panjabi") || lower.includes("পাঞ্জাবি")) return SIZE_CATEGORIES[5];

  return SIZE_CATEGORIES[0];
}

export interface SizeCalculatorOptions {
  heightFeet: number;
  heightInches: number;
  weightKg: number;
  chestInches?: number;
  waistInches?: number;
  fitPreference?: "Slim Fit" | "Regular Fit" | "Relaxed Fit";
}

export interface RecommendedFitResult {
  recommendedSize: string;
  confidence: number;
  explanationBn: string;
  fitNoteBn: string;
  chestEaseNote?: string;
  lengthNote?: string;
  alternateSize?: string;
  alternateNoteBn?: string;
  matchScorePercent: number;
  userMeasurementsSummary: {
    heightDisplay: string;
    weightDisplay: string;
    chestDisplay: string;
    fitPreference: string;
  };
}

// Helper to estimate standard body chest from height & weight
export function estimateBodyChestInches(heightFeet: number, heightInches: number, weightKg: number): number {
  const totalHeight = heightFeet * 12 + heightInches;
  // Baseline: 68kg at 5'7" (67") ~ 38" chest
  const base = 38;
  const weightDiff = (weightKg - 68) * 0.32;
  const heightDiff = (totalHeight - 67) * 0.12;
  const calculated = Math.round((base + weightDiff + heightDiff) * 2) / 2;
  return Math.max(30, Math.min(54, calculated));
}

// Recommended Size Calculator logic based on user stats (height/weight/chest)
export function calculateRecommendedSize(
  categoryConfig: SizeCategoryConfig,
  heightFeetOrOptions: number | SizeCalculatorOptions,
  heightInchesParam?: number,
  weightKgParam?: number,
  fitPreferenceParam: "Slim Fit" | "Regular Fit" | "Relaxed Fit" = "Regular Fit",
  chestInchesParam?: number,
  waistInchesParam?: number
): RecommendedFitResult {
  let heightFeet = 5;
  let heightInches = 7;
  let weightKg = 68;
  let fitPreference: "Slim Fit" | "Regular Fit" | "Relaxed Fit" = "Regular Fit";
  let chestInches: number | undefined = undefined;
  let waistInches: number | undefined = undefined;

  if (typeof heightFeetOrOptions === "object") {
    heightFeet = heightFeetOrOptions.heightFeet ?? 5;
    heightInches = heightFeetOrOptions.heightInches ?? 7;
    weightKg = heightFeetOrOptions.weightKg ?? 68;
    fitPreference = heightFeetOrOptions.fitPreference ?? "Regular Fit";
    chestInches = heightFeetOrOptions.chestInches;
    waistInches = heightFeetOrOptions.waistInches;
  } else {
    heightFeet = heightFeetOrOptions;
    heightInches = heightInchesParam ?? 7;
    weightKg = weightKgParam ?? 68;
    fitPreference = fitPreferenceParam;
    chestInches = chestInchesParam;
    waistInches = waistInchesParam;
  }

  const effectiveChest = chestInches ?? estimateBodyChestInches(heightFeet, heightInches, weightKg);
  const totalHeightInches = heightFeet * 12 + heightInches;

  const heightDisplay = `${heightFeet}'${heightInches}" (${Math.round(totalHeightInches * 2.54)} সেমি)`;
  const weightDisplay = `${weightKg} কেজি (${Math.round(weightKg * 2.20462)} পাউন্ড)`;
  const chestDisplay = `${effectiveChest}" (${Math.round(effectiveChest * 2.54)} সেমি)`;

  // --- Category: PANTS, CHINOS & JEANS ---
  if (categoryConfig.id === "pants") {
    let estimatedWaist = waistInches ? Math.round(waistInches) : 32;

    if (!waistInches) {
      if (weightKg <= 56) estimatedWaist = 28;
      else if (weightKg <= 64) estimatedWaist = 30;
      else if (weightKg <= 72) estimatedWaist = 32;
      else if (weightKg <= 80) estimatedWaist = 34;
      else if (weightKg <= 89) estimatedWaist = 36;
      else estimatedWaist = 38;

      if (fitPreference === "Slim Fit" && estimatedWaist > 28 && weightKg % 8 < 3) {
        estimatedWaist -= 2;
      } else if (fitPreference === "Relaxed Fit" && estimatedWaist < 38) {
        estimatedWaist += 2;
      }
    } else {
      // snap to available sizes [28, 30, 32, 34, 36, 38]
      const availableWaists = [28, 30, 32, 34, 36, 38];
      estimatedWaist = availableWaists.reduce((prev, curr) => 
        Math.abs(curr - estimatedWaist) < Math.abs(prev - estimatedWaist) ? curr : prev
      );
      if (fitPreference === "Relaxed Fit" && estimatedWaist < 38) {
        estimatedWaist = Math.min(38, estimatedWaist + 2);
      }
    }

    const recSize = String(estimatedWaist);
    const altSize = estimatedWaist < 38 ? String(estimatedWaist + 2) : String(estimatedWaist - 2);

    return {
      recommendedSize: recSize,
      confidence: 97,
      matchScorePercent: 97,
      explanationBn: `আপনার উচ্চতা (${heightDisplay}), ওজন (${weightDisplay}) ও পরিমাপ অনুযায়ী কোমর সাইজ ${recSize} আপনার জন্য সেরা ফিট হবে।`,
      fitNoteBn: fitPreference === "Slim Fit" ? "মডার্ন স্লিম ফিট • ২% স্ট্রেচ কমফোর্ট" : "আরামদায়ক রেগুলার ট্রেইলার্ড ফিট",
      chestEaseNote: `কোমর পরিমাপ ${recSize}″ এ আরামদায়ক নমনীয়তা পাবেন`,
      lengthNote: totalHeightInches > 70 ? "প্যান্টের দৈর্ঘ্য ৪১″-৪২″ গোড়ালির নিচে পারফেক্ট ড্রপ করবে" : "স্বাভাবিক দৈর্ঘ্যে পরিপাটি ব্রেক থাকবে",
      alternateSize: altSize,
      alternateNoteBn: `একটু ঢিলেঢালা লুকের জন্য সাইজ ${altSize} দেখতে পারেন`,
      userMeasurementsSummary: {
        heightDisplay,
        weightDisplay,
        chestDisplay,
        fitPreference
      }
    };
  }

  // --- Category: T-SHIRTS & POLOS ---
  if (categoryConfig.id === "tshirts") {
    // T-shirt chest sizes: S: 36", M: 38", L: 40", XL: 42", XXL: 44"
    let desiredEase = 2.0; // default regular
    if (fitPreference === "Slim Fit") desiredEase = 1.0;
    else if (fitPreference === "Relaxed Fit") desiredEase = 3.5;

    const targetGarmentChest = effectiveChest + desiredEase;
    let chosenSize = "M";
    let garmentChest = 38;
    let alternateSize = "L";

    if (targetGarmentChest <= 37.0) {
      chosenSize = "S";
      garmentChest = 36;
      alternateSize = "M";
    } else if (targetGarmentChest <= 39.5) {
      chosenSize = "M";
      garmentChest = 38;
      alternateSize = targetGarmentChest > 38.5 ? "L" : "S";
    } else if (targetGarmentChest <= 41.5) {
      chosenSize = "L";
      garmentChest = 40;
      alternateSize = targetGarmentChest > 40.5 ? "XL" : "M";
    } else if (targetGarmentChest <= 43.5) {
      chosenSize = "XL";
      garmentChest = 42;
      alternateSize = targetGarmentChest > 42.5 ? "XXL" : "L";
    } else {
      chosenSize = "XXL";
      garmentChest = 44;
      alternateSize = "XL";
    }

    // Height length check: taller customers need at least L so length covers waistline
    if (totalHeightInches >= 72 && (chosenSize === "S" || chosenSize === "M")) {
      chosenSize = "L";
      garmentChest = 40;
      alternateSize = "M";
    }

    const actualEase = (garmentChest - effectiveChest).toFixed(1);
    const confidence = Math.max(93, Math.min(99, Math.round(100 - Math.abs(garmentChest - targetGarmentChest) * 2.5)));

    return {
      recommendedSize: chosenSize,
      confidence,
      matchScorePercent: confidence,
      explanationBn: `আপনার বুকের মাপ (${effectiveChest}″) ও শারীরিক গড়ন অনুযায়ী '${chosenSize}' সাইজ শরীরকে সবচেয়ে মার্জিত রূপ দেবে।`,
      fitNoteBn: fitPreference === "Slim Fit" ? "বডি হাগিং স্লিম সিলুয়েট" : fitPreference === "Relaxed Fit" ? "ট্রেন্ডি ওভারসাইজড / ঢিলেঢালা লুক" : "ক্লাসিক রেগুলার কমফোর্ট ড্র্যাপ",
      chestEaseNote: `বুকের পরিমাপে ${actualEase}″ স্বস্তিদায়ক ইজ থাকবে, ফলে কোনো টানটান ভাব লাগবে না`,
      lengthNote: totalHeightInches > 70 
        ? "আপনার উচ্চতায় বডি লেন্থ বেল্ট লাইনের নিচে পারফেক্ট বসবে" 
        : "স্বাভাবিক সুষম দৈহিক অনুপাতে চমৎকার মানাবে",
      alternateSize,
      alternateNoteBn: fitPreference === "Slim Fit" ? `একটু বেশি ঢিলেঢালা চাইলে '${alternateSize}' নিতে পারেন` : `ফিটিং চাইলে '${alternateSize}' পছন্দ করতে পারেন`,
      userMeasurementsSummary: {
        heightDisplay,
        weightDisplay,
        chestDisplay,
        fitPreference
      }
    };
  }

  // --- Category: SHIRTS ---
  if (categoryConfig.id === "shirts") {
    // Sizes: 38 (M), 40 (L), 42 (XL), 44 (XXL)
    let desiredEase = 2.5;
    if (fitPreference === "Slim Fit") desiredEase = 1.5;
    else if (fitPreference === "Relaxed Fit") desiredEase = 4.0;

    const target = effectiveChest + desiredEase;
    let chosenSize = "40 (L)";
    let garmentChest = 40;
    let alternateSize = "38 (M)";

    if (target <= 39) {
      chosenSize = "38 (M)";
      garmentChest = 38;
      alternateSize = "40 (L)";
    } else if (target <= 41) {
      chosenSize = "40 (L)";
      garmentChest = 40;
      alternateSize = "42 (XL)";
    } else if (target <= 43) {
      chosenSize = "42 (XL)";
      garmentChest = 42;
      alternateSize = "44 (XXL)";
    } else {
      chosenSize = "44 (XXL)";
      garmentChest = 44;
      alternateSize = "42 (XL)";
    }

    const ease = (garmentChest - effectiveChest).toFixed(1);
    return {
      recommendedSize: chosenSize,
      confidence: 96,
      matchScorePercent: 96,
      explanationBn: `আপনার চেস্ট (${effectiveChest}″) ও কলারের আনুপাতিক হিসেবে শার্ট সাইজ '${chosenSize}' সবচেয়ে পরিপাটি দেখাবে।`,
      fitNoteBn: "ফরমাল ও সেমি-ফরমাল স্মার্ট এক্সিকিউটিভ ফিট",
      chestEaseNote: `বুকে ${ease}″ প্রফেশনাল ইজ থাকবে, হাত নাড়ানো ও বসার সময় আরামদায়ক`,
      lengthNote: "টাক-ইন (Tuck-in) বা ক্যাজুয়াল আনটাক—উভয় স্টাইলেই সঠিক ঝুল থাকবে",
      alternateSize,
      alternateNoteBn: `একটু লুজ কমফোর্ট চাইলে সাইজ '${alternateSize}' দেখতে পারেন`,
      userMeasurementsSummary: {
        heightDisplay,
        weightDisplay,
        chestDisplay,
        fitPreference
      }
    };
  }

  // --- Category: PANJABI ---
  if (categoryConfig.id === "panjabi") {
    // Panjabi sizes: 38 (Chest 39), 40 (Chest 41), 42 (Chest 43), 44 (Chest 45)
    let target = effectiveChest + 3.0; // Panjabi needs generous drape
    if (fitPreference === "Slim Fit") target = effectiveChest + 1.8;

    let pSize = "40";
    let alternateSize = "42";
    if (target <= 40) {
      pSize = "38";
      alternateSize = "40";
    } else if (target <= 42) {
      pSize = "40";
      alternateSize = "42";
    } else if (target <= 44) {
      pSize = "42";
      alternateSize = "44";
    } else {
      pSize = "44";
      alternateSize = "42";
    }

    return {
      recommendedSize: pSize,
      confidence: 96,
      matchScorePercent: 96,
      explanationBn: `আপনার উচ্চতা ও চেস্ট (${effectiveChest}″) অনুযায়ী পাঞ্জাবি সাইজ '${pSize}' শোল্ডার ও ঝুলে নিখুঁত ভারসাম্য আনবে।`,
      fitNoteBn: "উৎসবের জন্য ঐতিহ্যবাহী পরিপাটি ড্র্যাপ",
      chestEaseNote: "বুকে ও হাতায় নামাজ ও চলাফেরায় সম্পূর্ণ স্বাচ্ছন্দ্য নিশ্চিত করবে",
      lengthNote: totalHeightInches > 69 ? "হাঁটুর সামান্য নিচ পর্যন্ত মার্জিত দৈর্ঘ্য থাকবে" : "স্ট্যান্ডার্ড পাঞ্জাবি কাটিং",
      alternateSize,
      alternateNoteBn: `বিকল্প হিসেবে '${alternateSize}' বিবেচনা করতে পারেন`,
      userMeasurementsSummary: {
        heightDisplay,
        weightDisplay,
        chestDisplay,
        fitPreference
      }
    };
  }

  // --- Category: WOMEN ---
  if (categoryConfig.id === "women") {
    // XS (Bust 32), S (Bust 34), M (Bust 36), L (Bust 38), XL (Bust 40)
    let chosen = "M";
    let alternate = "L";

    if (effectiveChest <= 33) {
      chosen = "XS";
      alternate = "S";
    } else if (effectiveChest <= 35) {
      chosen = "S";
      alternate = "M";
    } else if (effectiveChest <= 37) {
      chosen = "M";
      alternate = "L";
    } else if (effectiveChest <= 39) {
      chosen = "L";
      alternate = "XL";
    } else {
      chosen = "XL";
      alternate = "L";
    }

    return {
      recommendedSize: chosen,
      confidence: 95,
      matchScorePercent: 95,
      explanationBn: `আপনার বক্ষ পরিমাপ (${effectiveChest}″) ও শারীরিক গঠনে '${chosen}' সাইজ দারুণ মানানসই ও স্নিগ্ধ লুক দেবে।`,
      fitNoteBn: "মার্জিত ও স্বস্তিদায়ক লেডিস সিলুয়েট",
      chestEaseNote: "বক্ষ ও কোমরের খাঁজে আকর্ষণীয় মার্জিত ফিটিং",
      lengthNote: "দৈহিক উচ্চতার সাথে আনুপাতিক ভারসাম্য বজায় রাখবে",
      alternateSize: alternate,
      alternateNoteBn: `লুজ বা ব্যাগী ভাইবের জন্য সাইজ '${alternate}' দেখতে পারেন`,
      userMeasurementsSummary: {
        heightDisplay,
        weightDisplay,
        chestDisplay,
        fitPreference
      }
    };
  }

  // --- Category: KIDS ---
  let kSize = "4-5Y";
  if (weightKg <= 15) kSize = "2-3Y";
  else if (weightKg <= 20) kSize = "4-5Y";
  else if (weightKg <= 25) kSize = "6-7Y";
  else kSize = "8-9Y";

  return {
    recommendedSize: kSize,
    confidence: 94,
    matchScorePercent: 94,
    explanationBn: `শিশুর উচ্চতা ও ওজনের অনুপাতে '${kSize}' সাইজটি আরামদায়ক ও খেলাধুলার উপযোগী হবে।`,
    fitNoteBn: "বাচ্চার বৃদ্ধির জায়গা রেখে কমফোর্ট ফিট",
    chestEaseNote: "কোমল সুতি কাপড়ে বাতাস চলাচল করবে সহজে",
    lengthNote: "শিশুর দৌড়াদৌড়িতে কোনো বাধা হবে না",
    alternateSize: "6-7Y",
    alternateNoteBn: "বাচ্চা দ্রুত বড় হলে ১ সাইজ বড় রাখতে পারেন",
    userMeasurementsSummary: {
      heightDisplay,
      weightDisplay,
      chestDisplay,
      fitPreference
    }
  };
}
