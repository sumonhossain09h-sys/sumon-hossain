import React, { useState, useRef, useEffect } from "react";
import { Send, Bot, User, Sparkles, Mic, MessageSquare, X, Camera, Loader2, Volume2, VolumeX, ArrowRight, ExternalLink, Ruler } from "lucide-react";
import LiveAgent from "./LiveAgent";
import LaisaVisualizer from "./LaisaVisualizer";
import { useShop } from "../context/ShopContext";
import { Product } from "../types";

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

const getDynamicGreeting = () => {
  const hour = new Date().getHours();
  const month = new Date().getMonth();

  let timeGreetingBn = "";
  let timeGreetingEn = "";
  
  if (hour >= 5 && hour < 12) {
    timeGreetingBn = "শুভ সকাল";
    timeGreetingEn = "Good morning";
  } else if (hour >= 12 && hour < 17) {
    timeGreetingBn = "শুভ অপরাহ্ন";
    timeGreetingEn = "Good afternoon";
  } else if (hour >= 17 && hour < 20) {
    timeGreetingBn = "শুভ সন্ধ্যা";
    timeGreetingEn = "Good evening";
  } else {
    timeGreetingBn = "শুভ রাত্রি";
    timeGreetingEn = "Good night";
  }

  let seasonGreetingBn = "";
  if (month >= 2 && month <= 4) seasonGreetingBn = "গরমের এই মৌসুমে";
  else if (month >= 5 && month <= 7) seasonGreetingBn = "বৃষ্টিমুখর এই দিনে";
  else if (month >= 8 && month <= 10) seasonGreetingBn = "শরতের এই স্নিগ্ধতায়";
  else seasonGreetingBn = "শীতের এই হিমেল হাওয়ায়";

  return `আসসালামু আলাইকুম! ${timeGreetingBn}। ${seasonGreetingBn} স্বপ্ন কুঠিরে আপনাকে পেয়ে সত্যি খুব আনন্দ লাগছে। আমি লাইসা—আপনার পার্সোনাল স্টাইলিস্ট।\n\nপোশাকের ফেব্রিক, আপনার জন্য পারফেক্ট সাইজ কিংবা ক্যাজুয়াল/ফরমাল আউটলুক নিয়ে যেকোনো প্রশ্ন করতে পারেন। আর নিজের ছবি দিয়ে নিমেষেই দেখতে পারেন কোন পোশাকটি আপনাকে সবচেয়ে বেশি মানাবে!`;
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
  const [isOpen, setIsOpen] = useState(false);
  const [sidebarMode, setSidebarMode] = useState<"chat" | "live">("chat");
  const [messages, setMessages] = useState<MessageItem[]>([
    { 
      role: "bot", 
      text: getDynamicGreeting(),
      suggestedProductIds: [1, 2, 3]
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isSoundOn, setIsSoundOn] = useState(false);
  
  // Image Upload State
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [selectedGarment, setSelectedGarment] = useState<string>(GARMENTS[0]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [isListeningText, setIsListeningText] = useState(false);
  const [speechNotice, setSpeechNotice] = useState<string | null>(null);
  const recognitionRef = useRef<any>(null);

  const quickChips = [
    "👗 অফিসের জন্য মানানসই কিছু দেখান",
    "📏 আমার কোন সাইজটি পারফেক্ট হবে?",
    "🌿 ১০০% সুতি কম্বড টি-শার্ট",
    "🚚 ক্যাশ অন ডেলিভারির নিয়ম",
    "📸 ভার্চুয়াল ট্রায়াল রুম"
  ];

  // Auto-scroll to bottom of messages
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  // Helper to find the best Bangladeshi National Standard Bengali female voice
  const getFemaleBanglaVoice = () => {
    if (!('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices();
    if (!voices || !voices.length) return null;

    // 1. Bengali female voice
    const bnFemale = voices.find(v => 
      (v.lang === 'bn-BD' || v.lang.startsWith('bn')) &&
      /female|woman|girl|susan|zira|swara|tanjila|maya|bangla/i.test(v.name)
    );
    if (bnFemale) return bnFemale;

    // 2. Bangladeshi Bengali voice (bn-BD)
    const bnBD = voices.find(v => v.lang === 'bn-BD');
    if (bnBD) return bnBD;

    // 3. Any Bengali voice
    const bnAny = voices.find(v => v.lang.startsWith('bn') || /bangla|bengali/i.test(v.name));
    if (bnAny) return bnAny;

    // 4. Fallback to soft female voice
    const genericFemale = voices.find(v => /female|woman|samantha|karen|victoria|zira/i.test(v.name));
    return genericFemale || null;
  };

  // Text to Speech with sweet feminine pitch and national standard Bengali cadence
  const speakText = (text: string) => {
    if (!isSoundOn || !('speechSynthesis' in window)) return;
    
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'bn-BD'; // Bangladesh National Standard Bengali
    utterance.rate = 0.93;    // Natural human conversational tempo
    utterance.pitch = 1.15;   // Sweet, natural feminine tone (Women voice)
    
    const voice = getFemaleBanglaVoice();
    if (voice) {
      utterance.voice = voice;
    }

    utterance.onstart = () => {
      setIsSpeaking(true);
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        try { navigator.vibrate([15, 25, 15]); } catch {}
      }
    };
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    
    window.speechSynthesis.speak(utterance);
  };

  useEffect(() => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
      window.speechSynthesis.onvoiceschanged = () => {
        window.speechSynthesis.getVoices();
      };
    }
  }, []);

  useEffect(() => {
    if (isOpen && messages.length === 1 && isSoundOn) {
      speakText(messages[0].text);
    }
  }, [isOpen, isSoundOn]);

  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = 'bn-BD';

      recognitionRef.current.onresult = (event: any) => {
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          }
        }
        if (finalTranscript) {
          setInput(prev => prev + (prev ? ' ' : '') + finalTranscript);
        }
      };

      recognitionRef.current.onerror = () => {
        setIsListeningText(false);
      };

      recognitionRef.current.onend = () => {
        setIsListeningText(false);
      };
    }
  }, []);

  const toggleVoiceTyping = () => {
    if (!recognitionRef.current) {
      setSpeechNotice("আপনার ব্রাউজারে স্পিচ রিকগনিশন সাপোর্ট পাওয়া যায়নি। Chrome বা Safari ব্রাউজার ব্যবহার করুন।");
      setTimeout(() => setSpeechNotice(null), 4000);
      return;
    }

    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try { navigator.vibrate(25); } catch {}
    }
    
    if (isListeningText) {
      recognitionRef.current.stop();
      setIsListeningText(false);
    } else {
      setSpeechNotice(null);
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
      // Virtual Trial Upload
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
        speakText(feedback);
      } catch (error) {
        const errorMsg = "দুঃখিত, ট্রায়াল প্রসেসিংয়ে সামান্য সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।";
        setMessages(prev => [...prev, { role: "bot", text: errorMsg }]);
        speakText(errorMsg);
      }

    } else {
      // Real Gemini AI / Intelligent Assistant Text Chat
      const userMsg = textToSend;
      const newMessages: MessageItem[] = [...messages, { role: "user", text: userMsg }];
      setMessages(newMessages);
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
        const botReply = data.message || "ধন্যবাদ! আমি সাহায্য করার জন্য প্রস্তুত।";
        
        // Find suggested products if provided or keywords matched
        let suggestedIds: number[] = data.suggestedProductIds || [];
        if (!suggestedIds.length) {
          const lower = userMsg.toLowerCase();
          if (lower.includes("চিনো") || lower.includes("pant")) suggestedIds = [1];
          else if (lower.includes("জিন্স") || lower.includes("denim")) suggestedIds = [2, 6];
          else if (lower.includes("টি-শার্ট") || lower.includes("shirt")) suggestedIds = [3, 7];
          else if (lower.includes("বাচ্চা") || lower.includes("kid")) suggestedIds = [4, 8];
        }

        setMessages(prev => [...prev, { 
          role: "bot", 
          text: botReply,
          suggestedProductIds: suggestedIds.length > 0 ? suggestedIds : undefined
        }]);
        speakText(botReply);
      } catch (error) {
        console.error("Chat error:", error);
        const errorMsg = "ধন্যবাদ! আমাদের এক্সপোর্ট কালেকশনের প্রিমিয়াম চিনো প্যান্ট ও ডেনিম জিন্স এখন বিশেষ ছাড়ে পাওয়া যাচ্ছে।";
        setMessages(prev => [...prev, { role: "bot", text: errorMsg, suggestedProductIds: [1, 2] }]);
        speakText(errorMsg);
      }
    }
    
    setIsLoading(false);
  };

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
      {/* Floating Toggle Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className={`fixed bottom-6 right-6 z-50 w-16 h-16 rounded-full bg-gradient-to-tr from-fuchsia-600 via-purple-600 to-indigo-600 text-white flex items-center justify-center shadow-[0_8px_30px_rgb(192,38,211,0.4)] hover:scale-105 transition-all duration-300 animate-bounce group ${
            (isLoading || isSpeaking) ? "ring-4 ring-amber-400/80 shadow-amber-300 scale-110" : ""
          }`}
          aria-label="Open AI Assistant"
        >
          {/* Visual Haptic Pulse & Sonar Waves when active */}
          {(isLoading || isSpeaking) && (
            <>
              <span className="absolute -inset-2.5 rounded-full border-2 border-amber-400/60 animate-ping pointer-events-none" />
              <span className="absolute -inset-5 rounded-full bg-fuchsia-500/20 animate-pulse pointer-events-none" />
            </>
          )}
          <div className="absolute inset-0 rounded-full border-4 border-white/20 animate-ping" />
          <Bot className={`w-8 h-8 ${isSpeaking ? 'animate-bounce' : isLoading ? 'animate-pulse text-amber-200' : 'group-hover:animate-pulse'}`} />
        </button>
      )}

      {/* Floating Panel */}
      <div 
        className={`fixed bottom-6 right-6 z-50 w-[92vw] max-w-[420px] h-[82vh] max-h-[660px] bg-white/95 backdrop-blur-3xl rounded-[2rem] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.2)] border border-fuchsia-100 flex flex-col overflow-hidden transition-all duration-500 origin-bottom-right ${isOpen ? "scale-100 opacity-100" : "scale-0 opacity-0 pointer-events-none"}`}
      >
        {/* Header */}
        <div className="p-4 border-b border-fuchsia-100/60 flex flex-col gap-3 bg-gradient-to-r from-fuchsia-50/90 via-purple-50/50 to-indigo-50/90 shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-2xl bg-gradient-to-br from-fuchsia-600 to-indigo-600 text-white flex items-center justify-center shadow-md relative transition-all duration-300 ${
                isLoading 
                  ? "ring-4 ring-amber-400/60 shadow-amber-300 scale-105" 
                  : isSpeaking 
                  ? "ring-4 ring-fuchsia-400/70 shadow-fuchsia-400 scale-105 animate-pulse" 
                  : ""
              }`}>
                {/* Visual haptic ping ripples */}
                {isLoading && (
                  <span className="absolute -inset-1.5 rounded-2xl border-2 border-amber-400/50 animate-ping pointer-events-none" />
                )}
                {isSpeaking && (
                  <span className="absolute -inset-1.5 rounded-2xl border-2 border-fuchsia-500/50 animate-ping pointer-events-none" />
                )}
                <div className={`absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-white transition-colors ${
                  isLoading ? "bg-amber-400 animate-spin" : isSpeaking ? "bg-fuchsia-500 animate-pulse" : "bg-emerald-500"
                }`} />
                <Bot className={`w-5 h-5 ${isSpeaking ? 'animate-bounce' : ''}`} />
              </div>
              <div>
                <h2 className="font-semibold text-neutral-900 flex items-center gap-1.5 text-base">
                  Laisa AI <Sparkles className={`w-3.5 h-3.5 ${isLoading ? 'text-amber-500 animate-spin' : isSpeaking ? 'text-fuchsia-500 animate-pulse' : 'text-amber-500'}`} />
                </h2>
                <div className="flex items-center gap-1.5 mt-0.5">
                  {isLoading ? (
                    <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-amber-100/90 text-amber-900 text-[10px] font-bold animate-pulse border border-amber-200">
                      <Sparkles className="w-3 h-3 text-amber-600 animate-spin" />
                      <span>প্রসেসিং হচ্ছে...</span>
                      {/* Micro equalizer */}
                      <span className="flex items-end gap-0.5 h-2.5 ml-0.5">
                        <span className="w-0.5 h-1.5 bg-amber-600 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                        <span className="w-0.5 h-2.5 bg-amber-600 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                        <span className="w-0.5 h-2 bg-amber-600 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                      </span>
                    </div>
                  ) : isSpeaking ? (
                    <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-fuchsia-100 text-fuchsia-900 text-[10px] font-bold animate-pulse border border-fuchsia-200">
                      <Volume2 className="w-3 h-3 text-fuchsia-600 animate-pulse" />
                      <span>কথা বলছেন...</span>
                      {/* Dancing audio visualizer */}
                      <span className="flex items-end gap-0.5 h-2.5 ml-0.5">
                        <span className="w-0.5 h-1.5 bg-fuchsia-600 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                        <span className="w-0.5 h-2.5 bg-fuchsia-600 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                        <span className="w-0.5 h-2 bg-fuchsia-600 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                        <span className="w-0.5 h-3 bg-fuchsia-600 rounded-full animate-bounce" style={{ animationDelay: "450ms" }} />
                      </span>
                    </div>
                  ) : (
                    <span className="text-[10px] font-semibold text-fuchsia-700 bg-fuchsia-100/90 px-1.5 py-0.5 rounded-md">
                      মহিলা কণ্ঠস্বর • প্রমিত বাংলা
                    </span>
                  )}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button 
                onClick={() => setIsSoundOn(!isSoundOn)} 
                className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${isSoundOn ? 'bg-fuchsia-100 text-fuchsia-600' : 'bg-neutral-100 text-neutral-400 hover:bg-neutral-200'}`}
                title={isSoundOn ? "সাউন্ড মিউট করুন" : "সাউন্ড চালু করুন"}
              >
                {isSoundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </button>
              <button 
                onClick={() => setIsOpen(false)} 
                className="w-8 h-8 rounded-full bg-white text-neutral-500 flex items-center justify-center shadow-sm hover:bg-neutral-100 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
          
          <div className="flex bg-white/90 p-1 rounded-xl shadow-sm border border-fuchsia-100/50">
            <button 
              onClick={() => setSidebarMode("chat")}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-lg flex items-center justify-center gap-2 transition-all ${sidebarMode === "chat" ? "bg-fuchsia-600 text-white shadow-sm" : "text-neutral-600 hover:text-neutral-900"}`}
            >
              <MessageSquare className="w-3.5 h-3.5" /> চ্যাট ও ট্রায়াল
            </button>
            <button 
              onClick={() => setSidebarMode("live")}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-lg flex items-center justify-center gap-2 transition-all ${sidebarMode === "live" ? "bg-fuchsia-600 text-white shadow-sm" : "text-neutral-600 hover:text-neutral-900"}`}
            >
              <Mic className="w-3.5 h-3.5" /> লাইভ ভয়েস
            </button>
          </div>
        </div>

        {/* Content Area */}
        {sidebarMode === "live" ? (
          <div className="flex-1 overflow-y-auto flex flex-col bg-gradient-to-b from-transparent to-fuchsia-50/20">
            <LiveAgent role="customer" />
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar bg-neutral-50/40">
              {messages.map((msg, i) => (
                <div key={i} className={`flex gap-2.5 ${msg.role === "user" ? "flex-row-reverse" : "flex-row"}`}>
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 shadow-sm ${msg.role === "user" ? "bg-indigo-600 text-white" : "bg-gradient-to-br from-fuchsia-100 to-indigo-100 text-fuchsia-600"}`}>
                    {msg.role === "user" ? <User className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5" />}
                  </div>
                  <div className={`max-w-[84%] rounded-2xl p-3 text-sm shadow-sm space-y-2 ${msg.role === "user" ? "bg-indigo-600 text-white rounded-tr-sm" : "bg-white text-neutral-800 rounded-tl-sm border border-neutral-100"}`}>
                    {msg.image && (
                      <div className="rounded-xl overflow-hidden border border-black/10 relative">
                        {msg.isTrial && (
                          <div className="absolute top-2 right-2 bg-black/70 backdrop-blur-md text-white text-[10px] px-2 py-0.5 rounded-full flex items-center gap-1">
                            <Sparkles className="w-3 h-3 text-amber-400"/> AI Trial
                          </div>
                        )}
                        <img src={msg.image} alt="Upload/Trial" className="w-full h-auto object-cover max-h-[240px]" />
                      </div>
                    )}
                    <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>

                    {/* Quick Link to Size Guide Modal if size or measurements discussed */}
                    {msg.role === "bot" && (msg.text.includes("সাইজ") || msg.text.includes("ক্যালকুলেটর") || msg.text.includes("মাপ") || msg.text.includes("ফিটিং")) && (
                      <button
                        onClick={() => openSizeGuide()}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-fuchsia-50 hover:bg-fuchsia-100 text-fuchsia-700 font-semibold text-xs rounded-xl border border-fuchsia-200/80 transition-colors shadow-xs group"
                      >
                        <Ruler className="w-3.5 h-3.5 text-fuchsia-600 group-hover:rotate-12 transition-transform" />
                        <span>📏 সাইজ গাইড ও স্মার্ট ক্যালকুলেটর খুলুন</span>
                      </button>
                    )}

                    {/* Interactive Suggested Product Cards */}
                    {msg.suggestedProductIds && msg.suggestedProductIds.length > 0 && (
                      <div className="pt-2 border-t border-neutral-100 space-y-1.5">
                        <p className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider">সুপারিশকৃত কালেকশন:</p>
                        <div className="flex flex-col gap-1.5">
                          {msg.suggestedProductIds.map(id => {
                            const prod = products.find(p => p.id === id);
                            if (!prod) return null;
                            return (
                              <button
                                key={id}
                                onClick={() => setSelectedProduct(prod)}
                                className="flex items-center gap-2 p-1.5 rounded-xl bg-neutral-50 hover:bg-fuchsia-50 border border-neutral-200/80 hover:border-fuchsia-200 transition-all text-left group"
                              >
                                <img src={prod.image} alt={prod.title} className="w-9 h-9 rounded-lg object-cover border border-neutral-200 shrink-0" />
                                <div className="flex-1 min-w-0">
                                  <p className="text-xs font-semibold text-neutral-800 truncate group-hover:text-fuchsia-700">{prod.title}</p>
                                  <p className="text-[11px] font-bold text-red-600">{prod.price}</p>
                                </div>
                                <ArrowRight className="w-3.5 h-3.5 text-neutral-400 group-hover:text-fuchsia-600 group-hover:translate-x-0.5 transition-all mr-1" />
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
                <div className="flex gap-2.5 animate-in fade-in slide-in-from-bottom-2 duration-300">
                  <div className="relative shrink-0">
                    <span className="absolute -inset-1 rounded-full bg-amber-400/50 animate-ping" />
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-500 via-fuchsia-600 to-indigo-600 text-white flex items-center justify-center shadow-md ring-2 ring-amber-300/80 animate-thinking-glow">
                      <Sparkles className="w-4 h-4 text-amber-200 animate-spin" />
                    </div>
                  </div>
                  <div className="bg-gradient-to-br from-amber-50/90 via-white to-fuchsia-50/70 rounded-2xl rounded-tl-sm p-3 text-sm shadow-md border border-amber-200/90 flex flex-col gap-1.5 min-w-[220px]">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
                        <span className="text-xs font-bold text-amber-900">লাইসা চিন্তা করছে...</span>
                      </div>
                      {/* Dynamic 5-bar glowing soundwave / thought visualizer */}
                      <div className="flex items-end gap-0.5 h-3.5 px-1.5 py-0.5 bg-amber-100/80 rounded-full border border-amber-200">
                        <span className="w-1 bg-amber-600 rounded-full animate-wave-bar-1" style={{ animationDelay: "0ms" }} />
                        <span className="w-1 bg-rose-500 rounded-full animate-wave-bar-2" style={{ animationDelay: "150ms" }} />
                        <span className="w-1 bg-amber-600 rounded-full animate-wave-bar-3" style={{ animationDelay: "300ms" }} />
                        <span className="w-1 bg-fuchsia-600 rounded-full animate-wave-bar-1" style={{ animationDelay: "450ms" }} />
                        <span className="w-1 bg-amber-600 rounded-full animate-wave-bar-2" style={{ animationDelay: "600ms" }} />
                      </div>
                    </div>
                    <p className="text-[11px] text-neutral-600 font-medium">
                      আপনার অনুরোধটি পর্যবেক্ষণ করে সেরা পরামর্শ প্রস্তুত করা হচ্ছে...
                    </p>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Speaking Audio Visualizer Cue when voice is playing */}
            {isSpeaking && (
              <div className="mx-3 my-1 px-3 py-1.5 bg-gradient-to-r from-fuchsia-50 via-purple-50 to-indigo-50 rounded-xl border border-fuchsia-200 flex items-center justify-between shadow-xs animate-in fade-in duration-200">
                <div className="flex items-center gap-2">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-fuchsia-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-fuchsia-600"></span>
                  </span>
                  <span className="text-[11px] font-bold text-fuchsia-800">লাইসার কণ্ঠস্বর চলছে • শুনুন</span>
                </div>
                {/* 6-bar Dancing Voice Visualizer */}
                <div className="flex items-end gap-1 h-3.5">
                  <span className="w-1 bg-fuchsia-600 rounded-full animate-wave-bar-1" style={{ animationDelay: "0ms" }} />
                  <span className="w-1 bg-rose-500 rounded-full animate-wave-bar-2" style={{ animationDelay: "100ms" }} />
                  <span className="w-1 bg-indigo-500 rounded-full animate-wave-bar-3" style={{ animationDelay: "200ms" }} />
                  <span className="w-1 bg-fuchsia-600 rounded-full animate-wave-bar-1" style={{ animationDelay: "300ms" }} />
                  <span className="w-1 bg-amber-500 rounded-full animate-wave-bar-2" style={{ animationDelay: "400ms" }} />
                  <span className="w-1 bg-fuchsia-600 rounded-full animate-wave-bar-3" style={{ animationDelay: "500ms" }} />
                </div>
              </div>
            )}

            {/* Quick Prompt Chips */}
            <div className="px-3 pt-2 bg-white flex items-center gap-1.5 overflow-x-auto no-scrollbar border-t border-neutral-100">
              {quickChips.map((chip, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSend(chip)}
                  className="shrink-0 text-[11px] font-medium px-2.5 py-1 rounded-full bg-neutral-100 hover:bg-fuchsia-50 hover:text-fuchsia-700 text-neutral-600 border border-neutral-200/80 transition-all"
                >
                  {chip}
                </button>
              ))}
            </div>

            {/* Visual Animation Component Banner when listening or speaking */}
            {(isListeningText || isSpeaking) && (
              <div className="px-3 pt-2">
                <LaisaVisualizer
                  variant="banner"
                  status={isListeningText ? "listening" : isSpeaking ? "speaking" : "idle"}
                  transcript={isListeningText ? (input || "শুনছি... আপনার প্রশ্ন বলুন") : undefined}
                  onStopSpeaking={() => {
                    if ('speechSynthesis' in window) {
                      window.speechSynthesis.cancel();
                    }
                    setIsSpeaking(false);
                  }}
                />
              </div>
            )}

            {speechNotice && (
              <div className="mx-3 my-1.5 px-3 py-1.5 bg-amber-50 border border-amber-200 text-amber-900 rounded-xl text-xs flex items-center justify-between shadow-xs">
                <span>{speechNotice}</span>
                <button 
                  onClick={() => setSpeechNotice(null)} 
                  className="text-amber-700 hover:text-amber-950 font-bold ml-2 text-sm leading-none"
                >
                  ×
                </button>
              </div>
            )}

            {/* Input Area */}
            <div className="p-3 bg-white shrink-0">
              {previewUrl && (
                <div className="mb-3 p-2 bg-neutral-50 rounded-xl border border-neutral-200 relative animate-in fade-in slide-in-from-bottom-2">
                  <button 
                    onClick={() => { setPreviewUrl(null); setSelectedFile(null); }} 
                    className="absolute -top-2 -right-2 w-6 h-6 bg-white border border-neutral-200 rounded-full flex items-center justify-center text-neutral-500 hover:text-red-500 shadow-sm z-10"
                  >
                    <X className="w-3 h-3" />
                  </button>
                  <div className="flex gap-3 items-center">
                    <img src={previewUrl} alt="Preview" className="w-14 h-14 rounded-lg object-cover border border-neutral-200" />
                    <div className="flex-1">
                      <p className="text-xs font-semibold text-neutral-700 mb-1">কোন পোশাকটি ট্রায়াল করবেন?</p>
                      <select 
                        value={selectedGarment}
                        onChange={(e) => setSelectedGarment(e.target.value)}
                        className="w-full bg-white border border-neutral-300 text-neutral-800 text-xs rounded-lg focus:ring-fuchsia-500 focus:border-fuchsia-500 p-1.5"
                      >
                        {GARMENTS.map(g => <option key={g} value={g}>{g}</option>)}
                      </select>
                    </div>
                  </div>
                </div>
              )}
              
              <form onSubmit={(e) => { e.preventDefault(); handleSend(); }} className="flex items-center gap-1.5 bg-neutral-100/90 rounded-full p-1 border border-neutral-200/80 focus-within:border-fuchsia-300 focus-within:bg-white transition-all">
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
                  className="w-8 h-8 rounded-full text-neutral-500 hover:bg-neutral-200/60 hover:text-fuchsia-600 flex items-center justify-center transition-colors shrink-0"
                  title="ভার্চুয়াল ট্রায়ালের জন্য ছবি আপলোড করুন"
                >
                  <Camera className="w-4 h-4" />
                </button>
                
                {/* Visual Haptic Pulsing Microphone Button */}
                <button
                  type="button"
                  onClick={toggleVoiceTyping}
                  className={`relative w-8 h-8 rounded-full flex items-center justify-center transition-all shrink-0 ${
                    isListeningText 
                      ? 'bg-red-500 text-white shadow-md shadow-red-300 ring-2 ring-red-400 animate-pulse' 
                      : isLoading
                      ? 'bg-amber-100 text-amber-700 ring-2 ring-amber-400 animate-thinking-glow'
                      : 'text-neutral-500 hover:bg-neutral-200/60 hover:text-fuchsia-600'
                  }`}
                  title={isListeningText ? "শুনছি... কথা বলুন" : isLoading ? "লাইসা চিন্তা করছে..." : "ভয়েস টাইপিং"}
                >
                  {isListeningText && (
                    <span className="absolute -inset-1.5 rounded-full border-2 border-red-500/80 animate-ping pointer-events-none" />
                  )}
                  {isLoading && (
                    <span className="absolute -inset-1.5 rounded-full border-2 border-amber-400/80 animate-ping pointer-events-none" />
                  )}
                  <Mic className={`w-4 h-4 z-10 ${isListeningText ? 'animate-bounce text-white' : ''}`} />
                </button>
                
                <input 
                  type="text" 
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={isListeningText ? "শুনছি, বলুন..." : isLoading ? "লাইসা উত্তর প্রস্তুত করছে..." : selectedFile ? "ট্রায়াল দেখতে ক্লিক করুন" : "লাইসাকে প্রশ্ন করুন..."}
                  disabled={isLoading || !!selectedFile}
                  className="flex-1 bg-transparent px-2 text-xs md:text-sm outline-none text-neutral-800 placeholder:text-neutral-400 disabled:opacity-50"
                />
                <button 
                  type="submit"
                  disabled={(!input.trim() && !selectedFile) || isLoading}
                  className="w-8 h-8 rounded-full bg-gradient-to-br from-fuchsia-600 to-indigo-600 text-white flex items-center justify-center disabled:opacity-40 hover:shadow-md transition-all shrink-0"
                  aria-label="Send Message"
                >
                  <Send className="w-3.5 h-3.5 ml-0.5" />
                </button>
              </form>
            </div>
          </>
        )}
      </div>
    </>
  );
}
