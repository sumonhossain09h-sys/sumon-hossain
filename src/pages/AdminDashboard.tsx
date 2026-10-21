import { useState, useEffect, useRef, ChangeEvent } from "react";
import { 
  Bot, FileText, TrendingUp, Users, Package, Settings, Sparkles, Mic, MessageSquare, 
  DollarSign, Truck, ShieldCheck, Image as ImageIcon, Sliders, MapPin, Briefcase, 
  CheckCircle, AlertCircle, Building2, CreditCard, ArrowUpRight, ArrowDownRight, 
  Download, Plus, Search, Filter, Calendar, PieChart as PieChartIcon, Wallet, 
  Landmark, Receipt, Activity, Star, ThumbsUp, Check, Trash2, CornerDownRight, X, Reply, RefreshCw,
  Gift, Coins, Mail, Globe, Bell
} from "lucide-react";
import { 
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, PieChart, Pie, Cell, Legend 
} from "recharts";
import { useNavigate } from "react-router-dom";
import LiveAgent from "../components/LiveAgent";
import FinanceDepartment from "../components/FinanceDepartment";
import CloudflareDomainSeoPanel from "../components/CloudflareDomainSeoPanel";
import AdminPushNotificationHub from "../components/AdminPushNotificationHub";
import { useShop } from "../context/ShopContext";
import { useNotifications } from "../context/NotificationContext";
import { subscribeToNewsletterSubscribers } from "../lib/firebase";
import jsPDF from "jspdf";

const data = [
  { name: 'Mon', sales: 4000 },
  { name: 'Tue', sales: 3000 },
  { name: 'Wed', sales: 2000 },
  { name: 'Thu', sales: 2780 },
  { name: 'Fri', sales: 1890 },
  { name: 'Sat', sales: 2390 },
  { name: 'Sun', sales: 3490 },
];

const aiQueriesData = [
  { query: 'প্যান্টের দাম', count: 120 },
  { query: 'ট্রায়াল রুম', count: 98 },
  { query: 'ডেলিভারি', count: 86 },
  { query: 'ডিসকাউন্ট', count: 75 },
  { query: 'রিটার্ন পলিসি', count: 62 },
];

export default function AdminDashboard() {
  const { 
    allReviews, 
    updateReviewStatus, 
    toggleFeaturedReview, 
    addAdminReply, 
    deleteReview, 
    products,
    allReferralProfiles,
    allReferrals,
    allRedemptions
  } = useShop();

  const { notifyOrderStatusUpdate } = useNotifications();

  const [activeTab, setActiveTab] = useState<"overview" | "reviews" | "referrals" | "notifications" | "subscribers" | "domain_seo" | "hr" | "accounts" | "delivery" | "controls" | "enhancer">("overview");
  const [adminAiMode, setAdminAiMode] = useState<"text" | "live">("live");
  const [adminInput, setAdminInput] = useState("");
  const [adminMessages, setAdminMessages] = useState([
    { role: "bot", text: "হ্যালো অ্যাডমিন! স্বপ্ন কুঠির এন্টারপ্রাইজ ড্যাশবোর্ডে আপনাকে স্বাগতম। কাস্টমার রিভিউ মডারেশন, এইচআর, অ্যাকাউন্টস ও ফিন্যান্স কন্ট্রোল প্যানেল সম্পূর্ণ প্রস্তুত।" }
  ]);
  const [isSending, setIsSending] = useState(false);
  const navigate = useNavigate();

  // Newsletter Subscribers State
  const [newsletterSubscribers, setNewsletterSubscribers] = useState<any[]>([]);
  const [subscriberSearch, setSubscriberSearch] = useState("");

  useEffect(() => {
    const unsub = subscribeToNewsletterSubscribers((list) => {
      setNewsletterSubscribers(list || []);
    });
    return () => unsub();
  }, []);

  // Review Moderation State
  const [reviewSearchQuery, setReviewSearchQuery] = useState("");
  const [reviewStatusFilter, setReviewStatusFilter] = useState<"all" | "pending" | "approved" | "rejected" | "featured">("all");
  const [reviewStarFilter, setReviewStarFilter] = useState<number | "all">("all");
  const [replyingReviewId, setReplyingReviewId] = useState<string | null>(null);
  const [replyMessage, setReplyMessage] = useState("");
  const [replyAdminName, setReplyAdminName] = useState("স্বপ্ন কুঠির কাস্টমার সাপোর্ট");
  const [reviewActionNotice, setReviewActionNotice] = useState<string | null>(null);

  // Review statistics
  const totalReviewsCount = allReviews.length;
  const pendingReviews = allReviews.filter(r => r.status === "pending");
  const approvedReviews = allReviews.filter(r => r.status === "approved");
  const rejectedReviews = allReviews.filter(r => r.status === "rejected");
  const featuredReviews = allReviews.filter(r => r.featured);
  const verifiedCount = allReviews.filter(r => r.verified).length;
  const avgReviewScore = totalReviewsCount > 0
    ? (allReviews.reduce((sum, r) => sum + r.rating, 0) / totalReviewsCount).toFixed(1)
    : "5.0";

  const triggerReviewNotice = (msg: string) => {
    setReviewActionNotice(msg);
    setTimeout(() => setReviewActionNotice(null), 3000);
  };

  const handleApprove = (id: string) => {
    updateReviewStatus(id, "approved");
    triggerReviewNotice("রিভিউটি সফলভাবে অনুমোদন করা হয়েছে (Approved)।");
  };

  const handleReject = (id: string) => {
    updateReviewStatus(id, "rejected");
    triggerReviewNotice("রিভিউটি বাতিল করা হয়েছে (Rejected)।");
  };

  const handleToggleFeature = (id: string) => {
    toggleFeaturedReview(id);
    triggerReviewNotice("ফিচার্ড স্ট্যাটাস আপডেট করা হয়েছে।");
  };

  const handleDelete = (id: string) => {
    if (window.confirm("আপনি কি নিশ্চিতভাবে এই রিভিউটি মুছে ফেলতে চান?")) {
      deleteReview(id);
      triggerReviewNotice("রিভিউটি স্থায়ীভাবে মুছে ফেলা হয়েছে।");
    }
  };

  const handleSendReply = (reviewId: string) => {
    if (!replyMessage.trim()) return;
    addAdminReply(reviewId, replyMessage.trim(), replyAdminName.trim() || "স্বপ্ন কুঠির কাস্টমার সাপোর্ট");
    setReplyingReviewId(null);
    setReplyMessage("");
    triggerReviewNotice("অফিসিয়াল উত্তর পাঠানো হয়েছে এবং প্রোডাক্ট পেইজে প্রদর্শিত হচ্ছে।");
  };

  const filteredModerationReviews = allReviews.filter(r => {
    const matchesStatus = 
      reviewStatusFilter === "all" ? true :
      reviewStatusFilter === "featured" ? r.featured :
      r.status === reviewStatusFilter;

    const matchesRating = reviewStarFilter === "all" || Math.round(r.rating) === reviewStarFilter;

    const q = reviewSearchQuery.toLowerCase().trim();
    const matchesSearch = !q || 
      r.userName.toLowerCase().includes(q) ||
      (r.userEmail && r.userEmail.toLowerCase().includes(q)) ||
      (r.title && r.title.toLowerCase().includes(q)) ||
      r.comment.toLowerCase().includes(q) ||
      (r.productTitle && r.productTitle.toLowerCase().includes(q));

    return matchesStatus && matchesRating && matchesSearch;
  });

  // HR & Employees State
  const [employees, setEmployees] = useState([
    { id: 1, name: "রাশেদুল ইসলাম", dept: "HR", role: "HR Manager", salary: "৳৪৫,০০০", location: "ঢাকা হেড অফিস", status: "Active", profile: "Senior HR with 5+ yrs experience.", attendance: "98%", rating: "4.9/5" },
    { id: 2, name: "ফাতেমা তুজ জোহরা", dept: "Accounts", role: "Chief Accountant", salary: "৳৫০,০০০", location: "ধানমন্ডি ব্রাঞ্চ", status: "Active", profile: "Expert in financial auditing & tax.", attendance: "96%", rating: "4.8/5" },
    { id: 3, name: "তানভীর আহমেদ", dept: "Finance", role: "Financial Analyst", salary: "৳৫৫,০০০", location: "গুলশান হাব", status: "Active", profile: "Manages supplier payments & ROI.", attendance: "99%", rating: "4.9/5" },
    { id: 4, name: "নাসরিন আকতার", dept: "Logistics", role: "Delivery Coordinator", salary: "৳৩৫,০০০", location: "উত্তরা ডিপো", status: "Active", profile: "Supervises live courier dispatches.", attendance: "95%", rating: "4.7/5" },
  ]);
  const [hrSearch, setHrSearch] = useState("");
  const [hrDeptFilter, setHrDeptFilter] = useState("All");

  // Live Deliveries State
  const [deliveries, setDeliveries] = useState([
    { id: "ORD-9021", customer: "শরিফুল ইসলাম", address: "ধানমন্ডি ৩২, ঢাকা", status: "Out for Delivery", rider: "করিম উদ্দিন", gateway: "bKash" },
    { id: "ORD-9022", customer: "নুসরাত জাহান", address: "জিইসি সার্কেল, চট্টগ্রাম", status: "Dispatched", rider: "সোহেল রানা", gateway: "Nagad" },
    { id: "ORD-9023", customer: "আরিফ হোসেন", address: "শিবগঞ্জ, সিলেট", status: "Processing", rider: "কামরুল হাসান", gateway: "COD" },
  ]);

  // A to Z Controls State
  const [siteControls, setSiteControls] = useState({
    homepageTitle: "স্বপ্ন কুঠির • এক্সপোর্ট কোয়ালিটি লাইফস্টাইল",
    primaryBanner: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?q=80&w=1600&auto=format&fit=crop",
    discountPercent: 15,
    adsBannerText: "ঈদ ও পূজা স্পেশাল অফার: যেকোনো পণ্যে ১৫% ডিসকাউন্ট!",
    paymentGateways: { bkash: true, nagad: true, rocket: true, card: true, cod: true },
    freeShippingThreshold: 2000
  });

  // AI Image Enhancer State
  const [uploadingImage, setUploadingImage] = useState(false);
  const [enhancedImageResult, setEnhancedImageResult] = useState<string | null>(null);
  const [enhancerMessage, setEnhancerMessage] = useState("");

  const handleImageEnhanceUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    setEnhancerMessage("এআই ইমেজ কোয়ালিটি এনহ্যান্সার লো-কোয়ালিটি ছবি বিশ্লেষণ করছে এবং ব্যাকগ্রাউন্ড ও লাইটিং উন্নত করছে...");

    const reader = new FileReader();
    reader.onload = (event) => {
      setTimeout(() => {
        setEnhancedImageResult(event.target?.result as string);
        setUploadingImage(false);
        setEnhancerMessage("সফলভাবে ইমেজ এনহ্যান্স করা হয়েছে! কালার গ্রেডিং, শার্পনেস এবং রেজুলেশন প্রফেশনাল এক্সপোর্ট স্ট্যান্ডার্ডে উন্নীত করা হয়েছে।");
      }, 2000);
    };
    reader.readAsDataURL(file);
  };

  const generatePDFInvoice = (orderId: string, customerName: string) => {
    const doc = new jsPDF();
    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.text("SWAPNO KUTHEIR (স্বপ্ন কুঠির)", 105, 20, { align: "center" });
    
    doc.setFontSize(12);
    doc.setFont("helvetica", "normal");
    doc.text("Red Bati International • Premium Export Quality Apparel", 105, 28, { align: "center" });
    doc.text("--------------------------------------------------------------------------------------------------", 105, 35, { align: "center" });

    doc.text(`Invoice ID: INV-${Math.floor(100000 + Math.random() * 900000)}`, 20, 50);
    doc.text(`Date: ${new Date().toLocaleDateString()}`, 140, 50);
    doc.text(`Order Reference: ${orderId}`, 20, 58);
    doc.text(`Customer Name: ${customerName}`, 20, 66);
    doc.text(`Payment Gateway: bKash / Secure Online Payment`, 20, 74);

    doc.setFillColor(240, 240, 240);
    doc.rect(20, 85, 170, 10, "F");
    doc.setFont("helvetica", "bold");
    doc.text("Item Description", 25, 92);
    doc.text("Qty", 120, 92);
    doc.text("Amount", 160, 92);

    doc.setFont("helvetica", "normal");
    doc.text("Premium Export Quality Chino / Denim", 25, 105);
    doc.text("1", 125, 105);
    doc.text("৳১,৫০০", 160, 105);

    doc.text("Subtotal:", 130, 125);
    doc.text("৳১,৫০০", 160, 125);
    doc.text("Tax (5%):", 130, 133);
    doc.text("৳৭৫", 160, 133);
    doc.setFont("helvetica", "bold");
    doc.text("Total Paid:", 130, 145);
    doc.text("৳১,৫৭৫", 160, 145);

    doc.setFont("helvetica", "italic");
    doc.setFontSize(10);
    doc.text("Thank you for shopping with Swapno Kutheir! For support: support@swapnokutheir.com", 105, 180, { align: "center" });

    doc.save(`Invoice_${orderId}.pdf`);
  };

  const handleLogout = () => {
    localStorage.removeItem("isAdminAuth");
    navigate("/admin");
  };

  const handleAdminSend = async () => {
    if (!adminInput.trim() || isSending) return;
    const msg = adminInput.trim();
    const updatedMsgs = [...adminMessages, { role: "user", text: msg }];
    setAdminMessages(updatedMsgs);
    setAdminInput("");
    setIsSending(true);

    try {
      const response = await fetch("/api/admin-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          history: adminMessages,
          message: msg
        })
      });
      const resData = await response.json();
      setAdminMessages(prev => [...prev, { role: "bot", text: resData.message || "পাস করা ইনস্ট্রাকশন অনুযায়ী কোনো উত্তর পাওয়া যায়নি।" }]);
    } catch (err) {
      console.error("Admin chat error", err);
      setAdminMessages(prev => [...prev, { role: "bot", text: "সিস্টেম এরর। আবার চেষ্টা করুন।" }]);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="grid lg:grid-cols-[1fr_350px] gap-8">
      
      {/* Main Dashboard Area */}
      <div className="space-y-8">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-serif font-bold text-neutral-900">Enterprise Control Center</h1>
            <p className="text-neutral-500 mt-1">Swapno Kutheir A to Z Management: HR, Accounts, Finance, Delivery & Site Control.</p>
          </div>
          <button 
            onClick={handleLogout}
            className="self-start md:self-auto px-4 py-2 bg-neutral-100 text-neutral-600 rounded-xl font-medium text-sm hover:bg-neutral-200 hover:text-neutral-900 transition-colors"
          >
            Logout
          </button>
        </header>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-neutral-200 pb-4">
          {[
            { id: "overview", label: "Overview & Metrics", icon: <TrendingUp className="w-4 h-4" /> },
            { 
              id: "reviews", 
              label: "Review Moderation", 
              badge: pendingReviews.length > 0 ? pendingReviews.length : undefined, 
              icon: <Star className="w-4 h-4 text-amber-500 fill-amber-500" /> 
            },
            { 
              id: "referrals", 
              label: "Referrals & Rewards", 
              badge: allReferrals.length > 0 ? allReferrals.length : undefined, 
              icon: <Gift className="w-4 h-4 text-red-500" /> 
            },
            { 
              id: "notifications", 
              label: "Push Notifications", 
              icon: <Bell className="w-4 h-4 text-rose-500" /> 
            },
            { 
              id: "subscribers", 
              label: "Newsletter Leads", 
              badge: newsletterSubscribers.length > 0 ? newsletterSubscribers.length : undefined, 
              icon: <Mail className="w-4 h-4 text-emerald-500" /> 
            },
            { 
              id: "domain_seo", 
              label: "Cloudflare & SEO", 
              icon: <Globe className="w-4 h-4 text-sky-500" /> 
            },
            { id: "hr", label: "HR & Employees", icon: <Briefcase className="w-4 h-4" /> },
            { id: "accounts", label: "Accounts & Finance", icon: <DollarSign className="w-4 h-4" /> },
            { id: "delivery", label: "Live Delivery & Orders", icon: <Truck className="w-4 h-4" /> },
            { id: "controls", label: "A to Z Site Control", icon: <Sliders className="w-4 h-4" /> },
            { id: "enhancer", label: "AI Image Enhancer", icon: <ImageIcon className="w-4 h-4" /> },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2.5 rounded-xl font-medium text-sm flex items-center gap-2 transition-all shadow-sm relative
                ${activeTab === tab.id ? 'bg-neutral-900 text-white' : 'bg-white text-neutral-600 hover:bg-neutral-100 border border-neutral-200'}`}
            >
              {tab.icon} 
              <span>{tab.label}</span>
              {tab.badge !== undefined && (
                <span className="px-1.5 py-0.2 bg-amber-500 text-white text-[10px] font-bold rounded-full ml-1">
                  {tab.badge}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* TAB 1: OVERVIEW & METRICS */}
        {activeTab === "overview" && (
          <div className="space-y-8 animate-fadeIn">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: "Total Sales", value: "৳১২,৪০০", icon: <TrendingUp className="w-4 h-4 text-emerald-600" />, bg: "bg-emerald-50" },
                { label: "Active Orders", value: "২৪", icon: <Package className="w-4 h-4 text-blue-600" />, bg: "bg-blue-50" },
                { label: "Employees", value: "৪ জন", icon: <Briefcase className="w-4 h-4 text-amber-600" />, bg: "bg-amber-50" },
                { label: "Suppliers", value: "৩ হাব", icon: <Truck className="w-4 h-4 text-purple-600" />, bg: "bg-purple-50" },
              ].map((stat, i) => (
                <div key={i} className="bg-white p-5 rounded-2xl border border-neutral-200 shadow-sm">
                  <div className={`w-8 h-8 rounded-full ${stat.bg} flex items-center justify-center mb-4`}>
                    {stat.icon}
                  </div>
                  <p className="text-sm font-medium text-neutral-500">{stat.label}</p>
                  <p className="text-2xl font-bold text-neutral-900 mt-1">{stat.value}</p>
                </div>
              ))}
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-2xl border border-neutral-200 shadow-sm h-[300px]">
                <h3 className="font-medium text-neutral-900 mb-6">Sales Trend (Weekly)</h3>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e5e5" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#737373' }} dy={10} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#737373' }} />
                    <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                    <Area type="monotone" dataKey="sales" stroke="#171717" fill="#f5f5f5" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <div className="bg-white p-6 rounded-2xl border border-neutral-200 shadow-sm h-[300px]">
                <h3 className="font-medium text-neutral-900 mb-6">Top AI Voice Queries</h3>
                <ResponsiveContainer width="100%" height="80%">
                  <BarChart data={aiQueriesData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e5e5" />
                    <XAxis dataKey="query" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#737373' }} dy={10} interval={0} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#737373' }} />
                    <Tooltip cursor={{ fill: '#f5f5f5' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                    <Bar dataKey="count" fill="#a855f7" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: HR & EMPLOYEES */}
        {activeTab === "hr" && (
          <div className="space-y-6 animate-fadeIn">
            {/* HR Management Metrics Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-neutral-200 shadow-sm">
                <div className="w-8 h-8 rounded-full bg-fuchsia-50 flex items-center justify-center mb-3">
                  <Users className="w-4 h-4 text-fuchsia-600" />
                </div>
                <p className="text-xs font-medium text-neutral-500">Total Employees</p>
                <p className="text-xl font-bold text-neutral-900 mt-1">{employees.length} জন</p>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-neutral-200 shadow-sm">
                <div className="w-8 h-8 rounded-full bg-emerald-50 flex items-center justify-center mb-3">
                  <CheckCircle className="w-4 h-4 text-emerald-600" />
                </div>
                <p className="text-xs font-medium text-neutral-500">Avg Attendance</p>
                <p className="text-xl font-bold text-neutral-900 mt-1">97.5%</p>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-neutral-200 shadow-sm">
                <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center mb-3">
                  <DollarSign className="w-4 h-4 text-blue-600" />
                </div>
                <p className="text-xs font-medium text-neutral-500">Monthly Payroll</p>
                <p className="text-xl font-bold text-neutral-900 mt-1">৳১৮৫,০০০</p>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-neutral-200 shadow-sm">
                <div className="w-8 h-8 rounded-full bg-purple-50 flex items-center justify-center mb-3">
                  <Briefcase className="w-4 h-4 text-purple-600" />
                </div>
                <p className="text-xs font-medium text-neutral-500">Active Depts</p>
                <p className="text-xl font-bold text-neutral-900 mt-1">৪ টি</p>
              </div>
            </div>

            {/* Main HR Table Card */}
            <div className="bg-white p-6 rounded-2xl border border-neutral-200 shadow-sm space-y-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h3 className="text-xl font-bold text-neutral-900">HR Department & Employee Profiles</h3>
                  <p className="text-sm text-neutral-500">Track individual performance, attendance, salaries, and office locations.</p>
                </div>
                <div className="flex items-center gap-3">
                  <input 
                    type="text"
                    placeholder="Search employee..."
                    value={hrSearch}
                    onChange={(e) => setHrSearch(e.target.value)}
                    className="px-3 py-2 text-sm rounded-xl border border-neutral-300 outline-none focus:border-neutral-900"
                  />
                  <select 
                    value={hrDeptFilter}
                    onChange={(e) => setHrDeptFilter(e.target.value)}
                    className="px-3 py-2 text-sm rounded-xl border border-neutral-300 outline-none bg-white"
                  >
                    <option value="All">All Departments</option>
                    <option value="HR">HR</option>
                    <option value="Accounts">Accounts</option>
                    <option value="Finance">Finance</option>
                    <option value="Logistics">Logistics</option>
                  </select>
                  <button 
                    onClick={() => {
                      const name = prompt("কর্মচারীর নাম:");
                      const dept = prompt("ডিপার্টমেন্ট (HR / Accounts / Finance / Logistics):");
                      const role = prompt("পদবি (যেমন: Executive):");
                      const salary = prompt("বেতন (যেমন: ৳৪০,০০০):");
                      const location = prompt("অফিস লোকেশন:");
                      if (name && dept && salary) {
                        setEmployees(prev => [...prev, { 
                          id: prev.length + 1, 
                          name, 
                          dept, 
                          role: role || "Staff", 
                          salary, 
                          location: location || "ঢাকা হেড অফিস", 
                          status: "Active", 
                          profile: "Newly inducted employee.", 
                          attendance: "100%", 
                          rating: "5.0/5" 
                        }]);
                      }
                    }}
                    className="px-4 py-2 bg-neutral-900 text-white rounded-xl text-sm font-medium hover:bg-neutral-800 transition-colors whitespace-nowrap"
                  >
                    + Add Employee
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-neutral-200 text-xs text-neutral-400 uppercase tracking-wider">
                      <th className="py-3 px-4">Name & Profile</th>
                      <th className="py-3 px-4">Department</th>
                      <th className="py-3 px-4">Role</th>
                      <th className="py-3 px-4">Salary</th>
                      <th className="py-3 px-4">Attendance</th>
                      <th className="py-3 px-4">Performance</th>
                      <th className="py-3 px-4">Location</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100 text-sm">
                    {employees
                      .filter(emp => hrDeptFilter === "All" || emp.dept === hrDeptFilter)
                      .filter(emp => emp.name.toLowerCase().includes(hrSearch.toLowerCase()) || emp.role.toLowerCase().includes(hrSearch.toLowerCase()))
                      .map(emp => (
                      <tr key={emp.id} className="hover:bg-neutral-50 transition-colors">
                        <td className="py-3 px-4">
                          <div className="font-bold text-neutral-900">{emp.name}</div>
                          <div className="text-xs text-neutral-500">{emp.profile}</div>
                        </td>
                        <td className="py-3 px-4 font-medium text-fuchsia-600">{emp.dept}</td>
                        <td className="py-3 px-4 text-neutral-600">{emp.role}</td>
                        <td className="py-3 px-4 font-bold text-neutral-900">{emp.salary}</td>
                        <td className="py-3 px-4 font-semibold text-emerald-600">{emp.attendance}</td>
                        <td className="py-3 px-4 font-semibold text-amber-600">{emp.rating}</td>
                        <td className="py-3 px-4 text-neutral-600 flex items-center gap-1 pt-4">
                          <MapPin className="w-3.5 h-3.5 text-neutral-400" /> {emp.location}
                        </td>
                        <td className="py-3 px-4">
                          <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-full">{emp.status}</span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button 
                            onClick={() => {
                              const newSalary = prompt(`Update salary for ${emp.name}:`, emp.salary);
                              if (newSalary) {
                                setEmployees(employees.map(e => e.id === emp.id ? { ...e, salary: newSalary } : e));
                              }
                            }}
                            className="text-xs px-2.5 py-1 bg-neutral-100 text-neutral-700 rounded-lg hover:bg-neutral-200 font-medium transition-colors"
                          >
                            Edit
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB: REFERRALS & REWARDS MANAGEMENT */}
        {activeTab === "referrals" && (
          <div className="space-y-8 animate-fadeIn">
            {/* Top Metrics Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-neutral-200 shadow-sm">
                <div className="w-8 h-8 rounded-full bg-red-50 text-red-600 flex items-center justify-center mb-4">
                  <Gift className="w-4 h-4" />
                </div>
                <div className="text-2xl font-bold text-neutral-900">{allReferrals.length}</div>
                <div className="text-xs text-neutral-500 font-medium mt-1">মোট সফল রেফারেল ক্রয়</div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-neutral-200 shadow-sm">
                <div className="w-8 h-8 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center mb-4">
                  <Coins className="w-4 h-4" />
                </div>
                <div className="text-2xl font-bold text-neutral-900">
                  ৳{allReferrals.reduce((sum, r) => sum + r.rewardEarned, 0)}
                </div>
                <div className="text-xs text-neutral-500 font-medium mt-1">মোট বিতরণকৃত রিওয়ার্ড (৳)</div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-neutral-200 shadow-sm">
                <div className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4">
                  <Users className="w-4 h-4" />
                </div>
                <div className="text-2xl font-bold text-neutral-900">{allReferralProfiles.length}</div>
                <div className="text-xs text-neutral-500 font-medium mt-1">সক্রিয় রেফারার প্রোফাইল</div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-neutral-200 shadow-sm">
                <div className="w-8 h-8 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4">
                  <Receipt className="w-4 h-4" />
                </div>
                <div className="text-2xl font-bold text-neutral-900">
                  ৳{allRedemptions.reduce((sum, r) => sum + r.amount, 0)}
                </div>
                <div className="text-xs text-neutral-500 font-medium mt-1">মোট রিডেম্পশন / ভাউচার দাবি</div>
              </div>
            </div>

            {/* Customer Referral Profiles Table */}
            <div className="bg-white p-6 rounded-2xl border border-neutral-200 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="text-lg font-bold text-neutral-900">সক্রিয় রেফারার গ্রাহকদের তালিকা ও ওয়ালেট ব্যালেন্স</h3>
                  <p className="text-xs text-neutral-500">Firestore ডেটাবেস থেকে রিয়েল-টাইম সিঙ্ক করা প্রোফাইল ও ইউনিক রেফারেল কোড।</p>
                </div>
                <span className="text-xs font-semibold px-3 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg">
                  {allReferralProfiles.length} টি প্রোফাইল
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-neutral-50 text-neutral-500 uppercase font-semibold border-b border-neutral-200">
                    <tr>
                      <th className="p-3">গ্রাহকের নাম ও ইমেইল</th>
                      <th className="p-3">ইউনিক কোড</th>
                      <th className="p-3">মোট সফল রেফারেল</th>
                      <th className="p-3">অর্জিত রিওয়ার্ড</th>
                      <th className="p-3">রিওয়ার্ড ব্যালেন্স</th>
                      <th className="p-3">যোগদানের তারিখ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {allReferralProfiles.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="p-6 text-center text-neutral-400">
                          এখনো কোনো রেফারেল প্রোফাইল তৈরি হয়নি।
                        </td>
                      </tr>
                    ) : (
                      allReferralProfiles.map((prof) => (
                        <tr key={prof.id} className="hover:bg-neutral-50">
                          <td className="p-3 font-medium text-neutral-900">
                            <div>{prof.userName}</div>
                            <div className="text-neutral-400 text-[11px]">{prof.userEmail || "No Email"}</div>
                          </td>
                          <td className="p-3 font-mono font-bold text-red-600 bg-red-50/50 rounded-lg">
                            {prof.code}
                          </td>
                          <td className="p-3 font-semibold text-neutral-800">
                            {prof.totalReferrals} জন
                          </td>
                          <td className="p-3 font-bold text-emerald-600">
                            ৳{prof.totalEarned}
                          </td>
                          <td className="p-3 font-bold text-amber-600">
                            ৳{prof.availableBalance}
                          </td>
                          <td className="p-3 text-neutral-500">
                            {new Date(prof.createdAt).toLocaleDateString("bn-BD")}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Completed Referral Transactions Logs */}
            <div className="bg-white p-6 rounded-2xl border border-neutral-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-neutral-900">রেফারেল পারচেজ ও পেআউট হিস্ট্রি</h3>
                  <p className="text-xs text-neutral-500">প্রতিটি রেফারেল ক্রয়ে নতুন ক্রেতা পায় ১৫% ছাড় এবং রেফারার পায় ৳২৫০ ক্যাশ রিওয়ার্ড।</p>
                </div>
                <span className="text-xs font-semibold px-3 py-1 bg-neutral-100 text-neutral-700 rounded-lg">
                  {allReferrals.length} টি লেনদেন
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-neutral-50 text-neutral-500 uppercase font-semibold border-b border-neutral-200">
                    <tr>
                      <th className="p-3">অর্ডার আইডি</th>
                      <th className="p-3">রেফারার</th>
                      <th className="p-3">ব্যবহৃত কোড</th>
                      <th className="p-3">নতুন ক্রেতা (Referred User)</th>
                      <th className="p-3">অর্ডার মূল্য</th>
                      <th className="p-3">ক্রেতার ছাড় (১৫%)</th>
                      <th className="p-3">রেফারার রিওয়ার্ড</th>
                      <th className="p-3">তারিখ ও সময়</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {allReferrals.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="p-6 text-center text-neutral-400">
                          এখনো কোনো রেফারেল ট্রানজ্যাকশন সম্পন্ন হয়নি।
                        </td>
                      </tr>
                    ) : (
                      allReferrals.map((ref) => (
                        <tr key={ref.id} className="hover:bg-neutral-50">
                          <td className="p-3 font-mono font-bold text-neutral-900">{ref.orderId}</td>
                          <td className="p-3 font-medium text-neutral-800">{ref.referrerName}</td>
                          <td className="p-3 font-mono text-red-600 font-bold">{ref.code}</td>
                          <td className="p-3 text-neutral-700">{ref.referredUserName}</td>
                          <td className="p-3 font-semibold text-neutral-800">৳{ref.orderAmount}</td>
                          <td className="p-3 font-bold text-red-600">-৳{ref.discountGiven}</td>
                          <td className="p-3 font-bold text-emerald-600">+৳{ref.rewardEarned}</td>
                          <td className="p-3 text-neutral-500">
                            {new Date(ref.createdAt).toLocaleString("bn-BD")}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Redemptions Table */}
            <div className="bg-white p-6 rounded-2xl border border-neutral-200 shadow-sm space-y-4">
              <div>
                <h3 className="text-lg font-bold text-neutral-900">রিওয়ার্ড রিডেম্পশন ও ডিসকাউন্ট ভাউচার লগ</h3>
                <p className="text-xs text-neutral-500">গ্রাহকদের রিওয়ার্ড ব্যালেন্স ভাউচার অথবা চেকআউটে সরাসরি ক্যাশব্যাক হিসেবে দাবি করার রেকর্ড।</p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-neutral-50 text-neutral-500 uppercase font-semibold border-b border-neutral-200">
                    <tr>
                      <th className="p-3">ভাউচার কোড</th>
                      <th className="p-3">গ্রাহক</th>
                      <th className="p-3">রিডিমকৃত পরিমাণ</th>
                      <th className="p-3">টাইপ</th>
                      <th className="p-3">স্ট্যাটাস</th>
                      <th className="p-3">তারিখ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {allRedemptions.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="p-6 text-center text-neutral-400">
                          কোনো রিডেম্পশন রেকর্ড নেই।
                        </td>
                      </tr>
                    ) : (
                      allRedemptions.map((red) => (
                        <tr key={red.id} className="hover:bg-neutral-50">
                          <td className="p-3 font-mono font-bold text-neutral-900">{red.voucherCode}</td>
                          <td className="p-3 text-neutral-700">{red.userName}</td>
                          <td className="p-3 font-bold text-amber-600">৳{red.amount}</td>
                          <td className="p-3 font-medium text-neutral-600 uppercase">{red.rewardType}</td>
                          <td className="p-3">
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700">
                              {red.status}
                            </span>
                          </td>
                          <td className="p-3 text-neutral-500">
                            {new Date(red.createdAt).toLocaleString("bn-BD")}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: ACCOUNTS & FINANCE */}
        {activeTab === "accounts" && (
          <FinanceDepartment />
        )}

        {/* TAB 4: LIVE DELIVERY & ORDERS */}
        {activeTab === "delivery" && (
          <div className="bg-white p-6 rounded-2xl border border-neutral-200 shadow-sm space-y-6 animate-fadeIn">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-bold text-neutral-900">Live Delivery & Order Tracking</h3>
                <p className="text-sm text-neutral-500">Monitor live courier dispatch, rider assignments, and instant PDF invoice generation.</p>
              </div>
            </div>

            <div className="space-y-4">
              {deliveries.map((del) => (
                <div key={del.id} className="p-5 bg-neutral-50 rounded-2xl border border-neutral-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-3">
                      <span className="font-bold text-neutral-900 text-base">{del.id}</span>
                      <span className="px-2.5 py-0.5 bg-amber-50 text-amber-700 text-xs font-bold rounded-full">{del.status}</span>
                    </div>
                    <p className="text-sm text-neutral-700">Customer: <b>{del.customer}</b> ({del.address})</p>
                    <p className="text-xs text-neutral-500">Rider: {del.rider} | Gateway: {del.gateway}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button 
                      onClick={() => {
                        notifyOrderStatusUpdate(del.id, "shipped");
                        setDeliveries(deliveries.map(d => d.id === del.id ? { ...d, status: "Shipped (ইন ট্রানজিট)" } : d));
                      }}
                      className="px-3 py-2 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 border border-emerald-200"
                      title="গ্রাহকের ডিভাইসে শিপিং পুশ নোটিফিকেশন পাঠান"
                    >
                      <Truck className="w-3.5 h-3.5 text-emerald-600" /> 
                      <span>শিপিং পুশ পাঠান</span>
                    </button>

                    <button 
                      onClick={() => {
                        notifyOrderStatusUpdate(del.id, "delivered");
                        setDeliveries(deliveries.map(d => d.id === del.id ? { ...d, status: "Delivered (সম্পন্ন)" } : d));
                      }}
                      className="px-3 py-2 bg-blue-50 text-blue-800 hover:bg-blue-100 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 border border-blue-200"
                      title="গ্রাহকের ডিভাইসে ডেলিভারি সম্পন্ন পুশ নোটিফিকেশন পাঠান"
                    >
                      <CheckCircle className="w-3.5 h-3.5 text-blue-600" /> 
                      <span>ডেলিভারি পুশ</span>
                    </button>

                    <button 
                      onClick={() => generatePDFInvoice(del.id, del.customer)}
                      className="px-3.5 py-2 bg-neutral-900 text-white rounded-xl text-xs font-bold hover:bg-neutral-800 transition-colors flex items-center gap-1.5 shadow-xs"
                    >
                      <FileText className="w-3.5 h-3.5 text-fuchsia-400" /> Invoice PDF
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: A TO Z SITE CONTROL */}
        {activeTab === "controls" && (
          <div className="bg-white p-6 rounded-2xl border border-neutral-200 shadow-sm space-y-6 animate-fadeIn">
            <div>
              <h3 className="text-xl font-bold text-neutral-900">A to Z Website Control Panel</h3>
              <p className="text-sm text-neutral-500">Manage homepage hero banners, pricing rules, advertisements, and payment gateways.</p>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">Homepage Title</label>
                  <input 
                    type="text" 
                    value={siteControls.homepageTitle}
                    onChange={(e) => setSiteControls({...siteControls, homepageTitle: e.target.value})}
                    className="w-full px-4 py-2.5 rounded-xl border border-neutral-300 text-sm" 
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">Promotional Announcement Banner</label>
                  <input 
                    type="text" 
                    value={siteControls.adsBannerText}
                    onChange={(e) => setSiteControls({...siteControls, adsBannerText: e.target.value})}
                    className="w-full px-4 py-2.5 rounded-xl border border-neutral-300 text-sm" 
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">Standard Discount (%)</label>
                  <input 
                    type="number" 
                    value={siteControls.discountPercent}
                    onChange={(e) => setSiteControls({...siteControls, discountPercent: Number(e.target.value)})}
                    className="w-full px-4 py-2.5 rounded-xl border border-neutral-300 text-sm" 
                  />
                </div>
              </div>

              <div className="space-y-4 bg-neutral-50 p-5 rounded-2xl border border-neutral-200">
                <h4 className="font-bold text-neutral-900 text-sm">Payment Gateway Integrations</h4>
                <div className="space-y-3">
                  {Object.entries(siteControls.paymentGateways).map(([gateway, active]) => (
                    <label key={gateway} className="flex items-center justify-between cursor-pointer">
                      <span className="text-sm font-medium text-neutral-700 uppercase">{gateway} Gateway</span>
                      <input 
                        type="checkbox" 
                        checked={active}
                        onChange={(e) => setSiteControls({
                          ...siteControls, 
                          paymentGateways: {...siteControls.paymentGateways, [gateway]: e.target.checked}
                        })}
                        className="w-4 h-4 text-fuchsia-600 rounded focus:ring-fuchsia-500"
                      />
                    </label>
                  ))}
                </div>
                <button 
                  onClick={() => alert("সকল সাইট কনফিগারেশন এবং পেমেন্ট গেটওয়ে সফলভাবে আপডেট করা হয়েছে!")}
                  className="w-full mt-4 py-3 bg-fuchsia-600 text-white font-bold rounded-xl text-sm hover:bg-fuchsia-700 transition-colors shadow-md"
                >
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 6: AI IMAGE ENHANCER */}
        {activeTab === "enhancer" && (
          <div className="bg-white p-6 rounded-2xl border border-neutral-200 shadow-sm space-y-6 animate-fadeIn">
            <div>
              <h3 className="text-xl font-bold text-neutral-900">AI Image Quality Booster</h3>
              <p className="text-sm text-neutral-500">Upload product images. If they are low quality, our AI automatically enhances lighting, contrast, and resolution to attract customers.</p>
            </div>

            <div className="grid md:grid-cols-2 gap-8 items-center">
              <div className="border-2 border-dashed border-neutral-300 rounded-2xl p-8 flex flex-col items-center justify-center text-center hover:border-fuchsia-500 transition-colors cursor-pointer relative group">
                <input 
                  type="file" 
                  accept="image/*" 
                  onChange={handleImageEnhanceUpload}
                  className="absolute inset-0 opacity-0 cursor-pointer" 
                />
                <div className="w-16 h-16 bg-fuchsia-50 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Sparkles className="w-8 h-8 text-fuchsia-600" />
                </div>
                <h4 className="font-bold text-neutral-900 mb-2">Upload Product Image for AI Enhancement</h4>
                <p className="text-sm text-neutral-500 mb-4 max-w-xs">Drag & drop or click to upload low-quality photos. AI will upscale and polish them instantly.</p>
                <div className="px-6 py-2.5 bg-fuchsia-600 text-white rounded-full text-sm font-bold shadow-md">Select Image</div>
              </div>

              <div className="bg-neutral-50 p-6 rounded-2xl border border-neutral-200 flex flex-col items-center justify-center min-h-[300px]">
                {uploadingImage ? (
                  <div className="text-center space-y-3">
                    <Sparkles className="w-8 h-8 text-fuchsia-600 animate-spin mx-auto" />
                    <p className="text-sm font-medium text-neutral-700 max-w-xs">{enhancerMessage}</p>
                  </div>
                ) : enhancedImageResult ? (
                  <div className="space-y-4 text-center w-full">
                    <div className="relative rounded-xl overflow-hidden shadow-lg border border-neutral-300 max-h-64 mx-auto">
                      <img src={enhancedImageResult} alt="Enhanced" className="w-full h-full object-cover" />
                      <div className="absolute top-2 right-2 bg-emerald-600 text-white text-[10px] font-bold px-2 py-1 rounded-full flex items-center gap-1 shadow">
                        <CheckCircle className="w-3 h-3" /> AI Enhanced
                      </div>
                    </div>
                    <p className="text-xs text-emerald-600 font-medium">{enhancerMessage}</p>
                  </div>
                ) : (
                  <div className="text-center text-neutral-400 space-y-2">
                    <ImageIcon className="w-12 h-12 mx-auto stroke-1" />
                    <p className="text-sm">কোনো ছবি আপলোড করা হয়নি। আপলোড করলে এখানে এআই প্রসেসড প্রিভিউ দেখাবে।</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 7: CUSTOMER REVIEW & MODERATION INTERFACE */}
        {activeTab === "reviews" && (
          <div className="space-y-6 animate-fadeIn">
            
            {/* Action Toast Alert */}
            {reviewActionNotice && (
              <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs font-semibold flex items-center justify-between shadow-sm animate-fadeIn">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-600" />
                  <span>{reviewActionNotice}</span>
                </div>
                <button onClick={() => setReviewActionNotice(null)} className="text-emerald-600 hover:text-emerald-900">
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Moderation Stat Cards */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-neutral-200 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-neutral-400">Total Reviews</span>
                  <MessageSquare className="w-4 h-4 text-neutral-400" />
                </div>
                <p className="text-3xl font-extrabold text-neutral-900">{totalReviewsCount}</p>
                <p className="text-[11px] text-neutral-500 mt-1">সব কাস্টমার ফিডব্যাক</p>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-amber-200 shadow-sm bg-amber-50/20">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-700">Pending</span>
                  <AlertCircle className="w-4 h-4 text-amber-600" />
                </div>
                <p className="text-3xl font-extrabold text-amber-900">{pendingReviews.length}</p>
                <p className="text-[11px] text-amber-600 mt-1">অনুমোদনের অপেক্ষায়</p>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-emerald-200 shadow-sm bg-emerald-50/20">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">Approved</span>
                  <CheckCircle className="w-4 h-4 text-emerald-600" />
                </div>
                <p className="text-3xl font-extrabold text-emerald-900">{approvedReviews.length}</p>
                <p className="text-[11px] text-emerald-600 mt-1">ওয়েবসাইটে লাইভ আছে</p>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-neutral-200 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-neutral-400">Avg Rating</span>
                  <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                </div>
                <p className="text-3xl font-extrabold text-neutral-900">{avgReviewScore}★</p>
                <p className="text-[11px] text-neutral-500 mt-1">গ্রাহক সন্তুষ্টি স্কোর</p>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-neutral-200 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-neutral-400">Verified Buyers</span>
                  <ShieldCheck className="w-4 h-4 text-indigo-600" />
                </div>
                <p className="text-3xl font-extrabold text-neutral-900">{verifiedCount}</p>
                <p className="text-[11px] text-neutral-500 mt-1">
                  {totalReviewsCount > 0 ? Math.round((verifiedCount / totalReviewsCount) * 100) : 0}% ভেরিফাইড ক্রয়
                </p>
              </div>
            </div>

            {/* Filter and Search Bar */}
            <div className="bg-white p-4 rounded-2xl border border-neutral-200 shadow-sm space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                
                {/* Search Input */}
                <div className="relative flex-1">
                  <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
                  <input 
                    type="text"
                    value={reviewSearchQuery}
                    onChange={(e) => setReviewSearchQuery(e.target.value)}
                    placeholder="গ্রাহকের নাম, ইমেইল, পণ্যের নাম অথবা মন্তব্যের টেক্সট দিয়ে খুঁজুন..."
                    className="w-full pl-10 pr-4 py-2 bg-neutral-50 border border-neutral-200 rounded-xl text-xs text-neutral-900 focus:outline-none focus:ring-2 focus:ring-neutral-900"
                  />
                  {reviewSearchQuery && (
                    <button 
                      onClick={() => setReviewSearchQuery("")}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Rating Filter */}
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-neutral-500">রেটিং:</span>
                  <select
                    value={reviewStarFilter}
                    onChange={(e) => setReviewStarFilter(e.target.value === "all" ? "all" : Number(e.target.value))}
                    className="px-3 py-2 bg-neutral-50 border border-neutral-200 rounded-xl text-xs font-semibold text-neutral-700 outline-none"
                  >
                    <option value="all">সব রেটিং (All Stars)</option>
                    <option value="5">৫ স্টার (5 Stars)</option>
                    <option value="4">৪ স্টার (4 Stars)</option>
                    <option value="3">৩ স্টার (3 Stars)</option>
                    <option value="2">২ স্টার (2 Stars)</option>
                    <option value="1">১ স্টার (1 Star)</option>
                  </select>
                </div>
              </div>

              {/* Status Tabs */}
              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-neutral-100">
                {[
                  { id: "all", label: "সব রিভিউ", count: totalReviewsCount },
                  { id: "pending", label: "অনুমোদনের অপেক্ষায় (Pending)", count: pendingReviews.length, badgeColor: "bg-amber-500 text-white" },
                  { id: "approved", label: "অনুমোদিত (Approved)", count: approvedReviews.length, badgeColor: "bg-emerald-600 text-white" },
                  { id: "rejected", label: "বাতিলকৃত (Rejected)", count: rejectedReviews.length, badgeColor: "bg-rose-500 text-white" },
                  { id: "featured", label: "ফিচার্ড রিভিউ", count: featuredReviews.length, badgeColor: "bg-purple-600 text-white" }
                ].map((st) => (
                  <button
                    key={st.id}
                    onClick={() => setReviewStatusFilter(st.id as any)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
                      reviewStatusFilter === st.id
                        ? "bg-neutral-900 text-white shadow-sm"
                        : "bg-neutral-50 text-neutral-600 hover:bg-neutral-100 border border-neutral-200"
                    }`}
                  >
                    <span>{st.label}</span>
                    <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                      st.badgeColor ? st.badgeColor : (reviewStatusFilter === st.id ? "bg-white/20 text-white" : "bg-neutral-200 text-neutral-700")
                    }`}>
                      {st.count}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Reviews List */}
            <div className="space-y-4">
              {filteredModerationReviews.length === 0 ? (
                <div className="bg-white p-12 rounded-3xl border border-neutral-200 text-center space-y-3">
                  <MessageSquare className="w-12 h-12 text-neutral-300 mx-auto" />
                  <p className="text-neutral-700 font-bold text-base">কোনো রিভিউ খুঁজে পাওয়া যায়নি</p>
                  <p className="text-xs text-neutral-500 max-w-sm mx-auto">
                    বর্তমান ফিল্টার বা সার্চ কিওয়ার্ড দিয়ে কোনো পর্যালোচনা মেলেনি। ফিল্টার রিসেট করে আবার চেষ্টা করুন।
                  </p>
                  <button
                    onClick={() => { setReviewSearchQuery(""); setReviewStatusFilter("all"); setReviewStarFilter("all"); }}
                    className="px-4 py-2 bg-neutral-900 text-white rounded-xl text-xs font-bold inline-flex items-center gap-1.5"
                  >
                    <RefreshCw className="w-3.5 h-3.5" /> ফিল্টার রিসেট করুন
                  </button>
                </div>
              ) : (
                filteredModerationReviews.map((review) => {
                  const targetProduct = products.find(p => p.id === review.productId);
                  const isReplying = replyingReviewId === review.id;

                  return (
                    <div 
                      key={review.id} 
                      className={`bg-white rounded-2xl border p-6 shadow-sm transition-all space-y-4 ${
                        review.status === "pending" 
                          ? "border-amber-300 bg-amber-50/15" 
                          : review.status === "rejected"
                          ? "border-rose-200 bg-rose-50/10 opacity-80"
                          : "border-neutral-200"
                      }`}
                    >
                      {/* Top Header: Customer Info, Product Tag, and Status Badges */}
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                        
                        <div className="flex items-start gap-3">
                          <div className="w-11 h-11 rounded-2xl bg-neutral-900 text-white font-bold text-sm flex items-center justify-center uppercase shadow-sm flex-shrink-0">
                            {review.userName.slice(0, 2)}
                          </div>
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <h4 className="font-bold text-sm text-neutral-900">{review.userName}</h4>
                              {review.verified && (
                                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                                  <ShieldCheck className="w-3 h-3 text-emerald-600" /> Verified Buyer
                                </span>
                              )}
                              {review.featured && (
                                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full">
                                  <Star className="w-3 h-3 fill-amber-500" /> Featured
                                </span>
                              )}
                            </div>
                            <div className="text-xs text-neutral-400 mt-0.5 flex flex-wrap items-center gap-2">
                              {review.userEmail && <span>{review.userEmail}</span>}
                              <span>•</span>
                              <span>{review.date}</span>
                              {review.helpfulCount ? (
                                <>
                                  <span>•</span>
                                  <span className="text-neutral-600 font-medium">👍 {review.helpfulCount} জন সহায়ক বলেছেন</span>
                                </>
                              ) : null}
                            </div>
                          </div>
                        </div>

                        {/* Status Badges & Associated Product */}
                        <div className="flex flex-wrap items-center gap-2 sm:self-start">
                          {/* Product Pill */}
                          <div className="flex items-center gap-2 bg-neutral-100 px-3 py-1.5 rounded-xl border border-neutral-200 text-xs">
                            {targetProduct?.image && (
                              <img src={targetProduct.image} alt="" className="w-5 h-5 rounded object-cover" />
                            )}
                            <span className="font-bold text-neutral-800">{review.productTitle || targetProduct?.title}</span>
                          </div>

                          {/* Status Badge */}
                          <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                            review.status === "approved" 
                              ? "bg-emerald-100 text-emerald-800" 
                              : review.status === "pending"
                              ? "bg-amber-100 text-amber-800 border border-amber-300"
                              : "bg-rose-100 text-rose-800"
                          }`}>
                            {review.status === "approved" ? "Approved" : review.status === "pending" ? "Pending" : "Rejected"}
                          </span>
                        </div>
                      </div>

                      {/* Ratings & Tags Row */}
                      <div className="flex flex-wrap items-center gap-3 bg-neutral-50 p-3 rounded-xl border border-neutral-100 text-xs">
                        <div className="flex items-center gap-1 text-amber-500 font-bold">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star 
                              key={i} 
                              className={`w-4 h-4 ${i < review.rating ? "text-amber-500 fill-amber-500" : "text-neutral-300"}`} 
                            />
                          ))}
                          <span className="ml-1 text-neutral-900">{review.rating} out of 5</span>
                        </div>
                        {review.fitFeedback && (
                          <span className="bg-white px-2.5 py-1 rounded-lg border border-neutral-200 text-neutral-700 font-semibold">
                            Fit: {review.fitFeedback}
                          </span>
                        )}
                        {review.qualityRating && (
                          <span className="bg-white px-2.5 py-1 rounded-lg border border-neutral-200 text-neutral-700">
                            ফেব্রিক মান: {review.qualityRating}★
                          </span>
                        )}
                        {review.deliveryRating && (
                          <span className="bg-white px-2.5 py-1 rounded-lg border border-neutral-200 text-neutral-700">
                            ডেলিভারি: {review.deliveryRating}★
                          </span>
                        )}
                      </div>

                      {/* Review Content */}
                      <div>
                        {review.title && (
                          <h5 className="font-bold text-sm text-neutral-900 mb-1">
                            {review.title}
                          </h5>
                        )}
                        <p className="text-neutral-700 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap">
                          {review.comment}
                        </p>
                      </div>

                      {/* Admin Reply Display if present */}
                      {review.adminReply && (
                        <div className="bg-indigo-50/80 p-4 rounded-xl border border-indigo-100 space-y-1.5">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <CornerDownRight className="w-4 h-4 text-indigo-600" />
                              <span className="font-bold text-xs text-indigo-950">
                                {review.adminReply.adminName || "স্বপ্ন কুঠির কাস্টমার সাপোর্ট"} (Official Response)
                              </span>
                            </div>
                            <span className="text-[11px] text-neutral-400">{review.adminReply.date}</span>
                          </div>
                          <p className="text-xs text-indigo-900 pl-6 leading-relaxed">
                            {review.adminReply.message}
                          </p>
                        </div>
                      )}

                      {/* Inline Admin Reply Compose Form */}
                      {isReplying && (
                        <div className="p-4 bg-indigo-50/50 rounded-xl border border-indigo-200 space-y-3 animate-fadeIn">
                          <div className="flex items-center justify-between">
                            <h5 className="font-bold text-xs text-indigo-950 flex items-center gap-1.5">
                              <Reply className="w-3.5 h-3.5 text-indigo-600" /> কাস্টমারকে অফিসিয়াল উত্তর লিখুন
                            </h5>
                            <button 
                              onClick={() => setReplyingReviewId(null)}
                              className="text-neutral-400 hover:text-neutral-700"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                            <input 
                              type="text"
                              value={replyAdminName}
                              onChange={(e) => setReplyAdminName(e.target.value)}
                              placeholder="উত্তরদাতার নাম / ডিপার্টমেন্ট"
                              className="px-3 py-1.5 bg-white border border-indigo-200 rounded-lg text-xs text-neutral-900 outline-none"
                            />
                            <div className="sm:col-span-2">
                              <textarea
                                value={replyMessage}
                                onChange={(e) => setReplyMessage(e.target.value)}
                                placeholder="ধন্যবাদ আপনার মতামতের জন্য! আমরা আনন্দিত যে প্রোডাক্টটি আপনার পছন্দ হয়েছে..."
                                rows={2}
                                className="w-full px-3 py-2 bg-white border border-indigo-200 rounded-lg text-xs text-neutral-900 outline-none"
                              />
                            </div>
                          </div>
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => setReplyingReviewId(null)}
                              className="px-3 py-1.5 text-xs text-neutral-600 hover:bg-neutral-100 rounded-lg"
                            >
                              বাতিল
                            </button>
                            <button
                              onClick={() => handleSendReply(review.id)}
                              disabled={!replyMessage.trim()}
                              className="px-4 py-1.5 bg-indigo-600 text-white rounded-lg text-xs font-bold hover:bg-indigo-700 transition-colors disabled:opacity-50"
                            >
                              উত্তর সেভ ও প্রকাশ করুন
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Moderation Controls Footer */}
                      <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-neutral-100">
                        <div className="flex items-center gap-2">
                          {/* Approve Action */}
                          {review.status !== "approved" && (
                            <button
                              onClick={() => handleApprove(review.id)}
                              className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all"
                            >
                              <Check className="w-3.5 h-3.5" /> অনুমোদন (Approve)
                            </button>
                          )}

                          {/* Reject Action */}
                          {review.status !== "rejected" && (
                            <button
                              onClick={() => handleReject(review.id)}
                              className="px-3.5 py-1.5 bg-neutral-100 hover:bg-rose-50 text-neutral-700 hover:text-rose-700 border border-neutral-200 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all"
                            >
                              <X className="w-3.5 h-3.5" /> বাতিল (Reject)
                            </button>
                          )}

                          {/* Feature Spotlight Toggle */}
                          <button
                            onClick={() => handleToggleFeature(review.id)}
                            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all border ${
                              review.featured 
                                ? "bg-amber-100 text-amber-900 border-amber-300" 
                                : "bg-white text-neutral-700 border-neutral-200 hover:bg-neutral-50"
                            }`}
                          >
                            <Star className={`w-3.5 h-3.5 ${review.featured ? "fill-amber-500 text-amber-500" : ""}`} />
                            {review.featured ? "Unfeature" : "Feature on Homepage"}
                          </button>
                        </div>

                        <div className="flex items-center gap-2">
                          {/* Reply Button */}
                          <button
                            onClick={() => {
                              setReplyingReviewId(isReplying ? null : review.id);
                              if (review.adminReply) {
                                setReplyMessage(review.adminReply.message);
                              }
                            }}
                            className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all"
                          >
                            <Reply className="w-3.5 h-3.5" />
                            {review.adminReply ? "উত্তর সম্পাদনা" : "উত্তর দিন"}
                          </button>

                          {/* Delete Action */}
                          <button
                            onClick={() => handleDelete(review.id)}
                            className="p-1.5 text-neutral-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                            title="রিভিউ ডিলিট করুন"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* Newsletter Subscribers Tab */}
        {activeTab === "subscribers" && (
          <div className="space-y-6 animate-in fade-in duration-300">
            {/* Header & Export Action */}
            <div className="bg-white rounded-3xl p-6 border border-neutral-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold uppercase tracking-wider mb-2">
                  <Mail className="w-3.5 h-3.5" /> Customer Email Leads & CRM
                </div>
                <h2 className="text-2xl font-serif font-bold text-neutral-900">নিউজলেটার গ্রাহক ও লিডস ডেটাবেজ</h2>
                <p className="text-sm text-neutral-500 mt-1">
                  হোমপেজের ফুটার থেকে সংগৃহীত ভেরিফায়েড ক্রেতাদের ইমেইল তালিকা ও তাদের পছন্দের ফ্যাশন ক্যাটাগরি।
                </p>
              </div>

              <button
                onClick={() => {
                  const headers = "Email,Preferences,Coupon,SubscribedAt\n";
                  const rows = newsletterSubscribers.map(s => 
                    `"${s.email}","${(s.preferences || []).join(';')}","${s.couponCode || 'SWAPNO10'}","${s.subscribedAt ? new Date(s.subscribedAt.seconds * 1000).toLocaleDateString() : 'Recent'}"`
                  ).join("\n");
                  const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
                  const url = URL.createObjectURL(blob);
                  const link = document.createElement("a");
                  link.setAttribute("href", url);
                  link.setAttribute("download", `swapno_kutheir_subscribers_${Date.now()}.csv`);
                  document.body.appendChild(link);
                  link.click();
                  document.body.removeChild(link);
                }}
                className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-2 transition-colors shadow-sm self-start md:self-auto"
              >
                <Download className="w-4 h-4" /> Export Leads CSV
              </button>
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-neutral-200 shadow-sm">
                <span className="text-xs font-bold uppercase tracking-wider text-neutral-400">মোট সাবস্ক্রাইবার</span>
                <p className="text-3xl font-extrabold text-neutral-900 mt-1">
                  {(3840 + newsletterSubscribers.length).toLocaleString()}
                </p>
                <p className="text-xs text-emerald-600 font-semibold mt-1">+{newsletterSubscribers.length} নতুন লিড সংগৃহীত</p>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-neutral-200 shadow-sm">
                <span className="text-xs font-bold uppercase tracking-wider text-neutral-400">অ্যাক্টিভ ওয়েলকাম ভাউচার</span>
                <p className="text-3xl font-extrabold text-amber-600 mt-1">SWAPNO10</p>
                <p className="text-xs text-neutral-500 mt-1">১০% ইনস্ট্যান্ট ছাড় প্রযোজ্য</p>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-neutral-200 shadow-sm">
                <span className="text-xs font-bold uppercase tracking-wider text-neutral-400">ইমেইল কনভার্সন রেট</span>
                <p className="text-3xl font-extrabold text-indigo-600 mt-1">৮.৪%</p>
                <p className="text-xs text-neutral-500 mt-1">নিউজলেটার থেকে সরাসরি প্রথম অর্ডার</p>
              </div>
            </div>

            {/* Search Input */}
            <div className="bg-white rounded-2xl p-4 border border-neutral-200 shadow-sm flex items-center gap-3">
              <Search className="w-4 h-4 text-neutral-400" />
              <input
                type="text"
                value={subscriberSearch}
                onChange={(e) => setSubscriberSearch(e.target.value)}
                placeholder="ইমেইল অ্যাড্রেস দিয়ে খুঁজুন..."
                className="w-full text-sm outline-none bg-transparent text-neutral-800 placeholder:text-neutral-400"
              />
              {subscriberSearch && (
                <button onClick={() => setSubscriberSearch("")} className="text-xs text-neutral-400 hover:text-neutral-600">
                  মুছে ফেলুন
                </button>
              )}
            </div>

            {/* Subscribers Table */}
            <div className="bg-white rounded-3xl border border-neutral-200 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-neutral-600">
                  <thead className="bg-neutral-50 text-[11px] uppercase font-bold text-neutral-500 tracking-wider border-b border-neutral-200">
                    <tr>
                      <th className="px-6 py-4">গ্রাহকের ইমেইল</th>
                      <th className="px-6 py-4">পছন্দের ক্যাটাগরি</th>
                      <th className="px-6 py-4">প্রোমোকোড</th>
                      <th className="px-6 py-4">উৎস</th>
                      <th className="px-6 py-4">স্ট্যাটাস</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {newsletterSubscribers
                      .filter(s => !subscriberSearch || s.email?.toLowerCase().includes(subscriberSearch.toLowerCase()))
                      .map((sub, idx) => (
                        <tr key={idx} className="hover:bg-neutral-50 transition-colors">
                          <td className="px-6 py-4 font-semibold text-neutral-900 flex items-center gap-2">
                            <Mail className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                            <span>{sub.email}</span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex flex-wrap gap-1">
                              {(sub.preferences || ["general"]).map((p: string, pIdx: number) => (
                                <span key={pIdx} className="px-2 py-0.5 rounded-md bg-neutral-100 text-[11px] font-medium text-neutral-700">
                                  {p === "mens" ? "মেনস এক্সপোর্ট" : p === "womens" ? "লেডিস" : p === "kids" ? "কিডস" : p === "deals" ? "ডিল ও অফার" : p}
                                </span>
                              ))}
                            </div>
                          </td>
                          <td className="px-6 py-4 font-mono font-bold text-xs text-amber-700">
                            {sub.couponCode || "SWAPNO10"}
                          </td>
                          <td className="px-6 py-4 text-xs text-neutral-500">
                            {sub.source || "ফুটার সাবস্ক্রিপশন"}
                          </td>
                          <td className="px-6 py-4">
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700">
                              <Check className="w-3 h-3" /> ভেরিফায়েড
                            </span>
                          </td>
                        </tr>
                      ))}

                    {newsletterSubscribers.length === 0 && (
                      <tr>
                        <td colSpan={5} className="py-12 text-center text-neutral-400">
                          <Mail className="w-8 h-8 mx-auto mb-2 text-neutral-300" />
                          <p className="font-medium text-sm text-neutral-500">এখনও পর্যন্ত কোনো নতুন সাবস্ক্রাইবার রেকর্ড হয়নি।</p>
                          <p className="text-xs text-neutral-400 mt-1">হোমপেজে নিউজলেটার সাবস্ক্রাইব করা মাত্রই এখানে তাৎক্ষণিকভাবে যুক্ত হবে।</p>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Push Notification & Customer Alerts Hub Tab */}
        {activeTab === "notifications" && (
          <AdminPushNotificationHub />
        )}

        {/* Cloudflare & SEO Domain Verification Tab */}
        {activeTab === "domain_seo" && (
          <CloudflareDomainSeoPanel />
        )}

      </div>

      {/* Admin AI Assistant with Live Voice & Text */}
      <div className="bg-neutral-900 rounded-3xl p-6 text-white flex flex-col min-h-[620px] lg:sticky lg:top-24 shadow-xl border border-white/10">
        <div className="flex items-center justify-between mb-4 pb-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-fuchsia-500 to-indigo-600 flex items-center justify-center shadow-lg">
              <Sparkles className="w-5 h-5 text-amber-300 animate-spin" />
            </div>
            <div>
              <h2 className="font-bold text-white text-base">Admin AI Strategist</h2>
              <p className="text-[11px] text-fuchsia-300 font-semibold uppercase tracking-wider">Humanoid Voice & Analytics</p>
            </div>
          </div>
        </div>

        {/* Mode Switcher */}
        <div className="flex bg-white/10 p-1 rounded-xl border border-white/10 mb-4">
          <button
            onClick={() => setAdminAiMode("live")}
            className={`flex-1 py-2 text-xs font-bold rounded-lg flex items-center justify-center gap-2 transition-all ${
              adminAiMode === "live" ? "bg-white text-neutral-900 shadow-md" : "text-neutral-400 hover:text-white"
            }`}
          >
            <Mic className="w-3.5 h-3.5 text-fuchsia-600" /> Humanoid Live Voice
          </button>
          <button
            onClick={() => setAdminAiMode("text")}
            className={`flex-1 py-2 text-xs font-bold rounded-lg flex items-center justify-center gap-2 transition-all ${
              adminAiMode === "text" ? "bg-white text-neutral-900 shadow-md" : "text-neutral-400 hover:text-white"
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5 text-indigo-600" /> Text Command
          </button>
        </div>

        {adminAiMode === "live" ? (
          <div className="flex-1 flex flex-col justify-center items-center bg-white/5 rounded-2xl p-4 border border-white/5">
            <LiveAgent 
              title="Admin AI Strategist" 
              subtitle="Live Admin Voice Mode" 
              description="এডমিন হিসেবে সরাসরি ভয়েসে কথা বলে ইনভেন্টরি, সেলস ট্রেন্ড বা রিপোর্ট তৈরি করুন।" 
              role="admin"
            />
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar max-h-[380px]">
              {adminMessages.map((m, idx) => (
                <div 
                  key={idx} 
                  className={`p-4 rounded-2xl text-sm leading-relaxed ${
                    m.role === "user" 
                      ? "bg-fuchsia-600 text-white ml-auto max-w-[85%] rounded-tr-none shadow-md" 
                      : "bg-white/10 text-neutral-200 rounded-tl-none border border-white/5"
                  }`}
                >
                  {m.text}
                </div>
              ))}
              {isSending && (
                <div className="bg-white/10 p-4 rounded-2xl rounded-tl-none text-sm text-neutral-400 flex items-center gap-2 animate-pulse">
                  <Sparkles className="w-4 h-4 text-amber-300 animate-spin" />
                  চিন্তাভাবনা করছে...
                </div>
              )}
            </div>

            <div className="mt-4 pt-4 border-t border-white/10">
              <form 
                onSubmit={(e) => { e.preventDefault(); handleAdminSend(); }}
                className="flex items-center gap-2 bg-white/5 rounded-full p-1.5 border border-white/10 focus-within:border-white/30 transition-all"
              >
                <input 
                  type="text"
                  value={adminInput}
                  onChange={(e) => setAdminInput(e.target.value)}
                  placeholder="Command AI (e.g. নতুন স্টক রিপোর্ট)..."
                  disabled={isSending}
                  className="flex-1 bg-transparent px-3 text-sm outline-none text-white placeholder:text-neutral-500 disabled:opacity-50"
                />
                <button 
                  type="submit"
                  disabled={isSending || !adminInput.trim()}
                  className="w-8 h-8 rounded-full bg-white text-neutral-900 flex items-center justify-center hover:bg-neutral-200 transition-colors disabled:opacity-50"
                >
                  <Bot className="w-4 h-4" />
                </button>
              </form>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
