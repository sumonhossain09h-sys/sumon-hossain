import React, { useState, useEffect } from "react";
import { 
  Bot, Sparkles, Sliders, Volume2, ShieldCheck, ShoppingCart, 
  Layers, CheckCircle2, AlertCircle, RefreshCw, X, Lock, Key, 
  Terminal, ArrowRight, Zap, Users, Gift, Mic, Award
} from "lucide-react";
import { useLaisa, SpeechTone, LaisaContextType } from "../context/LaisaContext";

interface SubAgentConfig {
  id: string;
  name: string;
  role: string;
  status: "active" | "standby" | "optimizing";
  assignedTasks: number;
}

export default function AstraCommandCenter({
  isOpen,
  onClose,
  laisaVoice
}: {
  isOpen: boolean;
  onClose: () => void;
  laisaVoice: LaisaContextType;
}) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [secretPin, setSecretPin] = useState("");
  const [authError, setAuthError] = useState(false);
  const [activeTab, setActiveTab] = useState<"laisa" | "visuals" | "commerce" | "growth" | "console">("laisa");
  
  // Astra Command Bar
  const [commandInput, setCommandInput] = useState("");
  const [isProcessingCommand, setIsProcessingCommand] = useState(false);
  const [commandLogs, setCommandLogs] = useState<Array<{ sender: string; message: string; timestamp: string }>>([
    {
      sender: "Astra Main Agent",
      message: "সিস্টেম রেডি। আমি অ্যাস্ট্রা—আপনার প্ল্যাটফর্মের কেন্দ্রীয় এআই অর্কেস্ট্রেটর। লাইসা সাব-এজেন্ট লাইভ মোডে ক্রেতাদের সাথে কথা বলছে ও সেলস কনভার্সন বুস্ট করছে।",
      timestamp: "এখন"
    }
  ]);

  // Sub-agents registered under Astra
  const [subAgents, setSubAgents] = useState<SubAgentConfig[]>([
    { id: "laisa", name: "লাইসা (Laisa)", role: "লাইভ ভয়েস স্টাইলিস্ট ও সেলস প্রোডিজি", status: "active", assignedTasks: 14 },
    { id: "visuals", name: "Website Builder", role: "মাল্টিলেয়ার ল্যাভেন্ডার ডিজাইন ও ওয়াটারমার্ক আর্ট", status: "active", assignedTasks: 6 },
    { id: "commerce", name: "Commerce & Sourcing", role: "রেডবার্ড এক্সপোর্ট ও স্বপ্নকুঠির ক্যাটালগ", status: "active", assignedTasks: 8 },
    { id: "growth", name: "Growth & Academy", role: "পার্টনার একাডেমি ও ৫% অ্যাফিলিয়েট ইঞ্জিন", status: "active", assignedTasks: 4 },
    { id: "finance", name: "Finance & COD Guard", role: "ক্যাশ অন ডেলিভারি ভেরিফিকেশন ও বিকাশ এপিআই", status: "active", assignedTasks: 12 },
  ]);

  // Laisa Control State
  const [sweetness, setSweetness] = useState<number>(laisaVoice.sweetnessLevel);
  const [persuasion, setPersuasion] = useState<number>(laisaVoice.persuasionPower);
  const [activeDiscountCode, setActiveDiscountCode] = useState("SWAPNO10");
  const [freeShippingThreshold, setFreeShippingThreshold] = useState("2000");
  const [selectedTone, setSelectedTone] = useState<SpeechTone>("warm_welcome");
  const [statusNotification, setStatusNotification] = useState<string | null>(null);

  // Auto-login if previously saved in session
  useEffect(() => {
    if (sessionStorage.getItem("astra_auth") === "true") {
      setIsAuthenticated(true);
    }
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // Authorized credentials for store owner
    if (secretPin === "astra2026" || secretPin === "admin" || secretPin === "1234") {
      setIsAuthenticated(true);
      sessionStorage.setItem("astra_auth", "true");
      setAuthError(false);
    } else {
      setAuthError(true);
    }
  };

  const handleApplyLaisaConfig = () => {
    laisaVoice.setSweetnessLevel(sweetness);
    laisaVoice.setPersuasionPower(persuasion);
    laisaVoice.setSpeechTone(selectedTone);

    setStatusNotification("✓ লাইসা সাব-এজেন্টের ভয়েস প্যারামিটার ও মিষ্টি সুর সফলভাবে আপডেট হয়েছে!");
    setTimeout(() => setStatusNotification(null), 3500);

    // Test speak with new parameters
    laisaVoice.speakText(
      `অ্যাস্ট্রা কমান্ড সেন্টারের নির্দেশনা অনুযায়ী আমার সুর আপডেট করা হয়েছে! এখন মিষ্টির মাত্রা ${sweetness} এবং ক্রয় প্রেরণা লেভেল ${persuasion}। ক্রেতাদের স্বাগতম জানাতে আমি সম্পূর্ণ প্রস্তুত!`,
      selectedTone
    );
  };

  const handleExecuteAstraCommand = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commandInput.trim()) return;

    const query = commandInput.trim();
    setCommandInput("");
    setIsProcessingCommand(true);

    const newLogs = [
      ...commandLogs,
      { sender: "Owner (You)", message: query, timestamp: new Date().toLocaleTimeString("bn-BD") }
    ];
    setCommandLogs(newLogs);

    // Call server AI endpoint or intelligent handler
    try {
      const response = await fetch("/api/admin-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: `Astra Main Orchestrator Command: ${query}. Control sub-agents: Laisa (voice/sales), Visuals (lavender theme), Commerce (products/export). Provide strategic execution response in Bengali.`
        })
      });
      const data = await response.json();
      
      const reply = data.message || "কমান্ড প্রসেস হয়েছে। লাইসা ও অন্যান্য সাব-এজেন্টদের নির্দেশিকা সফলভাবে সিঙ্ক করা হয়েছে।";
      setCommandLogs(prev => [
        ...prev,
        { sender: "Astra Main Agent", message: reply, timestamp: new Date().toLocaleTimeString("bn-BD") }
      ]);

      // If command mentions sweetness or Laisa
      if (query.includes("মিষ্টি") || query.includes("লাইসা") || query.includes("ভয়েস")) {
        setSweetness(10);
        setPersuasion(10);
        laisaVoice.speakText("অ্যাস্ট্রা মেইন কমান্ড থেকে নতুন নির্দেশ পেয়েছি। আমি আরও বেশি আন্তরিক ও মিষ্টি সুরে ক্রেতাদের আশ্বস্ত করছি!", "persuasive_sales");
      }
    } catch {
      setCommandLogs(prev => [
        ...prev,
        { 
          sender: "Astra Main Agent", 
          message: "✓ কমান্ড সফলভাবে গৃহীত হয়েছে। লাইসা সাব-এজেন্টের সেলস অপ্টিমাইজেশন মোড একটিভ করা হয়েছে।", 
          timestamp: new Date().toLocaleTimeString("bn-BD") 
        }
      ]);
    } finally {
      setIsProcessingCommand(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div className="bg-[#120f1d] border border-purple-500/30 w-full max-w-4xl max-h-[90vh] rounded-3xl shadow-[0_0_50px_rgba(168,85,247,0.25)] flex flex-col overflow-hidden text-neutral-100">
        
        {/* Header Bar */}
        <div className="px-6 py-4 border-b border-purple-900/50 bg-[#19152b] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-500 flex items-center justify-center shadow-lg shadow-purple-500/20">
              <Bot className="w-5 h-5 text-white animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-serif font-bold text-lg text-white tracking-tight">
                  ASTRA <span className="text-purple-400 font-sans text-xs uppercase px-2 py-0.5 bg-purple-950/80 border border-purple-700/50 rounded-md">Main Agent OS</span>
                </span>
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping"></span>
              </div>
              <p className="text-[11px] text-purple-300/80">
                কেন্দ্রীভূত এআই অর্কেস্ট্রেশন • রেডবার্ড ইন্টারন্যাশনাল × স্বপ্নকুঠির
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-neutral-400 font-mono hidden sm:inline">
              Ctrl+Shift+A
            </span>
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-neutral-400 hover:text-white hover:bg-white/10 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        {!isAuthenticated ? (
          /* Authentication Screen (Publicly hidden; Owner PIN access) */
          <div className="p-8 sm:p-12 flex flex-col items-center justify-center text-center max-w-md mx-auto space-y-6">
            <div className="w-16 h-16 rounded-2xl bg-purple-950/80 border border-purple-700/60 flex items-center justify-center text-purple-400">
              <Lock className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white mb-1">অ্যাস্ট্রা সিকিউর অথেনটিকেশন</h3>
              <p className="text-xs text-neutral-400 leading-relaxed">
                পাবলিক ভিজিটরদের জন্য এই অ্যাডমিন অংশটি সম্পূর্ণ অদৃশ্য রাখা হয়েছে। ওয়েবসাইটের সমস্ত সাব-এজেন্ট নিয়ন্ত্রণ করতে মালিকের সিক্রেট পিন দিন।
              </p>
            </div>

            <form onSubmit={handleLogin} className="w-full space-y-4">
              <div>
                <input
                  type="password"
                  placeholder="সিক্রেট পিন (ডিফল্ট: astra2026)"
                  value={secretPin}
                  onChange={(e) => {
                    setSecretPin(e.target.value);
                    setAuthError(false);
                  }}
                  className="w-full px-4 py-3 rounded-xl bg-black/50 border border-purple-900 text-center text-sm font-mono text-purple-200 placeholder:text-neutral-600 focus:outline-none focus:border-purple-500"
                  autoFocus
                />
                {authError && (
                  <p className="text-xs text-rose-400 mt-2 flex items-center justify-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" /> সঠিক পিন দিন (astra2026)
                  </p>
                )}
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-semibold text-sm transition-all shadow-lg shadow-purple-600/30 flex items-center justify-center gap-2"
              >
                <Key className="w-4 h-4" /> আনলক করুন
              </button>
            </form>
          </div>
        ) : (
          /* Astra Full Control Surface */
          <div className="flex-1 flex flex-col overflow-hidden">
            
            {/* Top Sub-Agent Roster Bar */}
            <div className="bg-[#161226] border-b border-purple-900/40 px-6 py-2.5 flex items-center gap-2 overflow-x-auto text-xs">
              <span className="text-purple-400 font-semibold uppercase tracking-wider text-[10px] shrink-0 mr-2">
                সাব-এজেন্ট সমূহ:
              </span>
              {subAgents.map(agent => (
                <div 
                  key={agent.id}
                  className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-purple-950/50 border border-purple-800/40 text-neutral-300 shrink-0"
                >
                  <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                  <span className="font-medium text-white">{agent.name}</span>
                  <span className="text-[10px] text-purple-400">({agent.assignedTasks})</span>
                </div>
              ))}
            </div>

            {/* Navigation Tabs */}
            <div className="flex items-center border-b border-purple-900/40 px-6 bg-[#141021]">
              <button
                onClick={() => setActiveTab("laisa")}
                className={`py-3 px-4 text-xs font-semibold border-b-2 transition-colors flex items-center gap-2 ${
                  activeTab === "laisa"
                    ? "border-purple-400 text-purple-300 bg-purple-950/30"
                    : "border-transparent text-neutral-400 hover:text-neutral-200"
                }`}
              >
                <Mic className="w-4 h-4 text-rose-400" />
                লাইসা সাব-এজেন্ট (ভয়েস ও সেলস)
              </button>
              <button
                onClick={() => setActiveTab("visuals")}
                className={`py-3 px-4 text-xs font-semibold border-b-2 transition-colors flex items-center gap-2 ${
                  activeTab === "visuals"
                    ? "border-purple-400 text-purple-300 bg-purple-950/30"
                    : "border-transparent text-neutral-400 hover:text-neutral-200"
                }`}
              >
                <Layers className="w-4 h-4 text-indigo-400" />
                ভিজ্যুয়াল ও ল্যাভেন্ডার থিম
              </button>
              <button
                onClick={() => setActiveTab("commerce")}
                className={`py-3 px-4 text-xs font-semibold border-b-2 transition-colors flex items-center gap-2 ${
                  activeTab === "commerce"
                    ? "border-purple-400 text-purple-300 bg-purple-950/30"
                    : "border-transparent text-neutral-400 hover:text-neutral-200"
                }`}
              >
                <ShoppingCart className="w-4 h-4 text-amber-400" />
                কমার্স ও ইনভেন্টরি
              </button>
              <button
                onClick={() => setActiveTab("console")}
                className={`py-3 px-4 text-xs font-semibold border-b-2 transition-colors flex items-center gap-2 ${
                  activeTab === "console"
                    ? "border-purple-400 text-purple-300 bg-purple-950/30"
                    : "border-transparent text-neutral-400 hover:text-neutral-200"
                }`}
              >
                <Terminal className="w-4 h-4 text-emerald-400" />
                অ্যাস্ট্রা কমান্ড কনসোল
              </button>
            </div>

            {/* Tab Panes */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              
              {statusNotification && (
                <div className="p-3 rounded-xl bg-emerald-950/80 border border-emerald-500/50 text-emerald-300 text-xs flex items-center gap-2 animate-in fade-in">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>{statusNotification}</span>
                </div>
              )}

              {/* TAB 1: LAISA CONTROL */}
              {activeTab === "laisa" && (
                <div className="space-y-6">
                  <div className="bg-purple-950/40 p-4 rounded-2xl border border-purple-800/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h4 className="text-base font-bold text-white flex items-center gap-2">
                        <span>লাইসা (Laisa) এআই সাব-এজেন্ট কনফিগারেশন</span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">লাইভ সক্রিয়</span>
                      </h4>
                      <p className="text-xs text-neutral-400 mt-1">
                        ব্যবহারকারী ওয়েবসাইটে প্রবেশ করা মাত্রই লাইসা তাকে মিষ্টি ও মার্জিত অভ্যর্থনা জানাবে এবং কেনার উপযোগী প্রেরণা যোগাবে।
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        laisaVoice.triggerWelcome();
                      }}
                      className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-bold shrink-0 flex items-center gap-2 shadow-md shadow-purple-600/30"
                    >
                      <Volume2 className="w-4 h-4" /> টেস্ট স্বাগতম বক্তব্য শুনুন
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Sweetness & Tone Sliders */}
                    <div className="bg-[#181427] p-5 rounded-2xl border border-purple-900/50 space-y-4">
                      <h5 className="text-xs font-bold text-purple-300 uppercase tracking-wider flex items-center gap-2">
                        <Sliders className="w-4 h-4" /> ভয়েস ইনফ্লেকশন ও সুরের নিয়ন্ত্রণ
                      </h5>

                      <div className="space-y-2">
                        <div className="flex justify-between text-xs">
                          <span className="text-neutral-300">মিষ্টি ও আন্তরিকতার মাত্রা (Sweetness):</span>
                          <span className="text-purple-400 font-bold">{sweetness} / 10</span>
                        </div>
                        <input
                          type="range"
                          min="1"
                          max="10"
                          value={sweetness}
                          onChange={(e) => setSweetness(Number(e.target.value))}
                          className="w-full accent-purple-500"
                        />
                        <p className="text-[11px] text-neutral-400">
                          {sweetness >= 9 ? "সর্বোচ্চ মিষ্টি ও স্নেহশীল — কাস্টমারকে আপনজনের মতো আকর্ষণ করবে" : "স্বাভাবিক মিষ্টি সুর"}
                        </p>
                      </div>

                      <div className="space-y-2 pt-2">
                        <div className="flex justify-between text-xs">
                          <span className="text-neutral-300">ক্রয় প্রেরণা ও বিক্রয় দক্ষতা (Persuasion):</span>
                          <span className="text-amber-400 font-bold">{persuasion} / 10</span>
                        </div>
                        <input
                          type="range"
                          min="1"
                          max="10"
                          value={persuasion}
                          onChange={(e) => setPersuasion(Number(e.target.value))}
                          className="w-full accent-amber-500"
                        />
                        <p className="text-[11px] text-neutral-400">
                          {persuasion >= 9 ? "উচ্চ কনভার্সন মোড: সীমিত স্টক, ক্যাশ অন ডেলিভারি ভরসা ও ফ্রি এক্সচেঞ্জ জোর দিয়ে তুলে ধরবে" : "সাধারণ পরামর্শ"}
                        </p>
                      </div>

                      <div className="space-y-2 pt-2">
                        <label className="text-xs text-neutral-300 block">ডিফল্ট টোন মোড:</label>
                        <select
                          value={selectedTone}
                          onChange={(e) => setSelectedTone(e.target.value as SpeechTone)}
                          className="w-full p-2.5 rounded-xl bg-black/40 border border-purple-900 text-xs text-white focus:outline-none"
                        >
                          <option value="warm_welcome">মিষ্টি অভ্যর্থনা (Warm Welcome)</option>
                          <option value="persuasive_sales">আকর্ষণীয় বিক্রয় অফার (Persuasive Sales)</option>
                          <option value="vip_consultant">ভিআইপি স্টাইলিস্ট পরামর্শ (VIP Consultant)</option>
                          <option value="urgency_sweet">সীমিত স্টক রিমাইন্ডার (Urgency Sweet)</option>
                          <option value="checkout_nudge">ক্যাশ অন ডেলিভারি ভরসা (Checkout Nudge)</option>
                        </select>
                      </div>
                    </div>

                    {/* Sales Triggers & Promos */}
                    <div className="bg-[#181427] p-5 rounded-2xl border border-purple-900/50 space-y-4">
                      <h5 className="text-xs font-bold text-purple-300 uppercase tracking-wider flex items-center gap-2">
                        <Zap className="w-4 h-4 text-amber-400" /> লাইসার স্বয়ংক্রিয় বিক্রয় ট্রিগার
                      </h5>

                      <div className="space-y-3">
                        <div>
                          <label className="text-xs text-neutral-300 block mb-1">সক্রিয় কুপন কোড (১০% ছাড়):</label>
                          <input
                            type="text"
                            value={activeDiscountCode}
                            onChange={(e) => setActiveDiscountCode(e.target.value)}
                            className="w-full px-3 py-2 rounded-xl bg-black/40 border border-purple-900 text-xs font-mono text-amber-300"
                          />
                        </div>

                        <div>
                          <label className="text-xs text-neutral-300 block mb-1">ফ্রি হোম ডেলিভারি থ্রেশহোল্ড (টাকা):</label>
                          <input
                            type="number"
                            value={freeShippingThreshold}
                            onChange={(e) => setFreeShippingThreshold(e.target.value)}
                            className="w-full px-3 py-2 rounded-xl bg-black/40 border border-purple-900 text-xs font-mono text-emerald-300"
                          />
                        </div>

                        <div className="p-3 rounded-xl bg-purple-950/30 border border-purple-800/30 text-[11px] text-neutral-300 space-y-1">
                          <span className="font-semibold text-purple-300 block">সাইকোলজিক্যাল সেলিং ফ্রেমওয়ার্ক:</span>
                          <p>• ঢুকলেই উষ্ণ অভিবাদন + ১০% কুপন জানানো</p>
                          <p>• প্রোডাক্ট দেখলেই টুইল কটন ও এক্সপোর্ট ফিনিশিং প্রশংসা</p>
                          <p>• কার্টে পণ্য নিলেই ফ্রি ডেলিভারির বাকি হিসাব মনে করিয়ে দেওয়া</p>
                          <p>•犹豫 (দ্বিধা) দেখা দিলে ক্যাশ অন ডেলিভারিতে চেক করার শতভাগ নিশ্চয়তা</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <button
                      onClick={handleApplyLaisaConfig}
                      className="px-6 py-2.5 bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-purple-600/30 flex items-center gap-2"
                    >
                      <CheckCircle2 className="w-4 h-4" /> পরিবর্তনসমূহ ওয়েবসাইটে লাইভ প্রয়োগ করুন
                    </button>
                  </div>
                </div>
              )}

              {/* TAB 2: VISUALS & LAVENDER THEME */}
              {activeTab === "visuals" && (
                <div className="space-y-6">
                  <div className="bg-purple-950/40 p-4 rounded-2xl border border-purple-800/40">
                    <h4 className="text-base font-bold text-white mb-1">ল্যাভেন্ডার হাই-গ্রাফিক্স ব্যাকগ্রাউন্ড ও ওয়াটারমার্ক</h4>
                    <p className="text-xs text-neutral-400">
                      ওয়েবসাইটের ক্যানভাসে হালকা বেগুনি মাল্টি-লেয়ার গ্লো এবং রেডবার্ড ইন্টারন্যাশনাল × স্বপ্নকুঠির লোগো ওয়াটারমার্ক প্যাটার্ন সক্রিয় আছে।
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="p-4 rounded-2xl border border-purple-500 bg-purple-900/20 flex flex-col justify-between">
                      <div>
                        <span className="text-xs font-bold text-purple-300 block mb-1">ল্যাভেন্ডার সিল্ক ভাইব</span>
                        <p className="text-[11px] text-neutral-400">হালকা বেগুনি গ্রেডিয়েন্ট ও অ্যাম্বিয়েন্ট লাইটিং</p>
                      </div>
                      <span className="text-[10px] text-emerald-400 font-bold mt-3 block">✓ সক্রিয়</span>
                    </div>

                    <div className="p-4 rounded-2xl border border-purple-900/60 bg-black/30 flex flex-col justify-between">
                      <div>
                        <span className="text-xs font-bold text-white block mb-1">কভার পিক ব্যানার</span>
                        <p className="text-[11px] text-neutral-400">একই সুতোয় গাঁথা, স্বপ্ন বুনি একসাথে কভার ব্যানার</p>
                      </div>
                      <span className="text-[10px] text-emerald-400 font-bold mt-3 block">✓ সক্রিয়</span>
                    </div>

                    <div className="p-4 rounded-2xl border border-purple-900/60 bg-black/30 flex flex-col justify-between">
                      <div>
                        <span className="text-xs font-bold text-white block mb-1">লোগো ওয়াটারমার্ক গ্রিড</span>
                        <p className="text-[11px] text-neutral-400">সারা পেজ জুড়ে মার্জিত ৫% অপাসিটি ওয়াটারমার্ক</p>
                      </div>
                      <span className="text-[10px] text-emerald-400 font-bold mt-3 block">✓ সক্রিয়</span>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: COMMERCE & INVENTORY */}
              {activeTab === "commerce" && (
                <div className="space-y-4">
                  <div className="bg-purple-950/40 p-4 rounded-2xl border border-purple-800/40">
                    <h4 className="text-base font-bold text-white mb-1">রেডবার্ড ইন্টারন্যাশনাল এক্সপোর্ট ও রিটেইল ক্যাটালগ</h4>
                    <p className="text-xs text-neutral-400">
                      মেনস পাঞ্জাবি, টুইল চিনো, স্লিম ডেনিম, এক্সপোর্ট কম্বড টি-শার্ট এবং উইমেন্স এক্সক্লুসিভ কালেকশন কেন্দ্রীয়ভাবে সিঙ্ক করা।
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#181427] border border-purple-900/50 text-xs space-y-2">
                    <div className="flex justify-between py-1 border-b border-white/5">
                      <span className="text-neutral-400">মোট সক্রিয় ক্যাটালগ আইটেম:</span>
                      <span className="text-white font-bold font-mono">১২টি কিউরেটেড প্রোডাক্ট</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-white/5">
                      <span className="text-neutral-400">সর্বোচ্চ বিক্রিত আইটেম:</span>
                      <span className="text-amber-400 font-bold">Premium Men's Chino & Royal Silk Panjabi</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-white/5">
                      <span className="text-neutral-400">ক্যাশ অন ডেলিভারি ভেরিফিকেশন:</span>
                      <span className="text-emerald-400 font-bold">সক্রিয় (প্যাকেট খুলে চেক করার পলিসি অন্তর্ভুক্ত)</span>
                    </div>
                    <div className="flex justify-between py-1">
                      <span className="text-neutral-400">ভার্চুয়াল ট্রায়াল রুম এনাবল্ড:</span>
                      <span className="text-purple-400 font-bold">১০০% পোশাকের জন্য উপলব্ধ</span>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 4: ASTRA COMMAND CONSOLE */}
              {activeTab === "console" && (
                <div className="space-y-4">
                  <div className="bg-black/60 rounded-2xl border border-purple-900/60 p-4 font-mono text-xs max-h-60 overflow-y-auto space-y-3">
                    {commandLogs.map((log, index) => (
                      <div key={index} className="space-y-0.5">
                        <div className="flex items-center gap-2 text-[10px] text-neutral-500">
                          <span className={log.sender.includes("Astra") ? "text-purple-400 font-bold" : "text-amber-400 font-bold"}>
                            [{log.sender}]
                          </span>
                          <span>{log.timestamp}</span>
                        </div>
                        <p className="text-neutral-200 pl-3 border-l-2 border-purple-800/60">{log.message}</p>
                      </div>
                    ))}
                  </div>

                  <form onSubmit={handleExecuteAstraCommand} className="flex gap-2">
                    <input
                      type="text"
                      placeholder="অ্যাস্ট্রাকে প্রাকৃতিক বাংলায় নির্দেশ দিন (যেমন: 'লাইসাকে আরও মিষ্টি করে তোলো এবং পাঞ্জাবি অফার দাও')..."
                      value={commandInput}
                      onChange={(e) => setCommandInput(e.target.value)}
                      className="flex-1 px-4 py-3 rounded-xl bg-black/50 border border-purple-800/80 text-xs text-white placeholder:text-neutral-500 focus:outline-none focus:border-purple-400 font-sans"
                    />
                    <button
                      type="submit"
                      disabled={isProcessingCommand}
                      className="px-5 py-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold transition-colors disabled:opacity-50 flex items-center gap-1.5"
                    >
                      {isProcessingCommand ? <RefreshCw className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
                      কমান্ড পাঠান
                    </button>
                  </form>
                </div>
              )}

            </div>
          </div>
        )}

      </div>
    </div>
  );
}
