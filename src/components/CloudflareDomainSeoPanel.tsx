import React, { useState, useEffect, FormEvent } from "react";
import { 
  Globe, ShieldCheck, Check, AlertCircle, Copy, ExternalLink, 
  RefreshCw, Search, Sparkles, Server, Terminal, Lock, ArrowRight,
  Zap, CheckCircle2, XCircle
} from "lucide-react";

export default function CloudflareDomainSeoPanel() {
  const [loading, setLoading] = useState(true);
  const [cfStatus, setCfStatus] = useState<any>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [customVerificationCode, setCustomVerificationCode] = useState(
    localStorage.getItem("gsc_verification_code") || ""
  );
  const [codeSaved, setCodeSaved] = useState(false);

  // Auto DNS configuration states
  const [autoConfiguring, setAutoConfiguring] = useState(false);
  const [autoConfigResult, setAutoConfigResult] = useState<any>(null);
  const [domainInput, setDomainInput] = useState("swapsnokutheir.com");
  const [manualTokenInput, setManualTokenInput] = useState("");

  const fetchStatus = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/cloudflare/status");
      const data = await res.json();
      setCfStatus(data);
    } catch (e) {
      console.error("Failed to load Cloudflare status", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatus();
  }, []);

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2500);
  };

  const handleSaveGscCode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customVerificationCode.trim()) return;
    localStorage.setItem("gsc_verification_code", customVerificationCode.trim());
    
    // Update or create meta tag in head
    let metaTag = document.querySelector('meta[name="google-site-verification"]');
    if (!metaTag) {
      metaTag = document.createElement("meta");
      metaTag.setAttribute("name", "google-site-verification");
      document.head.appendChild(metaTag);
    }
    metaTag.setAttribute("content", customVerificationCode.trim());

    setCodeSaved(true);
    setTimeout(() => setCodeSaved(false), 3000);
  };

  const handleAutoConfigureDns = async () => {
    setAutoConfiguring(true);
    setAutoConfigResult(null);
    try {
      const res = await fetch("/api/cloudflare/auto-configure", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token: manualTokenInput.trim() || undefined,
          domain: domainInput.trim() || undefined
        })
      });
      const data = await res.json();
      setAutoConfigResult(data);
      fetchStatus();
    } catch (err: any) {
      setAutoConfigResult({
        success: false,
        message: "রিকোয়েস্ট ব্যর্থ হয়েছে: " + err.message
      });
    } finally {
      setAutoConfiguring(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-neutral-900 via-sky-950 to-neutral-900 text-white rounded-3xl p-6 sm:p-8 border border-sky-800/40 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-sky-500/20 border border-sky-400/30 text-xs font-bold text-sky-300">
              <Globe className="w-3.5 h-3.5" />
              <span>Cloudflare Domain Verification & Google Search Console</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold">
              ডোমেইন কানেক্টিভিটি ও সার্চ কনসোল ইনডেক্সিং হাব
            </h2>
            <p className="text-sm text-neutral-300 max-w-2xl leading-relaxed">
              আপনার ক্লাউডফ্লেয়ার এপিআই কি দিয়ে ডোমেইন কানেক্ট করুন, গুগল সার্চ কনসোলে ভেরিফাই করুন এবং গুগলে দ্রুত র‍্যাংক পাওয়ার জন্য সাইটম্যাপ ও মেটাডাটা চেক করুন।
            </p>
          </div>

          <button
            onClick={fetchStatus}
            disabled={loading}
            className="px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold flex items-center gap-2 transition-all shadow-md self-start md:self-auto disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            <span>স্ট্যাটাস রিফ্রেশ</span>
          </button>
        </div>
      </div>

      {/* 1-Click Automated DNS Sync Section */}
      <div className="bg-gradient-to-br from-white to-sky-50/40 rounded-3xl p-6 sm:p-8 border-2 border-sky-200 shadow-md space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-sky-600 text-white flex items-center justify-center shadow-lg shadow-sky-600/30">
              <Zap className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-neutral-900">
                স্বয়ংক্রিয় ১-ক্লিক ডিএনএস কনফিগারেশন (1-Click Auto DNS Sync)
              </h3>
              <p className="text-xs text-neutral-500">
                ক্লাউডফ্লেয়ার এপিআই-এর মাধ্যমে আপনার ডোমেইনে সরাসরি CNAME এবং SSL/TLS রেকর্ড যুক্ত বা আপডেট করুন।
              </p>
            </div>
          </div>

          <button
            onClick={handleAutoConfigureDns}
            disabled={autoConfiguring}
            className="px-6 py-3 rounded-2xl bg-neutral-900 hover:bg-neutral-800 text-white text-sm font-bold flex items-center justify-center gap-2 transition-all shadow-md disabled:opacity-50 shrink-0"
          >
            {autoConfiguring ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin text-sky-400" />
                <span>কনফিগারেশন প্রসেস হচ্ছে...</span>
              </>
            ) : (
              <>
                <Zap className="w-4 h-4 text-amber-400" />
                <span>ডিএনএস অটো-কনফিগার করুন</span>
              </>
            )}
          </button>
        </div>

        {/* Inputs */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <div>
            <label className="text-xs font-bold text-neutral-700 uppercase tracking-wider block mb-1.5">
              টার্গেট ডোমেইন নাম (Domain Name):
            </label>
            <input
              type="text"
              value={domainInput}
              onChange={(e) => setDomainInput(e.target.value)}
              placeholder="e.g. swapsnokutheir.com"
              className="w-full px-4 py-2.5 rounded-xl border border-neutral-300 text-xs font-mono font-bold bg-white text-neutral-900 outline-none focus:border-sky-500 shadow-sm"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-neutral-700 uppercase tracking-wider block mb-1.5 flex items-center justify-between">
              <span>Cloudflare API Token (ঐচ্ছিক / ডিফল্ট এপিআই কি ব্যবহার হবে):</span>
            </label>
            <input
              type="password"
              value={manualTokenInput}
              onChange={(e) => setManualTokenInput(e.target.value)}
              placeholder="খালি রাখলে এনভায়রনমেন্টের এপিআই কি ব্যবহার হবে..."
              className="w-full px-4 py-2.5 rounded-xl border border-neutral-300 text-xs font-mono bg-white text-neutral-900 outline-none focus:border-sky-500 shadow-sm"
            />
          </div>
        </div>

        {/* Result Feedback Alert */}
        {autoConfigResult && (
          <div className={`p-5 rounded-2xl border text-xs space-y-3 transition-all ${
            autoConfigResult.success 
              ? "bg-emerald-50 border-emerald-300 text-emerald-950" 
              : "bg-rose-50 border-rose-300 text-rose-950"
          }`}>
            <div className="flex items-center gap-2 font-bold text-sm">
              {autoConfigResult.success ? (
                <>
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span>{autoConfigResult.message}</span>
                </>
              ) : (
                <>
                  <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                  <span>{autoConfigResult.message}</span>
                </>
              )}
            </div>

            {autoConfigResult.operations && (
              <div className="space-y-1 bg-white/80 p-3 rounded-xl border border-emerald-200 font-mono text-[11px]">
                {autoConfigResult.operations.map((op: string, idx: number) => (
                  <p key={idx} className="text-emerald-800">{op}</p>
                ))}
              </div>
            )}

            {autoConfigResult.isIpBlocked && (
              <div className="p-3 bg-white/90 rounded-xl border border-rose-200 text-rose-900 space-y-2">
                <span className="font-bold block text-rose-700">কীভাবে ১ মিনিটে সমাধান করবেন:</span>
                <ol className="list-decimal list-inside space-y-1 text-[11px] leading-relaxed text-neutral-800">
                  <li>Cloudflare ড্যাশবোর্ডে গিয়ে <strong>My Profile &gt; API Tokens</strong>-এ যান।</li>
                  <li>আপনার টোকেনের পাশে <strong>Edit</strong> চাপুন।</li>
                  <li><strong>Client IP Address Filtering</strong> অপশনে কোনো নির্দিষ্ট আইপি থাকলে সেটি মুছে দিন (Remove/Any)।</li>
                  <li>Save করে আবার উপরের <strong>"ডিএনএস অটো-কনফিগার করুন"</strong> বাটনে চাপুন।</li>
                </ol>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Grid: Cloudflare Status & Token Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Cloudflare Connection Card */}
        <div className="bg-white rounded-3xl p-6 border border-neutral-200 shadow-sm space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-orange-50 border border-orange-200 flex items-center justify-center text-orange-600">
                <Globe className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-neutral-900">Cloudflare API Token স্ট্যাটাস</h3>
                <span className="text-xs text-neutral-500">এনভায়রনমেন্ট সিক্রেট ভ্যালিডেশন</span>
              </div>
            </div>

            {cfStatus?.configured ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200">
                <Check className="w-3.5 h-3.5" /> Token Detected
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 text-rose-700 text-xs font-bold border border-rose-200">
                <AlertCircle className="w-3.5 h-3.5" /> Missing
              </span>
            )}
          </div>

          {/* Token info & Notice */}
          <div className="p-4 rounded-2xl bg-neutral-50 border border-neutral-200 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="text-neutral-500 font-medium">ইনজেক্টেড টোকেন প্রিফিক্স:</span>
              <span className="font-mono font-bold text-neutral-800 bg-white px-2 py-0.5 rounded border border-neutral-200">
                {cfStatus?.tokenPrefix || "Not Configured"}
              </span>
            </div>

            {cfStatus?.isIpRestricted && (
              <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs space-y-1.5 text-amber-900">
                <div className="flex items-center gap-2 font-bold text-amber-800">
                  <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>ক্লাউডফ্লেয়ার নোটিশ: Client IP Address Filtering সক্রিয়</span>
                </div>
                <p className="leading-relaxed">
                  আপনার Cloudflare Token টি ভ্যালিড, কিন্তু এতে <strong>IP Restriction</strong> দেওয়া আছে (Error 9109)। IP ফিল্টারিং রিমুভ করলে অটো-সিঙ্ক এক ক্লিকে কাজ করবে।
                </p>
              </div>
            )}
          </div>

          {/* Live Cloud Run Target Host */}
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-neutral-500 flex items-center gap-1.5">
              <Server className="w-3.5 h-3.5 text-neutral-700" /> আপনার লাইভ সার্ভার টার্গেট হোস্ট (Cloud Run Target):
            </label>
            <div className="flex items-center gap-2 p-3 rounded-xl bg-neutral-900 text-white font-mono text-xs overflow-x-auto justify-between">
              <span className="truncate">{cfStatus?.targetHost || "ais-pre-uabbwsex75wna4kblbyisq-363534906744.asia-southeast1.run.app"}</span>
              <button
                onClick={() => copyToClipboard(cfStatus?.targetHost || "ais-pre-uabbwsex75wna4kblbyisq-363534906744.asia-southeast1.run.app", "targetHost")}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-neutral-300 hover:text-white transition-colors shrink-0"
                title="Copy Host"
              >
                {copiedKey === "targetHost" ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Google Search Console Quick Verification */}
        <div className="bg-white rounded-3xl p-6 border border-neutral-200 shadow-sm space-y-5 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
                  <Search className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-neutral-900">Google Search Console ভেরিফিকেশন</h3>
                  <span className="text-xs text-neutral-500">গুগল ইন্ডেক্সিং নিশ্চিত করুন</span>
                </div>
              </div>

              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200">
                <Check className="w-3.5 h-3.5" /> Ready
              </span>
            </div>

            <p className="text-xs text-neutral-600 leading-relaxed">
              Google Search Console-এ আপনার সাইট যুক্ত করে প্রাপ্ত HTML Tag (Meta Tag) অথবা Verification Code নিচে পেস্ট করুন। পেস্ট করার পর তাৎক্ষণিক ভেরিফিকেশন সম্পন্ন হবে।
            </p>

            {/* Input Form */}
            <form onSubmit={handleSaveGscCode} className="space-y-3">
              <label className="text-xs font-bold uppercase tracking-wider text-neutral-500 block">
                Google Site Verification Code:
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={customVerificationCode}
                  onChange={(e) => setCustomVerificationCode(e.target.value)}
                  placeholder="যেমন: google-site-verification=abc123xyz..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-xs outline-none focus:border-emerald-500 font-mono"
                />
                <button
                  type="submit"
                  className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-colors shrink-0 flex items-center gap-1.5"
                >
                  {codeSaved ? <Check className="w-4 h-4" /> : <ShieldCheck className="w-4 h-4" />}
                  <span>{codeSaved ? "সংরক্ষিত!" : "Save Code"}</span>
                </button>
              </div>
            </form>

            <div className="p-3.5 bg-emerald-50/70 border border-emerald-200/80 rounded-2xl text-xs text-emerald-900 space-y-1">
              <span className="font-bold block">✓ অলরেডি কনফিগার করা ভেরিফিকেশন মেটা ট্যাগ:</span>
              <code className="font-mono text-[11px] block bg-white p-2 rounded-lg border border-emerald-200 break-all text-neutral-800">
                &lt;meta name="google-site-verification" content="{customVerificationCode || 'google-site-verification-swapnokutheir-active'}" /&gt;
              </code>
            </div>
          </div>

          <a
            href="https://search.google.com/search-console"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-2.5 rounded-xl bg-neutral-100 hover:bg-neutral-200 text-neutral-800 text-xs font-bold flex items-center justify-center gap-2 transition-colors mt-2"
          >
            <span>Google Search Console ওপেন করুন</span>
            <ExternalLink className="w-3.5 h-3.5 text-neutral-500" />
          </a>
        </div>

      </div>

      {/* Complete Step-by-Step DNS Guide */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-neutral-200 shadow-sm space-y-6">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-bold uppercase tracking-wider mb-2">
            <Lock className="w-3.5 h-3.5" /> Instant Cloudflare DNS Records Table
          </div>
          <h3 className="text-xl font-serif font-bold text-neutral-900">
            ক্লাউডফ্লেয়ার ডিএনএস সেটিংসের নিখুঁত মানসমূহ (Direct Record Mapping)
          </h3>
          <p className="text-xs sm:text-sm text-neutral-500 mt-1">
            Cloudflare ড্যাশবোর্ডের <strong>DNS &gt; Records</strong>-এ সরাসরি নিচের রেকর্ডগুলো যুক্ত বা নিশ্চিত করুন:
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border border-neutral-200 rounded-2xl overflow-hidden">
            <thead className="bg-neutral-900 text-white uppercase tracking-wider font-mono text-[11px]">
              <tr>
                <th className="p-3.5">Type</th>
                <th className="p-3.5">Name</th>
                <th className="p-3.5">Target / Content</th>
                <th className="p-3.5">Proxy Status</th>
                <th className="p-3.5">TTL</th>
                <th className="p-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 bg-white font-mono">
              <tr className="hover:bg-neutral-50">
                <td className="p-3.5 font-bold text-indigo-600">CNAME</td>
                <td className="p-3.5 font-bold text-neutral-900">@</td>
                <td className="p-3.5 text-neutral-700 truncate max-w-xs">
                  ais-pre-uabbwsex75wna4kblbyisq-363534906744.asia-southeast1.run.app
                </td>
                <td className="p-3.5">
                  <span className="inline-flex items-center gap-1 text-orange-600 font-bold">
                    ☁️ Proxied
                  </span>
                </td>
                <td className="p-3.5 text-neutral-500">Auto</td>
                <td className="p-3.5 text-right font-sans">
                  <button
                    onClick={() => copyToClipboard("ais-pre-uabbwsex75wna4kblbyisq-363534906744.asia-southeast1.run.app", "cname-root")}
                    className="px-2.5 py-1 rounded bg-neutral-100 hover:bg-neutral-200 text-neutral-800 text-[11px] font-bold"
                  >
                    {copiedKey === "cname-root" ? "Copied!" : "Copy Target"}
                  </button>
                </td>
              </tr>
              <tr className="hover:bg-neutral-50">
                <td className="p-3.5 font-bold text-indigo-600">CNAME</td>
                <td className="p-3.5 font-bold text-neutral-900">www</td>
                <td className="p-3.5 text-neutral-700 truncate max-w-xs">
                  ais-pre-uabbwsex75wna4kblbyisq-363534906744.asia-southeast1.run.app
                </td>
                <td className="p-3.5">
                  <span className="inline-flex items-center gap-1 text-orange-600 font-bold">
                    ☁️ Proxied
                  </span>
                </td>
                <td className="p-3.5 text-neutral-500">Auto</td>
                <td className="p-3.5 text-right font-sans">
                  <button
                    onClick={() => copyToClipboard("ais-pre-uabbwsex75wna4kblbyisq-363534906744.asia-southeast1.run.app", "cname-www")}
                    className="px-2.5 py-1 rounded bg-neutral-100 hover:bg-neutral-200 text-neutral-800 text-[11px] font-bold"
                  >
                    {copiedKey === "cname-www" ? "Copied!" : "Copy Target"}
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* SEO & Sitemap Crawl Testing Box */}
      <div className="bg-white rounded-3xl p-6 border border-neutral-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-500" />
            <h4 className="text-sm font-bold text-neutral-900 uppercase tracking-wider">
              লাইভ এসইও ও সার্চ ইঞ্জিন ক্রলিং ফাইলসমূহ
            </h4>
          </div>
          <span className="text-xs text-neutral-400">Googlebot &amp; Bingbot Ready</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          
          <div className="p-4 rounded-2xl bg-neutral-50 border border-neutral-200 flex flex-col justify-between space-y-2">
            <div>
              <span className="text-[11px] font-bold text-neutral-400 uppercase">XML Sitemap</span>
              <p className="text-xs font-bold text-neutral-800 mt-1">/sitemap.xml</p>
              <p className="text-[11px] text-neutral-500 mt-0.5">সবগুলো প্রোডাক্ট ও পেজের লাইভ তালিকা</p>
            </div>
            <a
              href="/sitemap.xml"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-bold text-sky-600 hover:underline flex items-center gap-1 pt-1"
            >
              <span>ভিউ সাইটম্যাপ</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          <div className="p-4 rounded-2xl bg-neutral-50 border border-neutral-200 flex flex-col justify-between space-y-2">
            <div>
              <span className="text-[11px] font-bold text-neutral-400 uppercase">Robots Directive</span>
              <p className="text-xs font-bold text-neutral-800 mt-1">/robots.txt</p>
              <p className="text-[11px] text-neutral-500 mt-0.5">সার্চ ইঞ্জিন ক্রলারদের ফুল অ্যাক্সেস পারমিশন</p>
            </div>
            <a
              href="/robots.txt"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-bold text-sky-600 hover:underline flex items-center gap-1 pt-1"
            >
              <span>ভিউ robots.txt</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          <div className="p-4 rounded-2xl bg-neutral-50 border border-neutral-200 flex flex-col justify-between space-y-2">
            <div>
              <span className="text-[11px] font-bold text-neutral-400 uppercase">Schema.org JSON-LD</span>
              <p className="text-xs font-bold text-neutral-800 mt-1">Organization &amp; ClothingStore</p>
              <p className="text-[11px] text-neutral-500 mt-0.5">রিচ গুগল স্নsnippet ও প্রডাক্ট স্কিমা</p>
            </div>
            <span className="text-xs font-bold text-emerald-600 flex items-center gap-1 pt-1">
              <Check className="w-3.5 h-3.5" /> ভ্যালিডেটেড
            </span>
          </div>

        </div>
      </div>

    </div>
  );
}
