import React, { useState, useRef, useEffect } from "react";
import { Send, Bot, User, Mic, X, Camera, Loader2, Volume2, VolumeX, ArrowRight, Ruler } from "lucide-react";
import LiveAgent from "./LiveAgent";
import SmartImage from "./SmartImage";
import { useShop } from "../context/ShopContext";
import { useLaisa } from "../context/LaisaContext";

const GARMENTS = [
  "Premium Men's Chino Pants - Khaki",
  "Men's Slim Fit Jeans - Dark Blue",
  "Classic White T-Shirt",
  "Graphic Printed T-Shirt",
  "Trendy Women's Denim - Light Blue",
  "Elegant Women's Top - Floral",
  "Kids Comfort Cotton Wear - Yellow",
  "Kids Party Wear Dress - Pink"
];

const getNaturalGreeting = () => {
  return `আসসালামু আলাইকুম! স্বপ্নকুঠির ও রেডবার্ড ইন্টারন্যাশনালে আপনাকে স্বাগতম। আমি লাইসা—আপনার পার্সোনাল ফ্যাশন স্টাইলিস্ট।

আমাদের প্রতিষ্ঠান মূলত 'রেডবার্ড ইন্টারন্যাশনাল' (Redbird International)-এর একটি বিশেষায়িত শাখা, যা একটি আন্তর্জাতিক পোশাক রপ্তানিকারক প্রতিষ্ঠান। আমাদের ওনার সুমন হোসাইন (Sumon Hossain), যাঁর হোম ডিস্ট্রিক্ট ফরিদপুর, তিনি একজন এআই ও সফটওয়্যার এক্সপার্ট।

আমাদের প্রাতিষ্ঠানিক তথ্য ও ওনারের ডিজিটাল বিজনেস কার্ড দেখতে ভিজিট করতে পারেন www.redbird-international.com। আজ আপনার কোন পোশাক বা সাইজের ব্যাপারে সহায়তা করতে পারি?`;
};

interface MessageItem {
  role: "user" | "bot";
  text: string;
  image?: string;
  isTrial?: boolean;
  suggestedProductIds?: number[];
}

export default function FloatingAgent() {
  const { products, setSelectedProduct, openSizeGuide } = useShop();
  const laisaVoice = useLaisa();
  const [isOpen, setIsOpen] = useState(false);
  const [sidebarMode, setSidebarMode] = useState<"chat" | "live">("chat");
  const [messages, setMessages] = useState<MessageItem[]>([
    {
      role: "bot",
      text: getNaturalGreeting(),
      suggestedProductIds: [1, 2, 9]
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [selectedGarment] = useState<string>(GARMENTS[0]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [isListeningText, setIsListeningText] = useState(false);
  const recognitionRef = useRef<any>(null);

  const quickChips = [
    "অফিসের জন্য মানানসই কিছু দেখান",
    "আমার কোন সাইজটি পারফেক্ট হবে?",
    "১০০% সুতি কম্বড টি-শার্ট",
    "ক্যাশ অন ডেলিভারির নিয়ম"
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  useEffect(() => {
    if ("webkitSpeechRecognition" in window || "SpeechRecognition" in window) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = "bn-BD";

      recognitionRef.current.onresult = (event: any) => {
        let finalTranscript = "";
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          }
        }
        if (finalTranscript) {
          setInput(prev => prev + (prev ? " " : "") + finalTranscript);
        }
      };

      recognitionRef.current.onerror = () => setIsListeningText(false);
      recognitionRef.current.onend = () => setIsListeningText(false);
    }
  }, []);

  const toggleVoiceTyping = () => {
    if (!recognitionRef.current) return;
    if (isListeningText) {
      recognitionRef.current.stop();
      setIsListeningText(false);
    } else {
      try {
        recognitionRef.current.start();
        setIsListeningText(true);
      } catch (e) {
        console.error(e);
      }
    }
  };

  const handleSend = async (customText?: string) => {
    const textToSend = (customText || input).trim();
    if (!textToSend && !selectedFile) return;

    setIsLoading(true);

    if (selectedFile) {
      const userMsg = `আমি "${selectedGarment}" ট্রায়াল দেখতে চাই।`;
      const currentPreview = previewUrl!;
      setMessages(prev => [...prev, { role: "user", text: userMsg, image: currentPreview }]);

      const fileToSend = selectedFile;
      const garmentToSend = selectedGarment;

      setInput("");
      setSelectedFile(null);
      setPreviewUrl(null);

      try {
        const formData = new FormData();
        formData.append("image", fileToSend);
        formData.append("garment", garmentToSend);

        const response = await fetch("/api/virtual-trial", {
          method: "POST",
          body: formData,
        });

        const data = await response.json();
        const feedback = data.feedback || "এই নিন আপনার ভার্চুয়াল ট্রায়াল আউটপুট!";
        setMessages(prev => [...prev, {
          role: "bot",
          text: feedback,
          image: data.image,
          isTrial: true,
          suggestedProductIds: [1, 2]
        }]);
        laisaVoice.speakText(feedback);
      } catch {
        const errorMsg = "দুঃখিত, ট্রায়াল প্রসেসিংয়ে সামান্য সমস্যা হয়েছে। আবার চেষ্টা করুন।";
        setMessages(prev => [...prev, { role: "bot", text: errorMsg }]);
        laisaVoice.speakText(errorMsg);
      }
    } else {
      const userMsg = textToSend;
      setMessages(prev => [...prev, { role: "user", text: userMsg }]);
      setInput("");

      try {
        const response = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            history: messages,
            message: userMsg
          }),
        });

        const data = await response.json();
        const botReply = data.message || "ধন্যবাদ! আমি সাহায্য করতে প্রস্তুত।";

        let suggestedIds: number[] = data.suggestedProductIds || [];
        if (!suggestedIds.length) {
          const lower = userMsg.toLowerCase();
          if (lower.includes("চিনো") || lower.includes("pant")) suggestedIds = [1];
          else if (lower.includes("জিন্স") || lower.includes("denim")) suggestedIds = [3, 6];
          else if (lower.includes("টি-শার্ট") || lower.includes("shirt")) suggestedIds = [2, 7];
          else if (lower.includes("পাঞ্জাবি") || lower.includes("panjabi")) suggestedIds = [9, 10];
        }

        setMessages(prev => [...prev, {
          role: "bot",
          text: botReply,
          suggestedProductIds: suggestedIds.length > 0 ? suggestedIds : undefined
        }]);
        laisaVoice.speakText(botReply);
      } catch {
        const errorMsg = "ধন্যবাদ! আমাদের এক্সপোর্ট কালেকশনের প্রিমিয়াম চিনো প্যান্ট ও সুতির পাঞ্জাবি এখন স্টকে রয়েছে।";
        setMessages(prev => [...prev, { role: "bot", text: errorMsg, suggestedProductIds: [1, 9] }]);
        laisaVoice.speakText(errorMsg);
      }
    }

    setIsLoading(false);
  };

  useEffect(() => {
    const handleExternalAsk = (e: any) => {
      const { query } = e.detail;
      setIsOpen(true);
      handleSend(query);
    };

    window.addEventListener("laisa:ask", handleExternalAsk);
    return () => window.removeEventListener("laisa:ask", handleExternalAsk);
  }, [messages]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setSidebarMode("chat");
    }
  };

  return (
    <>
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-50 px-5 py-3 bg-gradient-to-r from-rose-600 via-red-600 to-amber-600 hover:opacity-95 text-white rounded-full shadow-2xl shadow-rose-950/60 border border-white/20 flex items-center gap-2.5 transition-all cursor-pointer active:scale-95"
          aria-label="Open AI Assistant"
        >
          <Bot className="w-4 h-4 text-amber-200" />
          <span className="text-xs font-semibold">লাইসা স্টাইলিস্ট</span>
        </button>
      )}

      <div
        className={`fixed bottom-6 right-6 z-50 w-[92vw] max-w-[400px] h-[78vh] max-h-[610px] bg-[#0D0F16] rounded-2xl shadow-2xl border border-white/15 flex flex-col overflow-hidden transition-all duration-300 origin-bottom-right ${
          isOpen ? "scale-100 opacity-100" : "scale-95 opacity-0 pointer-events-none"
        }`}
      >
        {/* Header */}
        <div className="p-4 border-b border-white/10 bg-[#121520] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-rose-600 to-amber-500 text-white flex items-center justify-center font-bold">
              <Bot className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-semibold text-white text-sm">
                লাইসা (Laisa)
              </h2>
              <span className="text-[11px] text-amber-400 block">
                পার্সোনাল ফ্যাশন স্টাইলিস্ট · Redbird
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => laisaVoice.toggleMute()}
              className="p-1.5 rounded-md text-zinc-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              title={!laisaVoice.isMuted ? "সাউন্ড বন্ধ করুন" : "সাউন্ড চালু করুন"}
            >
              {!laisaVoice.isMuted ? <Volume2 className="w-4 h-4 text-emerald-400" /> : <VolumeX className="w-4 h-4 text-zinc-500" />}
            </button>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="p-1.5 rounded-md text-zinc-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Mode Selector */}
        <div className="px-4 py-2 border-b border-white/10 bg-[#0A0C12] flex gap-1.5">
          <button
            type="button"
            onClick={() => setSidebarMode("chat")}
            className={`flex-1 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
              sidebarMode === "chat"
                ? "bg-gradient-to-r from-rose-600 to-amber-600 text-white font-semibold"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            চ্যাট ও পরামর্শ
          </button>
          <button
            type="button"
            onClick={() => setSidebarMode("live")}
            className={`flex-1 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
              sidebarMode === "live"
                ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-semibold"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            লাইভ ভয়েস
          </button>
        </div>

        {sidebarMode === "live" ? (
          <div className="flex-1 overflow-y-auto flex flex-col p-4 bg-[#0B0D14]">
            <LiveAgent role="customer" />
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar bg-[#090B10]">
              {messages.map((msg, i) => (
                <div key={i} className={`flex gap-2.5 ${msg.role === "user" ? "flex-row-reverse" : "flex-row"}`}>
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 text-xs ${
                    msg.role === "user"
                      ? "bg-rose-600 text-white"
                      : "bg-[#191D2B] text-amber-400 border border-white/10"
                  }`}>
                    {msg.role === "user" ? <User className="w-3 h-3" /> : <Bot className="w-3 h-3" />}
                  </div>

                  <div className={`max-w-[85%] rounded-xl p-3 text-xs leading-relaxed space-y-2 ${
                    msg.role === "user"
                      ? "bg-gradient-to-r from-rose-600 to-amber-600 text-white"
                      : "bg-[#131622] text-zinc-200 border border-white/10"
                  }`}>
                    {msg.image && (
                      <div className="rounded-lg overflow-hidden border border-white/10">
                        <SmartImage src={msg.image} alt="Upload" className="w-full h-auto object-cover max-h-[180px]" />
                      </div>
                    )}
                    <p className="whitespace-pre-wrap">{msg.text}</p>

                    {msg.role === "bot" && (msg.text.includes("সাইজ") || msg.text.includes("মাপ")) && (
                      <button
                        type="button"
                        onClick={() => openSizeGuide()}
                        className="inline-flex items-center gap-1 text-xs font-medium text-amber-400 hover:text-amber-300 hover:underline pt-1 cursor-pointer"
                      >
                        <Ruler className="w-3.5 h-3.5" />
                        <span>সাইজ গাইড ও মাপের চার্ট দেখুন</span>
                      </button>
                    )}

                    {msg.suggestedProductIds && msg.suggestedProductIds.length > 0 && (
                      <div className="pt-2 border-t border-white/10 space-y-1.5">
                        <p className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">সুপারিশকৃত পোশাক:</p>
                        <div className="space-y-1.5">
                          {msg.suggestedProductIds.map(id => {
                            const prod = products.find(p => p.id === id);
                            if (!prod) return null;
                            return (
                              <button
                                type="button"
                                key={id}
                                onClick={() => setSelectedProduct(prod)}
                                className="w-full flex items-center gap-2 p-1.5 rounded-lg bg-[#1A1E2E] hover:bg-[#23283C] border border-white/10 transition-colors text-left cursor-pointer"
                              >
                                <SmartImage src={prod.image} alt={prod.title} className="w-8 h-8 rounded object-cover shrink-0" />
                                <div className="flex-1 min-w-0">
                                  <p className="text-xs font-medium text-white truncate">{prod.title}</p>
                                  <p className="text-[11px] font-semibold text-amber-400 font-mono">{prod.price}</p>
                                </div>
                                <ArrowRight className="w-3 h-3 text-zinc-400" />
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {isLoading && (
                <div className="flex gap-2 items-center text-xs text-zinc-400 italic p-2">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-400" />
                  <span>লাইসা লিখছেন...</span>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick Prompt Chips */}
            <div className="px-3 py-2 bg-[#0E1118] flex items-center gap-1.5 overflow-x-auto no-scrollbar border-t border-white/10">
              {quickChips.map((chip, idx) => (
                <button
                  type="button"
                  key={idx}
                  onClick={() => handleSend(chip)}
                  className="shrink-0 text-[11px] px-2.5 py-1 rounded-md bg-[#181B27] hover:bg-[#232838] text-zinc-300 hover:text-white border border-white/[0.06] transition-colors cursor-pointer"
                >
                  {chip}
                </button>
              ))}
            </div>

            {/* Input Form */}
            <div className="p-3 bg-[#10131C] border-t border-white/10 shrink-0">
              {previewUrl && (
                <div className="mb-2 p-2 bg-[#181B27] rounded-lg border border-white/10 relative flex items-center gap-2">
                  <img src={previewUrl} alt="Preview" className="w-10 h-10 rounded object-cover" />
                  <span className="text-xs text-zinc-200 truncate flex-1">{selectedGarment}</span>
                  <button
                    type="button"
                    onClick={() => { setPreviewUrl(null); setSelectedFile(null); }}
                    className="p-1 text-zinc-400 hover:text-white cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              )}

              <form onSubmit={(e) => { e.preventDefault(); handleSend(); }} className="flex items-center gap-1.5 bg-[#171A26] rounded-lg p-1 border border-white/10">
                <input
                  type="file"
                  accept="image/*"
                  ref={fileInputRef}
                  onChange={handleImageUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="p-1.5 text-zinc-400 hover:text-white rounded-md transition-colors cursor-pointer"
                  title="ছবি আপলোড করুন"
                >
                  <Camera className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={toggleVoiceTyping}
                  className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                    isListeningText ? "bg-rose-600 text-white" : "text-zinc-400 hover:text-white"
                  }`}
                  title="ভয়েস টাইপিং"
                >
                  <Mic className="w-4 h-4" />
                </button>

                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={isListeningText ? "শুনছি, বলুন..." : "লাইসাকে প্রশ্ন করুন..."}
                  disabled={isLoading}
                  className="flex-1 bg-transparent px-2 text-xs outline-none text-white placeholder:text-zinc-500"
                />

                <button
                  type="submit"
                  disabled={(!input.trim() && !selectedFile) || isLoading}
                  className="p-1.5 bg-gradient-to-r from-rose-600 to-amber-600 text-white rounded-md hover:opacity-95 disabled:opacity-40 transition-opacity cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>
          </>
        )}
      </div>
    </>
  );
}
