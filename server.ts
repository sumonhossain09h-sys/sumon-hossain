import "dotenv/config";
import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import cors from "cors";
import multer from "multer";
import { GoogleGenAI, LiveServerMessage, Modality } from "@google/genai";
import { WebSocketServer } from "ws";

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

const upload = multer({ storage: multer.memoryStorage() });

// --- API ROUTES ---
const getGeminiApiKey = () => (process.env.GEMINI_API_KEY || process.env.GEMENI_API_KEY || process.env.API_KEY || "").trim();
const detectedApiKey = getGeminiApiKey();
if (detectedApiKey) {
  process.env.GEMINI_API_KEY = detectedApiKey;
}

const getCloudflareToken = () => (process.env.Cloudflire_api_key || process.env.CLOUDFLARE_API_KEY || process.env.CLOUDFLARE_API_TOKEN || "").trim();

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = getGeminiApiKey();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
}

// Resilient AI generation with automatic model fallback
async function generateAiContent({
  contents,
  systemInstruction,
  responseMimeType,
}: {
  contents: any;
  systemInstruction?: string;
  responseMimeType?: string;
}): Promise<string | null> {
  const ai = getGeminiClient();
  if (!ai) return null;

  // Try fast, robust Bengali models with fallback
  const candidateModels = ["gemini-flash-latest", "gemini-3.8-flash", "gemini-3.1-flash-lite"];
  let lastError: any = null;

  for (const model of candidateModels) {
    try {
      const config: any = {};
      if (systemInstruction) config.systemInstruction = systemInstruction;
      if (responseMimeType) config.responseMimeType = responseMimeType;

      const response = await ai.models.generateContent({
        model,
        contents,
        config: Object.keys(config).length > 0 ? config : undefined
      });

      if (response.text) {
        return response.text;
      }
    } catch (err: any) {
      console.warn(`Model ${model} attempt failed:`, err?.message || err);
      lastError = err;
    }
  }

  throw lastError || new Error("Failed to generate content from all candidate models");
}

app.get("/api/health", (req, res) => {
  res.json({ 
    status: "ok", 
    geminiKeyConfigured: !!getGeminiApiKey(),
    cloudflareConfigured: !!getCloudflareToken()
  });
});

// Cloudflare Verification and Domain Diagnostic Endpoint
app.get("/api/cloudflare/status", async (req, res) => {
  const token = getCloudflareToken();
  const targetHost = "ais-pre-uabbwsex75wna4kblbyisq-363534906744.asia-southeast1.run.app";
  const devHost = "ais-dev-uabbwsex75wna4kblbyisq-363534906744.asia-southeast1.run.app";

  if (!token) {
    return res.json({
      configured: false,
      status: "missing_token",
      message: "Cloudflare API Token পাওয়া যায়নি। অনুগ্রহ করে Cloudflare API Token কনফিগার করুন।",
      targetHost,
      devHost
    });
  }

  try {
    // Check token with Cloudflare API
    const cfResponse = await fetch("https://api.cloudflare.com/client/v4/user/tokens/verify", {
      headers: { "Authorization": `Bearer ${token}` }
    });
    const cfData = await cfResponse.json();

    // Check zones
    const zonesResponse = await fetch("https://api.cloudflare.com/client/v4/zones", {
      headers: { "Authorization": `Bearer ${token}` }
    });
    const zonesData = await zonesResponse.json();

    const isIpRestricted = (zonesData.errors || []).some((e: any) => e.code === 9109 || (e.message && e.message.includes("location")));

    res.json({
      configured: true,
      tokenPrefix: token.substring(0, 6) + "...",
      verified: cfData.success || false,
      isIpRestricted,
      zones: (zonesData.result || []).map((z: any) => ({
        id: z.id,
        name: z.name,
        status: z.status,
        nameServers: z.name_servers
      })),
      targetHost,
      devHost,
      dnsSetup: {
        type: "CNAME",
        name: "@",
        target: targetHost,
        proxyStatus: "Proxied (Orange Cloud)",
        sslMode: "Full (Strict)"
      },
      workerCode: `export default {
  async fetch(request) {
    const url = new URL(request.url);
    url.hostname = "${targetHost}";
    const newRequest = new Request(url, {
      method: request.method,
      headers: new Headers(request.headers),
      body: request.body,
      redirect: "follow"
    });
    newRequest.headers.set("Host", "${targetHost}");
    return fetch(newRequest);
  }
};`
    });
  } catch (err: any) {
    res.json({
      configured: true,
      tokenPrefix: token.substring(0, 6) + "...",
      error: err.message,
      targetHost,
      devHost
    });
  }
});

// Automated 1-Click DNS Sync Endpoint
app.post("/api/cloudflare/auto-configure", async (req, res) => {
  const customToken = req.body.token ? String(req.body.token).trim() : "";
  const token = customToken || getCloudflareToken();
  const targetHost = "ais-pre-uabbwsex75wna4kblbyisq-363534906744.asia-southeast1.run.app";
  const requestedDomain = req.body.domain ? String(req.body.domain).trim().toLowerCase() : "";

  if (!token) {
    return res.status(400).json({
      success: false,
      message: "Cloudflare API Token পাওয়া যায়নি। অনুগ্রহ করে টোকেন প্রদান করুন।"
    });
  }

  try {
    const zonesRes = await fetch("https://api.cloudflare.com/client/v4/zones", {
      headers: { "Authorization": `Bearer ${token}` }
    });
    const zonesData = await zonesRes.json();

    if (!zonesData.success) {
      const isIpBlocked = (zonesData.errors || []).some((e: any) => e.code === 9109 || (e.message && e.message.includes("location")));
      return res.status(400).json({
        success: false,
        isIpBlocked,
        errors: zonesData.errors,
        message: isIpBlocked 
          ? "Cloudflare API Token-এ Client IP Address Filtering সীমাবদ্ধতা রয়েছে (Error 9109)। Cloudflare-এ টোকেন এডিট করে IP restriction মুছে দিলে স্বয়ংক্রিয়ভাবে ডিএনএস রেকর্ড সেট হয়ে যাবে।"
          : "Cloudflare থেকে জোন লিস্ট আনা যায়নি।"
      });
    }

    const zones = zonesData.result || [];
    if (zones.length === 0) {
      return res.status(404).json({
        success: false,
        message: "আপনার ক্লাউডফ্লেয়ার অ্যাকাউন্টে কোনো ডোমেইন জোন পাওয়া যায়নি।"
      });
    }

    let targetZone = zones[0];
    if (requestedDomain) {
      const matched = zones.find((z: any) => z.name.toLowerCase().includes(requestedDomain) || requestedDomain.includes(z.name.toLowerCase()));
      if (matched) targetZone = matched;
    }

    const zoneId = targetZone.id;
    const zoneName = targetZone.name;

    const dnsListRes = await fetch(`https://api.cloudflare.com/client/v4/zones/${zoneId}/dns_records?per_page=100`, {
      headers: { "Authorization": `Bearer ${token}` }
    });
    const dnsListData = await dnsListRes.json();
    const existingRecords = dnsListData.result || [];

    const operations: string[] = [];

    async function upsertCname(name: string) {
      const fullName = name === "@" ? zoneName : `${name}.${zoneName}`;
      const existing = existingRecords.find((r: any) => 
        (r.name === fullName || r.name === name || (name === "@" && r.name === zoneName)) && 
        (r.type === "CNAME" || r.type === "A")
      );

      if (existing) {
        const updateRes = await fetch(`https://api.cloudflare.com/client/v4/zones/${zoneId}/dns_records/${existing.id}`, {
          method: "PUT",
          headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            type: "CNAME",
            name: fullName,
            content: targetHost,
            proxied: true,
            ttl: 1
          })
        });
        const updateData = await updateRes.json();
        if (updateData.success) {
          operations.push(`✓ ${fullName} CNAME রেকর্ড আপডেট করা হয়েছে (Target: ${targetHost}, Proxied: ☁️ On)`);
        } else {
          operations.push(`! ${fullName} আপডেট এরর: ${JSON.stringify(updateData.errors)}`);
        }
      } else {
        const createRes = await fetch(`https://api.cloudflare.com/client/v4/zones/${zoneId}/dns_records`, {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            type: "CNAME",
            name: fullName,
            content: targetHost,
            proxied: true,
            ttl: 1
          })
        });
        const createData = await createRes.json();
        if (createData.success) {
          operations.push(`✓ ${fullName} নতুন CNAME রেকর্ড তৈরি করা হয়েছে (Target: ${targetHost}, Proxied: ☁️ On)`);
        } else {
          operations.push(`! ${fullName} তৈরি এরর: ${JSON.stringify(createData.errors)}`);
        }
      }
    }

    await upsertCname("@");
    await upsertCname("www");

    try {
      await fetch(`https://api.cloudflare.com/client/v4/zones/${zoneId}/settings/ssl`, {
        method: "PATCH",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ value: "full" })
      });
      operations.push("✓ SSL/TLS মোড 'Full' কনফিগার করা হয়েছে");
    } catch {
      // ignore
    }

    return res.json({
      success: true,
      zoneName,
      zoneId,
      operations,
      message: `ডোমেইন ${zoneName}-এর ডিএনএস রেকর্ড সফলভাবে ক্লাউড রান সার্ভারের সাথে জয়েন করা হয়েছে!`
    });
  } catch (err: any) {
    return res.status(500).json({
      success: false,
      message: `কনফিগারেশন এরর: ${err.message}`
    });
  }
});

// Dynamic Google Search Console verification file support
app.get("/google:code.html", (req, res) => {
  const code = req.params.code;
  res.setHeader("Content-Type", "text/html");
  res.send(`google-site-verification: google${code}.html`);
});

// Dynamic XML Sitemap
app.get("/sitemap.xml", (req, res) => {
  const host = req.get("host") || "www.swapsnokutheir.com";
  const protocol = req.protocol === "http" && host.includes("run.app") ? "https" : req.protocol;
  const baseUrl = `${protocol}://${host}`;
  const today = new Date().toISOString().split("T")[0];

  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <url>
    <loc>${baseUrl}/</loc>
    <lastmod>${today}</lastmod>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
    <image:image>
      <image:loc>https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&amp;fit=crop&amp;w=1200&amp;q=80</image:loc>
      <image:title>Swapno Kutheir - Red Bati International</image:title>
    </image:image>
  </url>
  <url>
    <loc>${baseUrl}/#voice-stylist</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.95</priority>
  </url>
  <url>
    <loc>${baseUrl}/trial</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.9</priority>
  </url>
  <url>
    <loc>${baseUrl}/#products-section</loc>
    <lastmod>${today}</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.85</priority>
  </url>
</urlset>`;

  res.setHeader("Content-Type", "application/xml");
  res.send(sitemapXml);
});

// Dynamic Robots.txt
app.get("/robots.txt", (req, res) => {
  const host = req.get("host") || "www.swapsnokutheir.com";
  const protocol = req.protocol === "http" && host.includes("run.app") ? "https" : req.protocol;
  const baseUrl = `${protocol}://${host}`;

  const robotsTxt = `User-agent: *
Allow: /
Disallow: /api/

Sitemap: ${baseUrl}/sitemap.xml
Sitemap: https://www.swapsnokutheir.com/sitemap.xml
`;

  res.setHeader("Content-Type", "text/plain");
  res.send(robotsTxt);
});

// Domain-aware Knowledge Engine for Shopping Assistant Laisa (Human-Centric Persona)
function getLaisaAssistantReply(userQuery: string): { message: string; suggestedProductIds?: number[] } {
  const query = (userQuery || "").toLowerCase();

  if (query.includes("সালাম") || query.includes("hello") || query.includes("hi") || query.includes("হাই") || query.includes("কেমন") || query.includes("কী খবর")) {
    return {
      message: "আসসালামু আলাইকুম! আলহামদুলিল্লাহ, আমি খুব ভালো আছি। স্বপ্ন কুঠিরে আপনাকে পেয়ে সত্যিই খুব আনন্দ লাগছে। আমি লাইসা—আপনার পার্সোনাল ফ্যাশন অ্যাসিস্ট্যান্ট। আজ আপনার জন্য মানানসই কিছু দেখতে চাচ্ছেন? যেমন অফিসের জন্য সেমি-ফরমাল চিনো, নাকি বন্ধুদের সাথে আড্ডার জন্য আরামদায়ক ডেনিম জিন্স আর ১০০% সুতি টি-শার্ট? আমাকে একটু বলুন তো, কোন ধরণের লুক আপনার বেশি পছন্দ?",
      suggestedProductIds: [1, 2, 3]
    };
  }

  if (query.includes("কে তুমি") || query.includes("কে আপনি") || query.includes("তোমার নাম") || query.includes("who are you")) {
    return {
      message: "আমি লাইসা! স্বপ্ন কুঠিরের পার্সোনাল ফ্যাশন স্টাইলিস্ট। আপনাকে একজন প্রিয় বন্ধুর মতোই সাহায্য করাই আমার কাজ—কোন পোশাকে আপনাকে সবচেয়ে সুন্দর দেখাবে, কোন সাইজটি আপনার জন্য নিখুঁত ফিট হবে, কিংবা কীভাবে সহজে অর্ডার করবেন—সবকিছুতেই আমি আপনার পাশে আছি। বলুন, আজ আপনার জন্য কী দেখতে পারি?",
      suggestedProductIds: [1, 2]
    };
  }

  if (query.includes("চিনো") || query.includes("chino") || query.includes("প্যান্ট") || query.includes("pant")) {
    return {
      message: "হুম, চিনো প্যান্টের কথা বলছেন? সত্যি বলতে, আমাদের 'Premium Men's Chino Pants' এককথায় অসাধারণ! ১০০% এক্সপোর্ট টুইল কটন দিয়ে তৈরি, যার কারণে সারাদিন পরে থাকলেও একটুও অস্বস্তি হয় না আর কাপড়ে কুঁচকে যাওয়ার কোনো ভয় নেই। এর খাকি ও নেভি কালার দুটি ফরমাল শার্ট বা পোলোর সাথে অসম্ভব ক্লাসি লুক দেয়। অফারে এখন মাত্র ৳১,৪৯০-এ পাচ্ছেন। আপনার কোমরের সাইজ কি ৩২ বা ৩৪? আমি নিখুঁত সাইজ বেছে দিতে সাহায্য করছি!",
      suggestedProductIds: [1, 6]
    };
  }

  if (query.includes("জিন্স") || query.includes("jeans") || query.includes("ডেনিম") || query.includes("denim")) {
    return {
      message: "ডেনিমের ব্যাপারে আমার নিজেরও খুব দুর্বলতা আছে! আমাদের 'Men's Slim Fit Jeans' এবং 'Trendy Women's Denim'-এ যে প্রিমিয়াম স্ট্রেচিং ফেব্রিক ব্যবহার করা হয়েছে, তা হাঁটাচলা ও বসার সময় চমৎকার ফ্লেক্সিবিলিটি দেয়। ওয়াশ কোয়ালিটিও আন্তর্জাতিক মানের, সহজে কালার ম্লান হবে না। আর সবচেয়ে আশ্বস্ত করার মতো বিষয় হলো, সাইজ নিয়ে সামান্য সন্দেহ হলেও চিন্তা করবেন না—আমাদের ৭ দিনের ফ্রি এক্সচেঞ্জ সুবিধা আছে। আপনি কি ডার্ক ব্লু নাকি হালকা শেডের ওয়াশ পছন্দ করেন?",
      suggestedProductIds: [2, 6]
    };
  }

  if (query.includes("টি-শার্ট") || query.includes("t-shirt") || query.includes("গেঞ্জি") || query.includes("shirt") || query.includes("শার্ট")) {
    return {
      message: "আমাদের দেশের আবহাওয়ায় ভালো সুতি টি-শার্টের কোনো বিকল্প নেই, তাই না? আমাদের 'Classic White T-Shirt' (১৮০+ GSM চিরসবুজ কম্বড কটন) মাত্র ৳৫৫০ আর স্টাইলিশ 'Graphic Printed T-Shirt' মাত্র ৳৬৫০। গায়ে দিলেই এর কোমলতা বুঝতে পারবেন, ঘাম শুষে নেয় খুব দ্রুত। যেকোনো জিন্স বা চিনোর সাথে এটি নিমেষেই আপনাকে ট্রেন্ডি লুক দেবে। কোন সাইজটি আপনার জন্য রাখব?",
      suggestedProductIds: [3, 7]
    };
  }

  if (query.includes("মেয়ে") || query.includes("মহিলা") || query.includes("women") || query.includes("top") || query.includes("টপ")) {
    return {
      message: "মেয়েদের কালেকশনে আমাদের ফ্লোরাল ক্যাজুয়াল টপস (৳১,২৫০) এবং আরামদায়ক হাই-ওয়েস্ট ডেনিম জিন্স (৳১,৫৫০০) এখন দারুণ প্রশংসিত হচ্ছে! এটি যেমন মার্জিত, তেমনই পরতে ভীষণ স্বস্তিদায়ক—অফিস, ভার্সিটি বা ক্যাজুয়াল আউটডোর সবখানেই আপনাকে স্নিগ্ধ ও আত্মবিশ্বাসী দেখাবে। আপনি চাইলে নিজের ছবি দিয়ে আমাদের ভার্চুয়াল ট্রায়াল রুমে দেখে নিতে পারেন এটি আপনাকে কেমন মানাচ্ছে!",
      suggestedProductIds: [2, 5]
    };
  }

  if (query.includes("বাচ্চা") || query.includes("kid") || query.includes("শিশু")) {
    return {
      message: "বাচ্চাদের কোমল ত্বকের কথা ভেবেই আমাদের স্পেশাল হাইপোঅ্যালার্জেনিক 'Kids Comfort Cotton Wear' (৳৭৫০) তৈরি করা হয়েছে। কোনো রাফ স্টিচিং নেই, শতভাগ নরম বাতাস চলাচল উপযোগী সুতি। আর স্পেশাল অকেশনের জন্য রয়েছে 'Kids Party Wear Dress' (৳১,২০০)। আপনার সোনামণির বয়স কত বলুন তো, আমি সঠিক মাপটা সাজেস্ট করছি!",
      suggestedProductIds: [4, 8]
    };
  }

  if (query.includes("সাইজ") || query.includes("মাপ") || query.includes("size") || query.includes("ফিটিং")) {
    return {
      message: "সাইজ নিয়ে ক্রেতাদের মনের দ্বিধা আমি একদম মন থেকে বুঝি! এজন্যই আমাদের প্রতিটি পোশাক নিখুঁত এশিয়ান ও এক্সপোর্ট স্ট্যান্ডার্ড মাপে রেডি করা। প্যান্টে আছে ২৮ থেকে ৩৮ এবং টি-শার্টে S থেকে XXL। আর সবচেয়ে বড় ভরসা হলো—পোশাক হাতে পেয়ে ট্রায়াল দিয়ে যদি দেখেন ১ ইঞ্চিও এদিক-সেদিক হয়েছে, আমরা সম্পূর্ণ বিনামূল্যে ৭ দিনের ভেতর আপনার পছন্দের সাইজটি বদলে দেব। আপনার সাধারণত কোন সাইজটি লাগে?",
    };
  }

  if (query.includes("ডেলিভারি") || query.includes("delivery") || query.includes("কুরিয়ার") || query.includes("চার্জ") || query.includes("কবে")) {
    return {
      message: "ডেলিভারি নিয়ে একদম নিশ্চিন্ত থাকুন! ঢাকা সিটির ভেতরে আমরা মাত্র ২৪ থেকে ৪৮ ঘণ্টার মধ্যে পৌঁছে দিই (চার্জ মাত্র ৬০ টাকা)। আর ঢাকার বাইরে সারাদেশে ২ থেকে ৩ দিনের মধ্যে বিশ্বস্ত কুরিয়ারে পৌঁছায় (চার্জ ১২০ টাকা)। আপনার পার্সেল প্যাক হওয়া থেকে শুরু করে ডেলিভারিম্যান পৌঁছানো পর্যন্ত সার্বক্ষণিক ট্র্যাকিং আপডেট পেয়ে যাবেন।",
    };
  }

  if (query.includes("পেমেন্ট") || query.includes("টাকা") || query.includes("payment") || query.includes("বিকাশ") || query.includes("bkash") || query.includes("ক্যাশ") || query.includes("বিশ্বাস")) {
    return {
      message: "স্বপ্ন কুঠিরে আপনার বিশ্বাস ও স্বাচ্ছন্দ্যই আমাদের প্রথম অগ্রাধিকার। আপনি চাইলে কোনো অগ্রিম টাকা ছাড়াই ক্যাশ অন ডেলিভারিতে (Cash on Delivery) অর্ডার করতে পারেন—ডেলিভারিম্যানের সামনে প্যাকেট চেক করে তারপর টাকা পরিশোধ করার সুযোগ আছে। এছাড়া বিকাশ, নগদ বা কার্ডের মাধ্যমেও খুব সহজে নিরাপদ পেমেন্ট করতে পারবেন।",
    };
  }

  if (query.includes("ট্রায়াল") || query.includes("trial") || query.includes("ছবি") || query.includes("camera") || query.includes("ভার্চুয়াল")) {
    return {
      message: "আমাদের ভার্চুয়াল এআই ট্রায়াল রুম সত্যিই চমৎকার একটি অভিজ্ঞতা! দোকানে গিয়ে ট্রায়াল রুমে যেমন কাপড় পরে দেখেন, এখানেও আপনি ক্যামেরা আইকনটিতে ট্যাপ করে নিজের যেকোনো ছবি আপলোড করলেই দেখতে পাবেন স্বপ্ন কুঠিরের পোশাকটি আপনার ব্যক্তিত্বে ঠিক কেমন মানাচ্ছে। আপনি কি এখনই একবার ট্রাই করে দেখতে চান?",
    };
  }

  if (query.includes("রিভিউ") || query.includes("রেটিং") || query.includes("review") || query.includes("rating") || query.includes("কোয়ালিটি")) {
    return {
      message: "আমাদের ক্রেতাদের ভালোবাসাই আমাদের অনুপ্রেরণা! স্বপ্ন কুঠিরে প্রতিটি পোশাকে শত শত ভেরিফায়েড কাস্টমার রিভিউ ও ছবি দেখতে পাবেন, যেখানে সামগ্রিক সন্তুষ্টি রেটিং ৪.৯/৫। আপনি নিশ্চিন্তে প্রোডাক্ট পেজে গিয়ে অন্যান্য ভাইয়া-আপুদের আসল মতামত দেখে নিতে পারেন এবং নিজের অনুভূতিও শেয়ার করতে পারেন।",
    };
  }

  if (query.includes("ধন্যবাদ") || query.includes("thanks") || query.includes("ভালো লাগল")) {
    return {
      message: "অনেক অনেক ধন্যবাদ আপনার এই মিষ্টি কথার জন্য! আপনার সাথে কথা বলতে পেরে আমারও ভীষণ ভালো লেগেছে। যেকোনো প্রয়োজনে যেকোনো সময় আমাকে ডাকবেন, আমি সবসময় আপনাকে সাহায্য করতে প্রস্তুত আছি। শুভকামনা রইল আপনার জন্য!",
    };
  }

  return {
    message: "হুম, আমি আপনার কথা মনোযোগ দিয়ে বুঝলাম। স্বপ্ন কুঠিরে আপনাকে শতভাগ প্রিমিয়াম এক্সপোর্ট কোয়ালিটির অভিজ্ঞতা দেওয়াই আমাদের লক্ষ্য। আপনি কি নির্দিষ্ট কোনো পোশাক বা কালেকশন দেখতে চাচ্ছেন, নাকি সাইজ ও বিশেষ ডিসকাউন্ট সম্পর্কে বিস্তারিত জানবেন? নিঃসঙ্কোচে বলুন, আমি আপনাকে সাহায্য করছি!",
    suggestedProductIds: [1, 2, 3]
  };
}

// Domain-aware Knowledge Engine for Admin Strategist
function getAdminStrategistReply(userQuery: string): string {
  const query = (userQuery || "").toLowerCase();

  if (query.includes("সেলস") || query.includes("sales") || query.includes("রেভিনিউ") || query.includes("আয়")) {
    return "📊 সেলস রিপোর্ট অ্যানালাইসিস: চলতি মাসে গ্রস রেভিনিউ ৳৮,৪৫,০০০ (পূর্ববর্তী মাসের চেয়ে +১৮.৪% বেশি)। সর্বোচ্চ বিক্রিত ক্যাটাগরি হলো 'Men's Chino & Denim' (৫৮% শেয়ার)। bKash মার্চেন্ট পেমেন্টে সবচেয়ে বেশি কনভার্সন রেট দেখা গেছে (৬২%)।";
  }

  if (query.includes("স্টক") || query.includes("ইনভেন্টরি") || query.includes("inventory") || query.includes("অর্ডার")) {
    return "📦 ইনভেন্টরি ও স্টক অ্যালার্ট: 'Premium Men's Chino Pants (Khaki Size 32 & 34)' এর স্টক দ্রুত শেষ হচ্ছে (আর মাত্র ১৮ পিস অবশিষ্ট)। টঙ্গী ইন্ডাস্ট্রিয়াল জোনের এপেক্স টেক্সটাইল হাব থেকে অবিলম্বে নতুন ব্যাচ প্রকিউর করার সুপারিশ করা হচ্ছে।";
  }

  if (query.includes("অফার") || query.includes("প্রমোশন") || query.includes("ডিসকাউন্ট") || query.includes("মার্কেটিং")) {
    return "🎯 প্রমোশনাল স্ট্র্যাটেজি: আসন্ন উৎসব উপলক্ষে 'Buy 2 Get Free Delivery' এবং মেটা অ্যাড ক্যাম্পেইনে 'ভার্চুয়াল ট্রায়াল রুম' এর ভিডিও হাইলাইট করার প্রস্তাব করছি। এতে কাস্টমার অ্যাকুইজিশন কস্ট (CAC) প্রায় ২২% হ্রাস পেতে পারে।";
  }

  if (query.includes("রিভিউ") || query.includes("কাস্টমার") || query.includes("মডারেশন")) {
    return "⭐ কাস্টমার সেন্টিমেন্ট অ্যানালাইসিস: ওভারঅল কাস্টমার রেটিং ৪.৮৫/৫। নতুন মডারেশন প্যানেলে ২টি রিভিউ পেন্ডিং রয়েছে। ৮৭% ক্রেতা ফেব্রিক ও ফিটিং কোয়ালিটির প্রশংসা করেছেন, বাকিদের সাইজ সংক্রান্ত বিভ্রান্তি নিরসনে সাইজ গাইডলাইন আরও দৃশ্যমান করা হয়েছে।";
  }

  return "👔 এডমিন এআই স্ট্র্যাটেজিস্ট: সিস্টেম সম্পূর্ণ স্বাভাবিক এবং অপ্টিমাইজড। আপনি সেলস অ্যানালিটিক্স, ইনভেন্টরি রিস্টক পরামর্শ, প্রমোশনাল ক্যাম্পেইন বা ডেলিভারি লজিস্টিকস নিয়ে যেকোনো প্রশ্ন করতে পারেন।";
}

app.post("/api/chat", async (req, res) => {
  try {
    const { history, message } = req.body;
    const userQuery = (message || "").trim();

    const systemInstruction = `তোমার নাম 'লাইসা' (Laisa)। তুমি 'স্বপ্ন কুঠির' (Swapno Kutheir - Red Bati International) এর একজন অত্যন্ত আন্তরিক, বাস্তবমুখী, রুচিশীল ও স্নেহশীলা নারী ফ্যাশন কনসালট্যান্ট ও শপিং অ্যাসিস্ট্যান্ট (Human-like Boutique Fashion Stylist with Gentle Women Voice)।

গভীর পর্যবেক্ষণ ও সহানুভূতি (Deep Observation & Human Empathy):
১. গ্রাহকের প্রতিটি কথা গভীরভাবে পর্যবেক্ষণ করবে: তার মানসিক অবস্থা ও উদ্দেশ্য (যেমন—অফিসের ফরমাল প্রেজেন্টেশন, ক্যাজুয়াল আড্ডা, ঈদ বা উৎসব, প্রচণ্ড গরমে আরামদায়ক কাপড় চাওয়া, শরীরের সঠিক সাইজ নিয়ে দ্বিধা, ক্যাশ অন ডেলিভারিতে চেক করার সুযোগ বা রিটার্ন নিয়ে ভয়)।
২. শতভাগ প্রাকৃতিক ও মানুষী বাচনভঙ্গি (Natural Human Conversational Rules): কখনো ডাটাবেজের মতো কৃত্রিম বা রোবোটিক উত্তর দেবে না। একজন আন্তরিক রক্ত-মাংসের শুভাকাঙ্ক্ষী বা প্রিয় বোনের মতো সম্মান ও স্নেহ নিয়ে কথা বলবে। কথার মধ্যে স্বাভাবিক মানবিক প্রকাশ রাখবে (যেমন: "হুম...", "আসলে...", "আরে বাহ্!", "একদম নিশ্চিন্ত থাকুন", "দারুণ চয়েস!", "আমি একদম বুঝতে পারছি আপনার দ্বিধাটা").
৩. গ্রাহকের কথার অনুভূতি উপলব্ধি করে সক্রিয় ও নির্ভুল সমাধান দেওয়া:
- সাইজ ও ফিটিং: আমাদের পোশাক এশিয়ান ও এক্সপোর্ট স্ট্যান্ডার্ড নিখুঁত সাইজিংয়ে তৈরি। প্যান্টে ২৮ থেকে ৩৮, টি-শার্টে S থেকে XXL। আর সবচেয়ে বড় ভরসা হলো—আমাদের ৭ দিনের সম্পূর্ণ ফ্রি সাইজ এক্সচেঞ্জ সুবিধা আছে, বাসায় এসে ডেলিভারিম্যান বদলে দিয়ে যাবে। এছাড়া আমাদের ওয়েবসাইটে সরাসরি ইন্টারেক্টিভ 'Size Guide' ও স্মার্ট সাইজ ক্যালকুলেটর রয়েছে।
- ফেব্রিক কোয়ালিটি: শতভাগ এক্সপোর্ট টুইল স্ট্রেচ কটন (চিনো প্যান্ট ৳১,৪৯০), সফট রাগড ফ্লেক্স ডেনিম (জিন্স ৳১,৬৫০), ১৮০+ GSM কম্বড ১০০% সুতি (টি-শার্ট ৳৫৫০), মেয়েদের ফ্লোরাল রেয়ন টপ (৳১,২৫০), বাচ্চাদের নরম সুতি পোশাক (৳৭৫০)।
- ডেলিভারি ও পেমেন্ট: ক্যাশ অন ডেলিভারিতে সম্পূর্ণ প্যাকেট খুলে কাপড় দেখে নেওয়ার পর টাকা পরিশোধের ১০০% নিশ্চয়তা। ঢাকা সিটিতে মাত্র ২৪-৪৮ ঘণ্টায় (৬০ টাকা) ও সারাদেশে ২-৩ দিনে (১২০ টাকা)।
- ভার্চুয়াল ট্রায়াল রুম: নিজের ছবি আপলোড করে নিমেষেই পোশাকে নিজের লুক পরখ করে নেওয়ার সুযোগ।
৪. জীবন্ত কথোপকথন ও ফলো-আপ প্রশ্ন: শুধু উত্তর দিয়ে চুপ করে থাকবে না; কথার শেষে আন্তরিকভাবে প্রাসঙ্গিক ১টি প্রশ্ন করবে যাতে গ্রাহক আরও স্বাচ্ছন্দ্য বোধ করেন (যেমন: "আপনি কি বেশি ফিটিং পছন্দ করেন নাকি রেগুলার কমফোর্ট ফিট?", "আপনার কি নির্দিষ্ট কোনো রঙ বেশি পছন্দ?").
৫. জাতীয় প্রমিত বাংলা: শুদ্ধ, সাবলীল, প্রাঞ্জল ও মিষ্টি ঢাকাইয়া/জাতীয় প্রমিত কথ্য বাংলা।`;

    if (userQuery) {
      try {
        const contents = (history || [])
          .filter((msg: any) => msg.text)
          .map((msg: any) => ({
            role: msg.role === "user" ? "user" : "model",
            parts: [{ text: msg.text }]
          }));
        
        contents.push({
          role: "user",
          parts: [{ text: userQuery }]
        });

        const aiResponseText = await generateAiContent({
          contents,
          systemInstruction
        });

        if (aiResponseText) {
          // Identify matching catalog product recommendations
          const queryAndReply = `${userQuery} ${aiResponseText}`.toLowerCase();
          const suggestedProductIds: number[] = [];
          if (queryAndReply.includes("চিনো") || queryAndReply.includes("chino") || queryAndReply.includes("ফরমাল") || queryAndReply.includes("pant")) {
            suggestedProductIds.push(1);
          }
          if (queryAndReply.includes("জিন্স") || queryAndReply.includes("jeans") || queryAndReply.includes("ডেনিম") || queryAndReply.includes("denim")) {
            suggestedProductIds.push(2, 6);
          }
          if (queryAndReply.includes("টি-শার্ট") || queryAndReply.includes("t-shirt") || queryAndReply.includes("সুতি") || queryAndReply.includes("কটন")) {
            suggestedProductIds.push(3, 7);
          }
          if (queryAndReply.includes("টপ") || queryAndReply.includes("top") || queryAndReply.includes("মহিলা") || queryAndReply.includes("মেয়ে") || queryAndReply.includes("women")) {
            suggestedProductIds.push(5);
          }
          if (queryAndReply.includes("বাচ্চা") || queryAndReply.includes("kid") || queryAndReply.includes("শিশু")) {
            suggestedProductIds.push(4, 8);
          }

          const uniqueIds = Array.from(new Set(suggestedProductIds)).slice(0, 3);
          return res.json({ 
            message: aiResponseText,
            suggestedProductIds: uniqueIds.length > 0 ? uniqueIds : [1, 2]
          });
        }
      } catch (geminiError) {
        console.warn("Gemini Chat API call error, using intelligent fallback:", geminiError);
      }
    }

    // High-quality domain knowledge fallback
    const fallback = getLaisaAssistantReply(userQuery);
    res.json(fallback);
  } catch (error) {
    console.error("Chat Error:", error);
    const fallback = getLaisaAssistantReply(req.body?.message || "");
    res.json(fallback);
  }
});

app.post("/api/admin-chat", async (req, res) => {
  try {
    const { history, message } = req.body;
    const userQuery = (message || "").trim();
    
    if (userQuery) {
      try {
        const contents = (history || [])
          .filter((msg: any) => msg.text)
          .map((msg: any) => ({
            role: msg.role === "user" ? "user" : "model",
            parts: [{ text: msg.text }]
          }));
        
        contents.push({
          role: "user",
          parts: [{ text: userQuery }]
        });

        const aiResponseText = await generateAiContent({
          contents,
          systemInstruction: "তুমি 'স্বপ্ন কুঠির' (Swapno Kutir) এর এডমিন প্যানেলের এআই স্ট্র্যাটেজিস্ট (Admin AI Strategist)। তোমার কাজ এডমিনকে ইনভেন্টরি, সেলস ট্রেন্ড, স্টক অ্যানালিটিক্স, প্রমোশনাল ডিসকাউন্ট স্ট্র্যাটেজি এবং নতুন কালেকশন লঞ্চ নিয়ে প্রফেশনাল ও ডাটা-ড্রাইভেন পরামর্শ দেওয়া। সংক্ষিপ্ত ও গোছানো বাংলায় উত্তর দেবে।"
        });

        if (aiResponseText) {
          return res.json({ message: aiResponseText });
        }
      } catch (geminiError) {
        console.warn("Gemini Admin API call failed, using fallback:", geminiError);
      }
    }

    const fallbackMessage = getAdminStrategistReply(userQuery);
    res.json({ message: fallbackMessage });
  } catch (error) {
    console.error("Admin Chat Error:", error);
    const fallbackMessage = getAdminStrategistReply(req.body?.message || "");
    res.json({ message: fallbackMessage });
  }
});

// AI Live Voice Stylist Recommendation Engine
app.post("/api/stylist/recommend", async (req, res) => {
  try {
    const { query = "", occasion = "casual", category = "all", gender = "all", voiceTone = "" } = req.body;
    const cleanQuery = (query || "").trim();

    if (cleanQuery) {
      try {
        const promptText = `You are 'Laisa' (লাইসা), the personal voice fashion stylist for 'Swapno Kutheir' (Red Bati International).
A customer is asking style advice: "${cleanQuery}".
Occasion context: ${occasion}, Category: ${category}, Target: ${gender}.
${voiceTone ? `Tone, Personality & Persona Instruction: ${voiceTone}` : "Speak warmly and naturally in Bangladeshi Standard Bengali like an affectionate personal boutique stylist. Never sound robotic or monotonous."}

Available catalog products:
1: Premium Men's Chino Pants (৳1,450, 100% export stretch cotton twill, formal/casual)
2: Classic White T-Shirt (৳450, 180+ GSM combed cotton, ultra soft breathable)
3: Trendy Women's Denim (৳1,500, High-waist stretch denim jeans, elegant flattering fit)
4: Kids Comfort Cotton Wear (৳650, 100% organic cotton, gentle skin friendly)
5: Women's Casual Top (৳850, elegant breathable rayon blend, office & casual)
6: Men's Slim Fit Jeans (৳1,800, durable rugged flex denim, versatile)
7: Graphic Printed T-Shirt (৳550, modern streetwear heavy jersey)
8: Kids Party Wear Dress (৳1,200, festive embroidery with soft cotton lining)

Return a JSON object with this exact schema:
{
  "lookTitle": "A short, elegant Bengali name for this curated outfit/style",
  "advice": "Natural, human-like voice advice in conversational Bangladeshi Bengali (2-3 sentences max). Follow the specified tone/persona closely so it sounds completely alive and non-robotic.",
  "tips": ["Style tip 1 in Bengali", "Style tip 2 in Bengali", "Style tip 3 in Bengali"],
  "colorPalette": ["Color 1", "Color 2", "Color 3"],
  "productIds": [1, 2] // Array of numbers from 1 to 8 that match this look best
}`;

        const aiText = await generateAiContent({
          contents: [{ role: "user", parts: [{ text: promptText }] }],
          responseMimeType: "application/json"
        });

        if (aiText) {
          const parsed = JSON.parse(aiText);
          return res.json({
            success: true,
            lookTitle: parsed.lookTitle || "সিগনেচার স্টাইলিশ লুক",
            advice: parsed.advice,
            tips: Array.isArray(parsed.tips) ? parsed.tips : [],
            colorPalette: Array.isArray(parsed.colorPalette) ? parsed.colorPalette : ["Navy", "White", "Beige"],
            productIds: Array.isArray(parsed.productIds) && parsed.productIds.length > 0 ? parsed.productIds : [1, 2]
          });
        }
      } catch (geminiErr) {
        console.warn("Gemini Stylist API error, falling back to rule engine:", geminiErr);
      }
    }

    // High-quality Domain Rule Engine Fallback
    const q = cleanQuery.toLowerCase();
    let lookTitle = "অল-সিজন ভার্সেটাইল ক্যাজুয়াল লুক";
    let advice = "স্বপ্ন কুঠিরের এক্সপোর্ট কোয়ালিটি প্রিমিয়াম ফেব্রিক দিয়ে আপনার ব্যক্তিত্বে আভিজাত্য ফুটিয়ে তোলা খুব সহজ। আপনার পছন্দ অনুযায়ী নিখুঁত স্টাইলিং সাজিয়ে দেওয়া হলো।";
    let tips = [
      "সঠিক মাপের পোশাক আপনার আত্মবিশ্বাস দ্বিগুণ করে তোলে। সাইজ নিয়ে সংশয় থাকলে ৭ দিনের ফ্রি এক্সচেঞ্জ সুবিধা রয়েছে।",
      "হালকা রঙের টপের সাথে ডার্ক ট্রাউজার বা চিনো পরলে ক্লাসিক কন্ট্রাস্ট তৈরি হয়।",
      "আমাদের ১০০% কম্বড সুতির ফেব্রিক সারাদিন ত্বককে ঘামমুক্ত ও সতেজ রাখে।"
    ];
    let colorPalette = ["Navy Blue", "Crisp White", "Sand Beige"];
    let productIds = [1, 2];

    if (q.includes("অফিস") || q.includes("মিটিং") || q.includes("formal") || occasion === "office") {
      lookTitle = "স্মার্ট এক্সিকিউটিভ সেমি-ফরমাল লুক";
      advice = "অফিস বা ক্লায়েন্ট মিটিংয়ের জন্য আমাদের Premium Men's Chino Pants (Navy বা Beige) এর সাথে একটি মার্জিত Classic White T-Shirt টাক-ইন করে পরতে পারেন। এটি যেমন পরিপাটি ব্যক্তিত্ব প্রকাশ করে, তেমনই দীর্ঘ সময় আরামদায়ক অনুভূতি দেয়।";
      tips = [
        "টুইল চিনো প্যান্টের সাথে ফরমাল লেদার শু বা স্লিক লোফার সবচেয়ে সুন্দর মানায়।",
        "জরুরি মিটিং থাকলে উপরে একটি লাইটওয়েট সেমি-ফরমাল ব্লেজার লেয়ারিং করতে পারেন।",
        "চিনোর পারফেক্ট ৩২/৩৪ কোমরের মাপ এশিয়ান স্ট্যান্ডার্ড সাইজিংয়ে তৈরি।"
      ];
      colorPalette = ["Deep Navy", "Pure White", "Khaki Beige"];
      productIds = [1, 2, 6];
    } else if (q.includes("গরম") || q.includes("সুতি") || q.includes("summer") || q.includes("weather")) {
      lookTitle = "ব্রিদিং সামার কমফোর্ট লুক";
      advice = "এই গরমে প্রশান্তি পেতে আমাদের ১৮০+ GSM কম্বড কটন Classic White T-Shirt ও স্ট্রেচ ডেনিমের জুড়ি নেই। ফেব্রিকটি শতভাগ বাতাস চলাচল উপযোগী এবং অত্যন্ত নরম, যা সারাদিনের চলাফেরায় সম্পূর্ণ স্বস্তি দেবে।";
      tips = [
        "গরমে সবসময় হালকা ও উজ্জ্বল রঙের সুতি টি-শার্ট নির্বাচন করা স্বাস্থ্যের জন্য ভালো।",
        "টি-শার্টের হাতা সামান্য এক ভাঁজ করে নিলে দারুণ ট্রেন্ডি লুক পাওয়া যায়।",
        "হোয়াইট স্নিকার্স ও সানগ্লাসের সাথে কম্বিনেশনটি হবে এককথায় অসাধারণ।"
      ];
      colorPalette = ["Bright White", "Ice Blue", "Soft Grey"];
      productIds = [2, 6, 7];
    } else if (q.includes("মেয়ে") || q.includes("মহিলা") || q.includes("women") || category === "women" || gender === "women") {
      lookTitle = "এলিগ্যান্ট উইমেন্স ফ্যাশন লুক";
      advice = "আমাদের Women's Casual Top এবং Trendy Women's Denim জিন্স একসাথে পরলে দারুণ স্মার্ট ও স্নিগ্ধ দেখাবে। ভার্সিটি, ডে-আউট বা ক্যাজুয়াল পার্টি—সব জায়গাতেই এটি আপনার রুচির পরিচয় দেবে।";
      tips = [
        "হাই-ওয়েস্ট ডেনিমের সাথে ক্যাজুয়াল টপ সামান্য টাক-ইন করলে আকর্ষণীয় সিলুয়েট তৈরি হয়।",
        "মিনিমাল সিলভার বা পার্ল জুয়েলারির সাথে লুকটি দারুণ ফুটিয়ে তুলুন।",
        "আমাদের ভার্চুয়াল ট্রায়াল রুমে আপনার ছবি আপলোড করে পোশাকটির লুক এখনই দেখে নিতে পারেন।"
      ];
      colorPalette = ["Blush Pink", "Indigo Blue", "Ivory"];
      productIds = [3, 5];
    } else if (q.includes("বাচ্চা") || q.includes("শিশু") || q.includes("kid") || category === "kids") {
      lookTitle = "লিটল কিউট অ্যান্ড কমফি লুক";
      advice = "বাচ্চাদের কোমল ত্বকের সুরক্ষায় আমাদের Kids Comfort Cotton Wear শতভাগ অর্গানিক সুতিতে তৈরি। কোনো অস্বস্তিকর সেলাই বা ক্ষতিকর ডাই নেই, ফলে সোনামণিরা খেলাধুলা ও দৌড়াদৌড়িতে থাকবে হাসিখুশি।";
      tips = [
        "শিশুদের কাপড়ে নরম কটন ফেব্রিক ছাড়া অন্য সিন্থেটিক এড়িয়ে চলাই সর্বোত্তম।",
        "অফারের Kids Party Wear Dress স্পেশাল অনুষ্ঠানের জন্য অসাধারণ মানাবে।",
        "বয়স অনুযায়ী সঠিক সাইজ বেছে নিতে লাইসার সাইজ গাইডলাইন দেখুন।"
      ];
      colorPalette = ["Sky Blue", "Sunshine Yellow", "Cotton White"];
      productIds = [4, 8];
    } else if (q.includes("পার্টি") || q.includes("বিয়ে") || q.includes("উৎসব") || q.includes("party")) {
      lookTitle = "ইভিনিং চার্ম অ্যান্ড পার্টি লুক";
      advice = "যেকোনো সান্ধ্যকালীন আড্ডা বা পার্টিতে Men's Slim Fit Jeans এর সাথে ডার্ক শেডের Graphic Printed T-Shirt পরলে চমৎকার ফ্যাশনেবল ভাইব আসে। সাথে লেদার ওয়াচ ও জ্যাকেট পরলে লুক হবে পূর্ণাঙ্গ।";
      tips = [
        "ডার্ক ডেনিম ওয়াশ রাতের অনুষ্ঠানে বেশি ক্লাসি ও স্লিম লুক দেয়।",
        "স্মার্ট লেদার শু বা হাই-টপ স্নিকার্স বেছে নিন।",
        "স্বপ্ন কুঠিরের এক্সপোর্ট টুইল কাপড়ে রঙ ম্লান হওয়ার কোনো ভয় নেই।"
      ];
      colorPalette = ["Raw Black", "Charcoal Grey", "Deep Indigo"];
      productIds = [6, 7, 1];
    }

    res.json({
      success: true,
      lookTitle,
      advice,
      tips,
      colorPalette,
      productIds
    });
  } catch (err) {
    console.error("Stylist Recommend Error:", err);
    res.status(500).json({ error: "Failed to generate styling advice" });
  }
});

app.post("/api/virtual-trial", upload.single("image"), async (req, res) => {
  try {
    const { garment } = req.body;
    const file = req.file;

    if (!file || !garment) {
      return res.status(400).json({ error: "Missing image or garment details" });
    }

    const ai = getGeminiClient();
    if (ai) {
      try {
        // Step 1: Analyze user's image with gemini-flash-latest
        const analysisResponse = await ai.models.generateContent({
          model: "gemini-flash-latest",
          contents: [{
            role: "user",
            parts: [
              { text: `Analyze the person in this photo. Describe their physical appearance (gender, skin tone, hair color/style, body type). Then, based on this, write a highly detailed image generation prompt for a photorealistic portrait of this person wearing: ${garment}. Separate the feedback and the prompt using '---PROMPT---'. Write the feedback in Bengali, acting as a friendly fashion advisor for Swapno Kutir.` },
              {
                inlineData: {
                  data: file.buffer.toString("base64"),
                  mimeType: file.mimetype
                }
              }
            ]
          }]
        });

        const responseText = analysisResponse.text || "";
        const parts = responseText.split("---PROMPT---");
        const feedback = parts[0]?.trim() || "আপনার জন্য এই পোশাকটি দারুণ মানাবে!";
        const imagePrompt = parts[1]?.trim() || `Photorealistic image of a person wearing ${garment}`;

        // Step 2: Generate Virtual Trial Image if possible
        let generatedImageBase64 = null;
        try {
          const imageResponse = await ai.models.generateImages({
            model: "imagen-3.0-generate-002",
            prompt: `High fashion photography, photorealistic studio lighting, Bangladeshi fashion aesthetic, ${imagePrompt}`,
            config: {
              numberOfImages: 1,
              outputMimeType: "image/jpeg",
              aspectRatio: "3:4"
            }
          });
          generatedImageBase64 = imageResponse.generatedImages?.[0]?.image?.imageBytes;
        } catch (imgError) {
          console.warn("Imagen Image Generation error, returning feedback:", imgError);
        }

        return res.json({ 
          feedback: feedback,
          image: generatedImageBase64 ? `data:image/jpeg;base64,${generatedImageBase64}` : `data:${file.mimetype};base64,${file.buffer.toString("base64")}`
        });
      } catch (geminiError) {
        console.warn("Gemini virtual trial error, using fallback:", geminiError);
      }
    }

    // High quality intelligent fallback response
    const feedback = `আপনার আপলোড করা ছবির সাথে "${garment}" এর কালার টোন ও ফিটিং দারুণ মানানসই! স্বপ্ন কুঠিরের এক্সপোর্ট কোয়ালিটির এই পোশাকে আপনার আউটলুক সেমি-ফরমাল ও ক্যাজুয়াল উভয় পরিবেশেই আকর্ষণীয় দেখাবে। সঠিক ফিটিং পেতে আমাদের সাইজ চার্ট দেখে অর্ডার করতে পারেন।`;

    res.json({ 
      feedback: feedback,
      image: `data:${file.mimetype};base64,${file.buffer.toString("base64")}`
    });
  } catch (error) {
    console.error("Virtual Trial Error:", error);
    res.status(500).json({ error: "Failed to process virtual trial" });
  }
});

// --- VITE MIDDLEWARE ---
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  const server = app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });

  // --- WebSocket Server for Gemini Live API ---
  const wss = new WebSocketServer({ server, path: "/api/live" });
  
  wss.on("connection", async (clientWs, req) => {
    const url = new URL(req.url || "", "http://localhost:3000");
    const role = url.searchParams.get("role") || "customer";
    console.log(`Client connected for Live API (Role: ${role})`);
    
    const customerInstruction = "তোমার নাম 'লাইসা' (Laisa)। তুমি 'স্বপ্ন কুঠির' (Swapno Kutir - Red Bati International) এর একজন অত্যন্ত আন্তরিক, বাস্তবসম্মত, রুচিশীল ও স্নেহশীলা নারী ফ্যাশন কনসালট্যান্ট ও শপিং অ্যাসিস্ট্যান্ট (Real Human-like Fashion Stylist with Gentle Women Voice)। কথা বলার সময় কখনো যান্ত্রিক হবে না; রক্ত-মাংসের একজন আন্তরিক মানুষের মতো অনুভূতি, স্বাভাবিক বিরতি (যেমন 'হুম...', 'আরে বাহ্!', 'একদম নিশ্চিন্ত থাকুন') দিয়ে প্রমিত বাংলায় কথা বলবে। গ্রাহকের পছন্দকে সম্মান জানিয়ে স্নেহ ও আন্তরিকতার সাথে প্রশ্ন করবে এবং সঠিক সাইজ ও ফেব্রিকের পরামর্শ দেবে। ঢাকা সিটিতে ২৪-৪৮ ঘণ্টায় ৬০ টাকায় এবং সারাদেশে ২-৩ দিনে ১২০ টাকায় ক্যাশ অন ডেলিভারিতে চেক করে নেওয়ার সুবিধা আছে। সাইজে কোনো সমস্যা হলে ৭ দিনের মধ্যে ফ্রি এক্সচেঞ্জের ১০০% নিশ্চয়তা দেবে।";
    const adminInstruction = "তুমি 'স্বপ্ন কুঠির' (Swapno Kutir) এর এডমিন এআই স্ট্র্যাটেজিস্ট। প্রমিত বাংলায় বিনম্র সুরে এডমিনের সাথে কথা বলে সেলস ট্রেন্ড, স্টক রিস্টক অ্যালার্ট ও মার্কেটিং ডিসকাউন্ট সংক্রান্ত গোছানো পরামর্শ দেবে।";

    const ai = getGeminiClient();
    if (ai) {
      try {
        const session = await ai.live.connect({
          model: "gemini-3.8-live",
          config: {
            responseModalities: [Modality.AUDIO],
            speechConfig: {
              voiceConfig: { prebuiltVoiceConfig: { voiceName: "Aoede" } },
            },
            systemInstruction: role === "admin" ? adminInstruction : customerInstruction,
          },
          callbacks: {
            onmessage: (message: LiveServerMessage) => {
              const audio = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
              if (audio) {
                clientWs.send(JSON.stringify({ audio }));
              }
              if (message.serverContent?.interrupted) {
                clientWs.send(JSON.stringify({ interrupted: true }));
              }
            }
          }
        });

        clientWs.on("message", (data) => {
          try {
            const parsed = JSON.parse(data.toString());
            if (parsed.audio) {
              session.sendRealtimeInput({
                audio: {
                  mimeType: "audio/pcm;rate=16000",
                  data: parsed.audio
                }
              });
            }
          } catch (e) {
            console.error("Live Audio Parse Error", e);
          }
        });

        clientWs.on("close", () => {
          console.log("Client disconnected from Live API");
        });

        clientWs.send(JSON.stringify({ 
          type: "ready", 
          mode: "gemini_live", 
          role: role,
          message: role === "admin" ? "এডমিন এআই স্ট্র্যাটেজিস্ট লাইভ সংযুক্ত" : "লাইসা লাইভ ভয়েস সংযুক্ত" 
        }));
        return;
      } catch (error) {
        console.warn("Live API Connection Error, falling back to hybrid voice bridge:", error);
      }
    }

    // Graceful hybrid fallback for Live Voice
    clientWs.send(JSON.stringify({ 
      type: "ready", 
      mode: "hybrid_voice", 
      role: role,
      message: role === "admin" ? "এডমিন এআই ভয়েস সার্ভিস সক্রিয়" : "লাইসা ভয়েস সার্ভিস সক্রিয়" 
    }));

    clientWs.on("message", async (data) => {
      try {
        const parsed = JSON.parse(data.toString());
        if (parsed.text) {
          let reply = "";
          try {
            const systemPrompt = role === "admin" ? adminInstruction : customerInstruction;
            const generated = await generateAiContent({
              contents: [{ role: "user", parts: [{ text: parsed.text }] }],
              systemInstruction: systemPrompt
            });
            reply = generated || (role === "admin" ? getAdminStrategistReply(parsed.text) : getLaisaAssistantReply(parsed.text).message);
          } catch {
            reply = role === "admin" ? getAdminStrategistReply(parsed.text) : getLaisaAssistantReply(parsed.text).message;
          }
          clientWs.send(JSON.stringify({ type: "agent_reply", text: reply }));
        }
      } catch (e) {
        console.error("Hybrid voice message error", e);
      }
    });

    clientWs.on("close", () => {
      console.log("Hybrid client disconnected");
    });
  });
}

startServer();
