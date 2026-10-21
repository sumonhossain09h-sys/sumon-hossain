import React, { useState, useRef } from "react";
import { Upload, Camera, Sparkles, MoveRight, Loader2 } from "lucide-react";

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

export default function VirtualTrial() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [selectedGarment, setSelectedGarment] = useState<string>(GARMENTS[0]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [loadingStage, setLoadingStage] = useState<number>(0);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [history, setHistory] = useState<{image: string, garment: string, feedback: string}[]>([]);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setGeneratedImage(null);
      setFeedback(null);
    }
  };

  const handleGenerate = async () => {
    if (!selectedFile) return;

    setIsGenerating(true);
    setLoadingStage(1); // 1: Uploading and analyzing
    setGeneratedImage(null);
    setFeedback(null);

    // Simulate progress stages to make the wait feel shorter
    const progressInterval = setInterval(() => {
      setLoadingStage((prev) => {
        if (prev < 3) return prev + 1;
        return prev;
      });
    }, 4000); // Update stage every 4 seconds

    try {
      const formData = new FormData();
      formData.append("image", selectedFile);
      formData.append("garment", selectedGarment);

      const response = await fetch("/api/virtual-trial", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();
      
      if (data.image) {
        setGeneratedImage(data.image);
        // Add to history
        setHistory(prev => [
          { image: data.image, garment: selectedGarment, feedback: data.feedback || "" },
          ...prev
        ].slice(0, 5)); // Keep last 5 trials
      }
      if (data.feedback) {
        setFeedback(data.feedback);
      }
    } catch (error) {
      console.error("Virtual Trial error:", error);
      setFeedback("দুঃখিত, কোনো একটি সমস্যা হয়েছে। আবার চেষ্টা করুন।");
    } finally {
      clearInterval(progressInterval);
      setIsGenerating(false);
      setLoadingStage(0);
    }
  };

  const selectFromHistory = (item: {image: string, garment: string, feedback: string}) => {
    setGeneratedImage(item.image);
    setFeedback(item.feedback);
    setSelectedGarment(item.garment);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div className="text-center space-y-4">
        <h1 className="text-3xl font-serif font-bold text-neutral-900 flex items-center justify-center gap-3">
          AI Virtual Trial Room <Sparkles className="w-6 h-6 text-fuchsia-500" />
        </h1>
        <p className="text-neutral-500 max-w-lg mx-auto">
          আপনার ছবি আপলোড করুন এবং রিয়েল-টাইমে দেখুন আমাদের এক্সপোর্ট কোয়ালিটির পোশাক আপনাকে কেমন মানাবে!
        </p>
      </div>

      <div className="bg-white p-6 rounded-3xl shadow-sm border border-fuchsia-100 flex flex-col md:flex-row items-center gap-4 justify-between">
        <div className="w-full md:w-auto">
          <label className="text-sm font-medium text-neutral-700 mb-2 block">পোশাক নির্বাচন করুন:</label>
          <select 
            value={selectedGarment}
            onChange={(e) => setSelectedGarment(e.target.value)}
            className="w-full md:w-[300px] bg-neutral-50 border border-neutral-200 text-neutral-900 text-sm rounded-xl focus:ring-fuchsia-500 focus:border-fuchsia-500 block p-2.5"
          >
            {GARMENTS.map(g => (
              <option key={g} value={g}>{g}</option>
            ))}
          </select>
        </div>
        
        <button 
          onClick={handleGenerate}
          disabled={!selectedFile || isGenerating}
          className="w-full md:w-auto px-8 py-3 bg-gradient-to-r from-fuchsia-600 to-indigo-600 text-white rounded-xl font-medium text-sm hover:opacity-90 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {isGenerating ? <><Loader2 className="w-4 h-4 animate-spin" /> প্রসেস হচ্ছে...</> : <><Sparkles className="w-4 h-4" /> ট্রায়াল দেখুন</>}
        </button>
      </div>

      <div className="grid md:grid-cols-[1fr_auto_1fr] gap-8 items-center bg-white p-8 rounded-3xl shadow-sm border border-fuchsia-100">
        
        {/* Upload Section */}
        <div className="flex flex-col items-center justify-center space-y-4">
          <div 
            onClick={() => fileInputRef.current?.click()}
            className="relative w-full aspect-[3/4] max-w-sm bg-neutral-50 rounded-2xl border-2 border-dashed border-fuchsia-200 flex flex-col items-center justify-center overflow-hidden group cursor-pointer hover:bg-fuchsia-50/50 transition-colors"
          >
            {previewUrl ? (
              <img src={previewUrl} alt="User" className="w-full h-full object-cover" />
            ) : (
              <div className="text-center p-6 text-neutral-400 group-hover:text-fuchsia-600 transition-colors">
                <Camera className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p className="font-medium text-sm">ছবি আপলোড করুন</p>
                <p className="text-xs mt-2 opacity-70">ভালো লাইটিং এ সোজা হয়ে দাঁড়ান</p>
              </div>
            )}
            <input 
              ref={fileInputRef}
              type="file" 
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
            />
          </div>
          <p className="text-sm font-medium text-neutral-700">আপনার ছবি</p>
        </div>

        {/* AI Processing Arrow */}
        <div className="hidden md:flex flex-col items-center text-neutral-300">
          <Sparkles className={`w-6 h-6 text-fuchsia-400 mb-2 ${isGenerating ? 'animate-ping' : ''}`} />
          <MoveRight className={`w-8 h-8 ${isGenerating ? 'text-fuchsia-500 animate-pulse' : ''}`} />
        </div>

        {/* Result Section */}
        <div className="flex flex-col items-center justify-center space-y-4">
          <div className="relative w-full aspect-[3/4] max-w-sm bg-neutral-100 rounded-2xl flex flex-col items-center justify-center border border-neutral-200 overflow-hidden shadow-inner">
            {generatedImage ? (
              <img src={generatedImage} alt="Generated Trial" className="w-full h-full object-cover animate-in fade-in zoom-in duration-700" />
            ) : isGenerating ? (
              <div className="absolute inset-0 bg-gradient-to-tr from-fuchsia-50 to-indigo-50 flex flex-col items-center justify-center text-center p-6">
                <Loader2 className="w-10 h-10 text-fuchsia-500 mb-6 animate-spin" />
                <div className="h-16 flex items-center justify-center">
                  <p className="text-sm font-bold text-fuchsia-700 animate-pulse text-center">
                    {loadingStage === 1 && "আপনার ছবি এনালাইজ করা হচ্ছে..."}
                    {loadingStage === 2 && "পোশাকের সাইজ ও ফিটিং এডজাস্ট করা হচ্ছে..."}
                    {loadingStage >= 3 && "ফাইনাল প্রিভিউ তৈরি করা হচ্ছে। একটু অপেক্ষা করুন..."}
                  </p>
                </div>
                {/* Progress Bar */}
                <div className="w-3/4 h-1.5 bg-fuchsia-200 rounded-full mt-4 overflow-hidden">
                  <div 
                    className="h-full bg-fuchsia-500 transition-all duration-[4000ms] ease-linear"
                    style={{ width: loadingStage === 1 ? '33%' : loadingStage === 2 ? '66%' : '95%' }}
                  />
                </div>
              </div>
            ) : (
              <div className="absolute inset-0 bg-gradient-to-tr from-neutral-100 to-white flex flex-col items-center justify-center text-center p-6">
                <p className="text-sm text-neutral-400">এআই রেজাল্ট এখানে আসবে</p>
              </div>
            )}
          </div>
          <p className="text-sm font-medium text-neutral-700">এআই প্রিভিউ</p>
        </div>

      </div>

      {feedback && (
        <div className="bg-fuchsia-50 text-fuchsia-900 p-6 rounded-2xl border border-fuchsia-100 text-center animate-in fade-in slide-in-from-bottom-4">
          <p className="font-medium text-lg leading-relaxed">
            "{feedback}"
          </p>
        </div>
      )}

      {history.length > 0 && (
        <div className="space-y-4 pt-8 border-t border-neutral-100">
          <h2 className="text-xl font-bold text-neutral-800 flex items-center gap-2">
            আপনার সাম্প্রতিক ট্রায়াল <Sparkles className="w-5 h-5 text-fuchsia-400" />
          </h2>
          <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
            {history.map((item, idx) => (
              <button
                key={idx}
                onClick={() => selectFromHistory(item)}
                className={`flex-shrink-0 w-32 aspect-[3/4] rounded-xl overflow-hidden border-2 transition-all hover:scale-105 active:scale-95 shadow-sm
                  ${generatedImage === item.image ? 'border-fuchsia-500 ring-2 ring-fuchsia-200' : 'border-transparent'}`}
              >
                <img src={item.image} alt={item.garment} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/40 opacity-0 hover:opacity-100 flex items-center justify-center transition-opacity">
                  <p className="text-[10px] text-white font-bold text-center px-1 leading-tight">{item.garment}</p>
                </div>
              </button>
            ))}
          </div>
          <p className="text-xs text-neutral-400 italic">যেকোনো ছবিতে ক্লিক করে বড় করে দেখুন। আমরা বর্তমান সেশনে আপনার শেষ ৫টি ট্রায়াল মনে রাখি।</p>
        </div>
      )}
    </div>
  );
}
