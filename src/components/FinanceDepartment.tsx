import { useState } from "react";
import { 
  DollarSign, TrendingUp, TrendingDown, ArrowUpRight, ArrowDownRight, 
  MapPin, Building2, CreditCard, Download, Plus, Search, Filter, 
  Calendar, PieChart as PieChartIcon, Wallet, Landmark, Receipt, 
  Activity, CheckCircle2, Clock, AlertTriangle, FileText, Phone, 
  ShieldCheck, RefreshCw
} from "lucide-react";
import { 
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend 
} from "recharts";
import jsPDF from "jspdf";

export interface Supplier {
  id: number;
  name: string;
  location: string;
  district: string;
  category: string;
  contactPerson: string;
  phone: string;
  rating: string;
  totalSupplied: number;
  totalSuppliedFormatted: string;
  dueAmount: number;
  dueAmountFormatted: string;
  paymentStatus: "Paid" | "Partial Due" | "Overdue";
  lastPaymentMethod: string;
  leadTime: string;
}

export interface PaymentTransaction {
  id: string;
  type: "inflow" | "outflow";
  title: string;
  party: string;
  category: string;
  amount: number;
  amountFormatted: string;
  date: string;
  method: "bKash Merchant" | "Nagad Business" | "Rocket" | "Bank Wire" | "Corporate Card" | "Cash on Delivery";
  status: "Completed" | "Processing" | "Pending Approval";
  referenceId: string;
  location: string;
}

export default function FinanceDepartment() {
  const [subTab, setSubTab] = useState<"overview" | "payments" | "suppliers" | "reports">("overview");
  const [timeframe, setTimeframe] = useState<"month" | "quarter" | "year">("month");
  
  // Search & Filters
  const [paymentSearch, setPaymentSearch] = useState("");
  const [paymentTypeFilter, setPaymentTypeFilter] = useState<"all" | "inflow" | "outflow">("all");
  const [paymentMethodFilter, setPaymentMethodFilter] = useState<string>("all");
  const [supplierSearch, setSupplierSearch] = useState("");
  const [supplierDistrictFilter, setSupplierDistrictFilter] = useState<string>("all");

  // Suppliers State
  const [suppliers, setSuppliers] = useState<Supplier[]>([
    {
      id: 1,
      name: "Apex Denim & Cotton Mills",
      location: "টঙ্গী ইন্ডাস্ট্রিয়াল জোন, গাজীপুর",
      district: "Gazipur",
      category: "Export Denim Fabric",
      contactPerson: "রফিকুল আলম (ডিরেক্টর)",
      phone: "+880 1711-209845",
      rating: "4.9/5",
      totalSupplied: 450000,
      totalSuppliedFormatted: "৳৪,৫০,০০০",
      dueAmount: 45000,
      dueAmountFormatted: "৳৪৫,০০০",
      paymentStatus: "Partial Due",
      lastPaymentMethod: "bKash Merchant",
      leadTime: "৩ দিন"
    },
    {
      id: 2,
      name: "Bengal Garments & Trims Ltd",
      location: "আগ্রাবাদ কমার্শিয়াল এরিয়া, চট্টগ্রাম",
      district: "Chittagong",
      category: "Zippers, Buttons & Accessories",
      contactPerson: "মেহরীন কবির (হেড অফ সেলস)",
      phone: "+880 1819-334455",
      rating: "4.8/5",
      totalSupplied: 280000,
      totalSuppliedFormatted: "৳২,৮০,০০০",
      dueAmount: 25000,
      dueAmountFormatted: "৳২৫,০০০",
      paymentStatus: "Partial Due",
      lastPaymentMethod: "Bank Wire (City Bank)",
      leadTime: "৪ দিন"
    },
    {
      id: 3,
      name: "Sylhet Silk & Organic Loom",
      location: "জিন্দাবাজার টেক্সটাইল হাব, সিলেট",
      district: "Sylhet",
      category: "Pure Silk & Handloom Yarns",
      contactPerson: "ফারুক আহমেদ (ম্যানেজার)",
      phone: "+880 1912-778899",
      rating: "4.9/5",
      totalSupplied: 190000,
      totalSuppliedFormatted: "৳১,৯০,০০০",
      dueAmount: 0,
      dueAmountFormatted: "৳০ (পরিশোধিত)",
      paymentStatus: "Paid",
      lastPaymentMethod: "Nagad Business",
      leadTime: "২ দিন"
    },
    {
      id: 4,
      name: "Narayanganj Knit & Dyeing Enclave",
      location: "ফতুল্লা এক্সপোর্ট জোন, নারায়ণগঞ্জ",
      district: "Narayanganj",
      category: "Cotton Combed & Premium Dyeing",
      contactPerson: "জাহাঙ্গীর হোসেন (অপারেশনস হেড)",
      phone: "+880 1611-998877",
      rating: "4.7/5",
      totalSupplied: 315000,
      totalSuppliedFormatted: "৳৩,১৫,০০০",
      dueAmount: 50000,
      dueAmountFormatted: "৳৫০,০০০",
      paymentStatus: "Partial Due",
      lastPaymentMethod: "Bank Wire (Islami Bank)",
      leadTime: "৩ দিন"
    },
    {
      id: 5,
      name: "Dhaka Trim & Eco Packaging Works",
      location: "মিরপুর-১ ইন্ডাস্ট্রিয়াল বেল্ট, ঢাকা",
      district: "Dhaka",
      category: "Custom Embossed Packaging & Tags",
      contactPerson: "সেলিম রেজা (প্রোপ্রাইটর)",
      phone: "+880 1515-667788",
      rating: "4.6/5",
      totalSupplied: 110000,
      totalSuppliedFormatted: "৳১,১০,০০০",
      dueAmount: 0,
      dueAmountFormatted: "৳০ (পরিশোধিত)",
      paymentStatus: "Paid",
      lastPaymentMethod: "Rocket Wallet",
      leadTime: "১ দিন"
    }
  ]);

  // Payment Transactions State
  const [transactions, setTransactions] = useState<PaymentTransaction[]>([
    {
      id: "TXN-88401",
      type: "outflow",
      title: "ডেনিম ফ্যাব্রিক প্রকিউরমেন্ট পেমেন্ট",
      party: "Apex Denim & Cotton Mills",
      category: "Raw Material",
      amount: 120000,
      amountFormatted: "৳১,২০,০০০",
      date: "2026-08-28 14:30",
      method: "bKash Merchant",
      status: "Completed",
      referenceId: "BKASH-PAY-98201",
      location: "টঙ্গী, গাজীপুর"
    },
    {
      id: "TXN-88402",
      type: "inflow",
      title: "কাস্টমার অনলাইন অর্ডার রেভিনিউ ব্যাচ #১২২",
      party: "Retail Customers (bKash & Nagad Inflow)",
      category: "Sales Revenue",
      amount: 185000,
      amountFormatted: "৳১,৮৫,০০০",
      date: "2026-08-28 11:15",
      method: "bKash Merchant",
      status: "Completed",
      referenceId: "GATEWAY-BATCH-890",
      location: "ঢাকা অনলাইন হাব"
    },
    {
      id: "TXN-88403",
      type: "outflow",
      title: "ডিজিটাল অ্যাডভারটাইজিং অ্যান্ড মেটা ক্যাম্পেইন",
      party: "Meta Ads / Google Media Global",
      category: "Marketing",
      amount: 35000,
      amountFormatted: "৳৩৫,০০০",
      date: "2026-08-27 18:45",
      method: "Corporate Card",
      status: "Completed",
      referenceId: "VISA-CORP-4402",
      location: "ডাবলিন / গ্লোবাল"
    },
    {
      id: "TXN-88404",
      type: "outflow",
      title: "ফতুল্লা ডাইং প্রসেসিং চার্জেস",
      party: "Narayanganj Knit & Dyeing",
      category: "Manufacturing",
      amount: 65000,
      amountFormatted: "৳৬৫,০০০",
      date: "2026-08-26 16:20",
      method: "Bank Wire",
      status: "Completed",
      referenceId: "IBBL-NPSB-77192",
      location: "নারায়ণগঞ্জ"
    },
    {
      id: "TXN-88405",
      type: "inflow",
      title: "রেডএক্স কুরিয়ার সিওডি রিকনসিলিয়েশন",
      party: "RedX Logistics Bangladesh",
      category: "COD Settlement",
      amount: 94000,
      amountFormatted: "৳৯৪,০০০",
      date: "2026-08-25 10:00",
      method: "Bank Wire",
      status: "Completed",
      referenceId: "REDX-SETTLE-554",
      location: "ঢাকা সেন্ট্রাল"
    },
    {
      id: "TXN-88406",
      type: "outflow",
      title: "জিপার ও ট্রিমস অ্যাডভান্স পেমেন্ট",
      party: "Bengal Garments & Trims Ltd",
      category: "Accessories",
      amount: 45000,
      amountFormatted: "৳৪৫,০০০",
      date: "2026-08-24 15:10",
      method: "Nagad Business",
      status: "Completed",
      referenceId: "NAGAD-BUS-33102",
      location: "চট্টগ্রাম"
    }
  ]);

  // Selected supplier for settlement modal
  const [settleSupplier, setSettleSupplier] = useState<Supplier | null>(null);
  const [settleAmount, setSettleAmount] = useState("");
  const [settleMethod, setSettleMethod] = useState<PaymentTransaction["method"]>("bKash Merchant");
  const [notification, setNotification] = useState<string | null>(null);

  // New Supplier Modal
  const [showAddSupplierModal, setShowAddSupplierModal] = useState(false);
  const [newSupplier, setNewSupplier] = useState({
    name: "",
    location: "",
    district: "Dhaka",
    category: "",
    contactPerson: "",
    phone: "",
    rating: "4.8/5",
    totalSupplied: "",
    dueAmount: ""
  });

  // Financial Chart Data
  const monthlyFinancialPerformance = [
    { month: "Mar", revenue: 520000, expense: 340000, netProfit: 180000 },
    { month: "Apr", revenue: 610000, expense: 390000, netProfit: 220000 },
    { month: "May", revenue: 680000, expense: 420000, netProfit: 260000 },
    { month: "Jun", revenue: 740000, expense: 450000, netProfit: 290000 },
    { month: "Jul", revenue: 790000, expense: 470000, netProfit: 320000 },
    { month: "Aug", revenue: 845000, expense: 485000, netProfit: 360000 },
  ];

  const expenseCategoryBreakdown = [
    { name: "ফ্যাব্রিক ও সুতা প্রকিউরমেন্ট", value: 210000, color: "#8b5cf6" },
    { name: "ম্যানুফ্যাকচারিং ও ডাইং", value: 95000, color: "#ec4899" },
    { name: "মার্কেটিং ও মেটা ক্যাম্পেইন", value: 55000, color: "#f59e0b" },
    { name: "কুরিয়ার ও লজিস্টিকস ফ্রেইট", value: 45000, color: "#3b82f6" },
    { name: "কর্মচারী বেতন ও ওভারহেড", value: 80000, color: "#10b981" },
  ];

  const paymentGatewayShare = [
    { name: "bKash Merchant", value: 42, color: "#e11d48", amount: "৳৩,৫৪,৯০০" },
    { name: "Nagad Business", value: 26, color: "#f97316", amount: "৳২,১৯,৭০০" },
    { name: "Bank Transfer", value: 16, color: "#0284c7", amount: "৳১,৩৫,২০০" },
    { name: "Cards (Visa/Mastercard)", value: 10, color: "#6366f1", amount: "৳৮৪,৫০০" },
    { name: "Cash on Delivery", value: 6, color: "#64748b", amount: "৳৫০,৭০০" },
  ];

  // Helper to show notification
  const triggerNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 4000);
  };

  // Settle supplier payment
  const handleSettlePayment = () => {
    if (!settleSupplier) return;
    const payVal = parseFloat(settleAmount) || 0;
    if (payVal <= 0) {
      alert("সঠিক পেমেন্টের পরিমাণ দিন");
      return;
    }

    const newDue = Math.max(0, settleSupplier.dueAmount - payVal);
    const newStatus = newDue === 0 ? "Paid" : "Partial Due";

    setSuppliers(prev => prev.map(s => {
      if (s.id === settleSupplier.id) {
        return {
          ...s,
          dueAmount: newDue,
          dueAmountFormatted: newDue === 0 ? "৳০ (পরিশোধিত)" : `৳${newDue.toLocaleString("bn-BD")}`,
          paymentStatus: newStatus,
          lastPaymentMethod: settleMethod
        };
      }
      return s;
    }));

    // Record as new transaction
    const newTxnId = `TXN-${Math.floor(10000 + Math.random() * 90000)}`;
    const newTxn: PaymentTransaction = {
      id: newTxnId,
      type: "outflow",
      title: `সাপ্লায়ার পেমেন্ট সেটেলমেন্ট - ${settleSupplier.name}`,
      party: settleSupplier.name,
      category: "Supplier Settlement",
      amount: payVal,
      amountFormatted: `৳${payVal.toLocaleString("bn-BD")}`,
      date: new Date().toISOString().replace("T", " ").substring(0, 16),
      method: settleMethod,
      status: "Completed",
      referenceId: `SETTLE-${Math.floor(100000 + Math.random() * 900000)}`,
      location: settleSupplier.location
    };

    setTransactions(prev => [newTxn, ...prev]);
    setSettleSupplier(null);
    setSettleAmount("");
    triggerNotification(`সফলভাবে ৳${payVal.toLocaleString("bn-BD")} টাকা ${settleSupplier.name}-কে পরিশোধ করা হয়েছে (${settleMethod})।`);
  };

  // Add new supplier handler
  const handleCreateSupplier = () => {
    if (!newSupplier.name || !newSupplier.location) {
      alert("সাপ্লায়ারের নাম এবং লোকেশন দিন");
      return;
    }

    const totalVal = parseFloat(newSupplier.totalSupplied) || 0;
    const dueVal = parseFloat(newSupplier.dueAmount) || 0;

    const created: Supplier = {
      id: suppliers.length + 1,
      name: newSupplier.name,
      location: newSupplier.location,
      district: newSupplier.district,
      category: newSupplier.category || "General Fabrics & Trims",
      contactPerson: newSupplier.contactPerson || "ম্যানেজার",
      phone: newSupplier.phone || "+880 1700-000000",
      rating: newSupplier.rating || "4.8/5",
      totalSupplied: totalVal,
      totalSuppliedFormatted: `৳${totalVal.toLocaleString("bn-BD")}`,
      dueAmount: dueVal,
      dueAmountFormatted: dueVal === 0 ? "৳০ (পরিশোধিত)" : `৳${dueVal.toLocaleString("bn-BD")}`,
      paymentStatus: dueVal === 0 ? "Paid" : "Partial Due",
      lastPaymentMethod: "Bank Wire",
      leadTime: "৩ দিন"
    };

    setSuppliers(prev => [...prev, created]);
    setShowAddSupplierModal(false);
    setNewSupplier({
      name: "",
      location: "",
      district: "Dhaka",
      category: "",
      contactPerson: "",
      phone: "",
      rating: "4.8/5",
      totalSupplied: "",
      dueAmount: ""
    });
    triggerNotification(`নতুন সাপ্লায়ার হাব "${created.name}" সফলভাবে রেজিস্টার করা হয়েছে।`);
  };

  // Generate Executive Financial Performance PDF
  const generateFinancialReportPDF = () => {
    const doc = new jsPDF();
    
    // Header
    doc.setFillColor(23, 23, 23);
    doc.rect(0, 0, 210, 40, "F");
    
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(20);
    doc.text("SWAPNO KUTHEIR (স্বপ্ন কুঠির)", 105, 18, { align: "center" });
    
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text("Enterprise Finance & Accounts Department • Performance Audit Report", 105, 26, { align: "center" });
    doc.text(`Generated: ${new Date().toLocaleString()} | Period: Q3 FY-2026`, 105, 33, { align: "center" });

    // Executive Summary Block
    doc.setTextColor(23, 23, 23);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.text("1. Executive Financial Performance Summary", 15, 52);

    doc.setFillColor(248, 250, 252);
    doc.roundedRect(15, 58, 180, 40, 3, 3, "F");

    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.text("Gross Revenue:", 22, 68);
    doc.setFont("helvetica", "normal");
    doc.text("BDT 8,45,000 (+18.4% MoM)", 70, 68);

    doc.setFont("helvetica", "bold");
    doc.text("Operating & Supply Costs:", 22, 76);
    doc.setFont("helvetica", "normal");
    doc.text("BDT 4,85,000 (Controlled)", 70, 76);

    doc.setFont("helvetica", "bold");
    doc.text("Net Profit:", 22, 84);
    doc.setFont("helvetica", "normal");
    doc.text("BDT 3,60,000 (Margin: 42.6%)", 70, 84);

    doc.setFont("helvetica", "bold");
    doc.text("Outstanding Accounts Payable:", 22, 92);
    doc.setFont("helvetica", "normal");
    doc.text("BDT 1,20,000 (Across 3 active suppliers)", 70, 92);

    // Supplier Liabilities Section
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.text("2. Supplier Locations & Procurement Status", 15, 110);

    doc.setFillColor(240, 240, 240);
    doc.rect(15, 116, 180, 8, "F");
    doc.setFontSize(9);
    doc.text("Supplier / Hub", 18, 121);
    doc.text("District / Location", 75, 121);
    doc.text("Total Volume", 130, 121);
    doc.text("Due Balance", 165, 121);

    let yPos = 130;
    doc.setFont("helvetica", "normal");
    suppliers.forEach((s) => {
      doc.text(s.name.substring(0, 30), 18, yPos);
      doc.text(s.district, 75, yPos);
      doc.text(`BDT ${s.totalSupplied.toLocaleString()}`, 130, yPos);
      doc.text(`BDT ${s.dueAmount.toLocaleString()}`, 165, yPos);
      yPos += 7;
    });

    // Payment Gateways & Inflow Breakdown
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.text("3. Multi-Channel Payment Inflow Share", 15, yPos + 10);

    yPos += 18;
    paymentGatewayShare.forEach(pg => {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.text(`${pg.name} (${pg.value}%):`, 18, yPos);
      doc.setFont("helvetica", "normal");
      doc.text(`${pg.amount} collected`, 75, yPos);
      yPos += 6;
    });

    // Sign off
    doc.setDrawColor(200, 200, 200);
    doc.line(15, 260, 80, 260);
    doc.line(130, 260, 195, 260);
    doc.setFontSize(8);
    doc.text("Chief Financial Officer (CFO)", 25, 266);
    doc.text("Managing Director / Admin", 142, 266);

    doc.save(`SwapnoKutheir_Financial_Audit_${new Date().toISOString().slice(0, 10)}.pdf`);
    triggerNotification("এক্সিকিউটিভ ফিন্যান্সিয়াল পারফরম্যান্স অডিট রিপোর্ট (PDF) ডাউনলোড সম্পন্ন হয়েছে!");
  };

  // Generate Single Payment Voucher PDF
  const generatePaymentVoucherPDF = (txn: PaymentTransaction) => {
    const doc = new jsPDF();
    doc.setFillColor(23, 23, 23);
    doc.rect(0, 0, 210, 32, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.text("SWAPNO KUTHEIR • OFFICIAL PAYMENT VOUCHER", 105, 18, { align: "center" });

    doc.setTextColor(23, 23, 23);
    doc.setFontSize(11);
    doc.setFont("helvetica", "normal");
    doc.text(`Voucher Ref: ${txn.id}`, 20, 48);
    doc.text(`Date & Time: ${txn.date}`, 130, 48);
    doc.text(`Transaction Type: ${txn.type.toUpperCase()}`, 20, 56);
    doc.text(`Gateway / Method: ${txn.method}`, 130, 56);
    doc.text(`Party / Beneficiary: ${txn.party}`, 20, 64);
    doc.text(`Location / Hub: ${txn.location}`, 130, 64);
    doc.text(`Purpose / Title: ${txn.title}`, 20, 72);
    doc.text(`Gateway Ref ID: ${txn.referenceId}`, 130, 72);

    doc.setFillColor(245, 245, 245);
    doc.roundedRect(20, 82, 170, 24, 3, 3, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.text("Net Transacted Amount:", 30, 97);
    doc.setTextColor(22, 101, 52);
    doc.text(`${txn.amountFormatted}`, 120, 97);

    doc.setTextColor(100, 100, 100);
    doc.setFont("helvetica", "italic");
    doc.setFontSize(9);
    doc.text("This is an electronically verified payment receipt generated by Swapno Kutheir ERP Finance Module.", 105, 130, { align: "center" });

    doc.save(`Voucher_${txn.id}.pdf`);
    triggerNotification(`ভাউচার ${txn.id} সফলভাবে ডাউনলোড হয়েছে!`);
  };

  // Filtered Payments
  const filteredTransactions = transactions.filter(t => {
    const matchSearch = t.title.toLowerCase().includes(paymentSearch.toLowerCase()) || 
                        t.party.toLowerCase().includes(paymentSearch.toLowerCase()) ||
                        t.referenceId.toLowerCase().includes(paymentSearch.toLowerCase()) ||
                        t.id.toLowerCase().includes(paymentSearch.toLowerCase());
    const matchType = paymentTypeFilter === "all" || t.type === paymentTypeFilter;
    const matchMethod = paymentMethodFilter === "all" || t.method === paymentMethodFilter;
    return matchSearch && matchType && matchMethod;
  });

  // Filtered Suppliers
  const filteredSuppliers = suppliers.filter(s => {
    const matchSearch = s.name.toLowerCase().includes(supplierSearch.toLowerCase()) ||
                        s.location.toLowerCase().includes(supplierSearch.toLowerCase()) ||
                        s.category.toLowerCase().includes(supplierSearch.toLowerCase()) ||
                        s.contactPerson.toLowerCase().includes(supplierSearch.toLowerCase());
    const matchDistrict = supplierDistrictFilter === "all" || s.district === supplierDistrictFilter;
    return matchSearch && matchDistrict;
  });

  // Calculations
  const totalInflow = transactions.filter(t => t.type === "inflow").reduce((acc, t) => acc + t.amount, 0);
  const totalOutflow = transactions.filter(t => t.type === "outflow").reduce((acc, t) => acc + t.amount, 0);
  const totalSupplierDue = suppliers.reduce((acc, s) => acc + s.dueAmount, 0);

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Toast Notification */}
      {notification && (
        <div className="fixed top-5 right-5 z-50 bg-neutral-900 text-white px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-3 border border-white/20 animate-slideDown">
          <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          <span className="text-sm font-medium">{notification}</span>
        </div>
      )}

      {/* Top Header & Actions Bar */}
      <div className="bg-white p-6 rounded-2xl border border-neutral-200 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-neutral-900">Finance & Accounts Department</h2>
              <p className="text-xs text-neutral-500">Real-time payment settlements, multi-hub supplier tracking & financial performance reporting.</p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Timeframe Selector */}
          <div className="flex bg-neutral-100 p-1 rounded-xl">
            {[
              { id: "month", label: "এই মাস (Aug)" },
              { id: "quarter", label: "Q3 2026" },
              { id: "year", label: "অর্থবছর ২০২৬" }
            ].map(tf => (
              <button
                key={tf.id}
                onClick={() => setTimeframe(tf.id as any)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  timeframe === tf.id ? "bg-white text-neutral-900 shadow-sm" : "text-neutral-500 hover:text-neutral-900"
                }`}
              >
                {tf.label}
              </button>
            ))}
          </div>

          <button
            onClick={() => setShowAddSupplierModal(true)}
            className="px-3.5 py-2 bg-neutral-100 hover:bg-neutral-200 text-neutral-800 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 shadow-sm"
          >
            <Plus className="w-3.5 h-3.5 text-neutral-600" /> + Add Supplier Hub
          </button>

          <button
            onClick={generateFinancialReportPDF}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-2 shadow-md hover:shadow-lg"
          >
            <Download className="w-3.5 h-3.5" /> Export Financial Audit (PDF)
          </button>
        </div>
      </div>

      {/* Finance Executive KPI Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-neutral-200 shadow-sm hover:border-emerald-200 transition-all">
          <div className="flex items-center justify-between">
            <div className="w-8 h-8 rounded-full bg-emerald-50 flex items-center justify-center">
              <TrendingUp className="w-4 h-4 text-emerald-600" />
            </div>
            <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full flex items-center gap-0.5">
              <ArrowUpRight className="w-3 h-3" /> +18.4%
            </span>
          </div>
          <p className="text-xs font-medium text-neutral-500 mt-3">Gross Revenue (মাসিক)</p>
          <p className="text-2xl font-bold text-neutral-900 mt-1">৳৮,৪৫,০০০</p>
          <p className="text-[11px] text-neutral-400 mt-1">সর্বমোট আদায়কৃত বিক্রয় মূল্য</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-neutral-200 shadow-sm hover:border-blue-200 transition-all">
          <div className="flex items-center justify-between">
            <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center">
              <Landmark className="w-4 h-4 text-blue-600" />
            </div>
            <span className="text-[11px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full">
              42.6% Margin
            </span>
          </div>
          <p className="text-xs font-medium text-neutral-500 mt-3">Net Profit Margin</p>
          <p className="text-2xl font-bold text-blue-600 mt-1">৳৩,৬০,০০০</p>
          <p className="text-[11px] text-neutral-400 mt-1">সব ধরনের খরচ বাদে নিট লাভ</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-neutral-200 shadow-sm hover:border-amber-200 transition-all">
          <div className="flex items-center justify-between">
            <div className="w-8 h-8 rounded-full bg-amber-50 flex items-center justify-center">
              <CreditCard className="w-4 h-4 text-amber-600" />
            </div>
            <span className="text-[11px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full">
              Controlled
            </span>
          </div>
          <p className="text-xs font-medium text-neutral-500 mt-3">Operating & Supply Expense</p>
          <p className="text-2xl font-bold text-neutral-900 mt-1">৳৪,৮৫,০০০</p>
          <p className="text-[11px] text-neutral-400 mt-1">ফ্যাব্রিক, মার্কেটিং ও লজিস্টিকস</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-neutral-200 shadow-sm hover:border-fuchsia-200 transition-all">
          <div className="flex items-center justify-between">
            <div className="w-8 h-8 rounded-full bg-fuchsia-50 flex items-center justify-center">
              <Building2 className="w-4 h-4 text-fuchsia-600" />
            </div>
            <span className="text-[11px] font-bold text-fuchsia-700 bg-fuchsia-50 px-2 py-0.5 rounded-full">
              {suppliers.filter(s => s.dueAmount > 0).length} Hubs Due
            </span>
          </div>
          <p className="text-xs font-medium text-neutral-500 mt-3">Supplier Accounts Payable</p>
          <p className="text-2xl font-bold text-fuchsia-600 mt-1">৳{totalSupplierDue.toLocaleString("bn-BD")}</p>
          <p className="text-[11px] text-neutral-400 mt-1">বকেয়া সাপ্লায়ার বিল (১৫ দিনের ক্রেডিট)</p>
        </div>
      </div>

      {/* Sub-Navigation Tabs */}
      <div className="flex border-b border-neutral-200 gap-2 pb-2 overflow-x-auto">
        {[
          { id: "overview", label: "Financial Performance & Analytics", icon: <TrendingUp className="w-4 h-4" /> },
          { id: "payments", label: `Payment Settlements (${transactions.length})`, icon: <CreditCard className="w-4 h-4" /> },
          { id: "suppliers", label: `Supplier Hubs & Geo Locations (${suppliers.length})`, icon: <MapPin className="w-4 h-4" /> },
          { id: "reports", label: "P&L Statement & Breakdown", icon: <FileText className="w-4 h-4" /> },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setSubTab(tab.id as any)}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all whitespace-nowrap ${
              subTab === tab.id
                ? "bg-neutral-900 text-white shadow-sm"
                : "bg-white text-neutral-600 hover:bg-neutral-100 border border-neutral-200"
            }`}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {/* ==================== SUB-TAB 1: FINANCIAL PERFORMANCE & CHARTS ==================== */}
      {subTab === "overview" && (
        <div className="space-y-6">
          {/* Charts Row */}
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Revenue vs Expense vs Profit (2 Columns) */}
            <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-neutral-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-neutral-900 text-base">Monthly Revenue, Expense & Profit Trend</h3>
                  <p className="text-xs text-neutral-500">মাসিক আয় বনাম ব্যয় ও নিট মুনাফার তুলনামূলক চিত্র (বিগত ৬ মাস)</p>
                </div>
                <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full flex items-center gap-1">
                  <Activity className="w-3.5 h-3.5" /> High Profit Stability
                </span>
              </div>

              <div className="h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlyFinancialPerformance} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                    <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "#737373" }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "#737373" }} />
                    <Tooltip 
                      formatter={(val: any) => [`৳${Number(val).toLocaleString()}`, ""]}
                      contentStyle={{ borderRadius: "12px", border: "none", boxShadow: "0 10px 15px -3px rgb(0 0 0 / 0.1)" }} 
                    />
                    <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "10px" }} />
                    <Bar dataKey="revenue" name="Gross Revenue" fill="#10b981" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="expense" name="Total Expense" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="netProfit" name="Net Profit" fill="#6366f1" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Inflow Share by Gateway (1 Column) */}
            <div className="bg-white p-6 rounded-2xl border border-neutral-200 shadow-sm space-y-4">
              <div>
                <h3 className="font-bold text-neutral-900 text-base">Payment Gateway Inflow Share</h3>
                <p className="text-xs text-neutral-500">গ্রাহকদের ব্যবহৃত পেমেন্ট চ্যানেল অনুপাত</p>
              </div>

              <div className="h-[200px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={paymentGatewayShare}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {paymentGatewayShare.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(val: any) => [`${val}%`, "Share"]} />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="space-y-1.5 pt-2 border-t border-neutral-100">
                {paymentGatewayShare.map((pg, i) => (
                  <div key={i} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: pg.color }} />
                      <span className="font-medium text-neutral-700">{pg.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-neutral-900">{pg.amount}</span>
                      <span className="text-neutral-400">({pg.value}%)</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Expense Allocation Distribution */}
          <div className="bg-white p-6 rounded-2xl border border-neutral-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-neutral-900 text-base">Operational Cost & Procurement Distribution</h3>
                <p className="text-xs text-neutral-500">কাঁচামাল সংগ্রহ, উৎপাদন এবং সার্ভিসভিত্তিক খরচের বিভাজন</p>
              </div>
              <span className="text-xs font-bold text-neutral-700 bg-neutral-100 px-3 py-1 rounded-full">
                মোট ব্যয়: ৳৪,৮৫,০০০
              </span>
            </div>

            <div className="grid md:grid-cols-5 gap-4 pt-2">
              {expenseCategoryBreakdown.map((exp, idx) => (
                <div key={idx} className="p-4 rounded-xl border border-neutral-100 bg-neutral-50 space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: exp.color }} />
                    <span className="text-xs font-medium text-neutral-600 truncate">{exp.name}</span>
                  </div>
                  <p className="text-lg font-bold text-neutral-900">৳{exp.value.toLocaleString("bn-BD")}</p>
                  <div className="w-full bg-neutral-200 h-1.5 rounded-full overflow-hidden">
                    <div 
                      className="h-full rounded-full" 
                      style={{ width: `${(exp.value / 485000) * 100}%`, backgroundColor: exp.color }} 
                    />
                  </div>
                  <p className="text-[10px] text-neutral-400 text-right">{((exp.value / 485000) * 100).toFixed(1)}% of total</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ==================== SUB-TAB 2: PAYMENTS & SETTLEMENTS ==================== */}
      {subTab === "payments" && (
        <div className="bg-white p-6 rounded-2xl border border-neutral-200 shadow-sm space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-bold text-neutral-900">Payment Settlements & Ledger</h3>
              <p className="text-xs text-neutral-500">সকল গ্রাহক পেমেন্ট রিসিভ ও সাপ্লায়ার আউটফ্লো ট্রানজেকশন</p>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
                <input
                  type="text"
                  placeholder="সার্চ ট্রানজেকশন / পার্টি..."
                  value={paymentSearch}
                  onChange={(e) => setPaymentSearch(e.target.value)}
                  className="pl-8 pr-3 py-1.5 text-xs rounded-xl border border-neutral-300 outline-none focus:border-neutral-900 w-48"
                />
              </div>

              <select
                value={paymentTypeFilter}
                onChange={(e) => setPaymentTypeFilter(e.target.value as any)}
                className="px-3 py-1.5 text-xs rounded-xl border border-neutral-300 outline-none bg-white text-neutral-700"
              >
                <option value="all">All Types</option>
                <option value="inflow">Inflow (আয়)</option>
                <option value="outflow">Outflow (ব্যয়)</option>
              </select>

              <select
                value={paymentMethodFilter}
                onChange={(e) => setPaymentMethodFilter(e.target.value)}
                className="px-3 py-1.5 text-xs rounded-xl border border-neutral-300 outline-none bg-white text-neutral-700"
              >
                <option value="all">All Gateways</option>
                <option value="bKash Merchant">bKash Merchant</option>
                <option value="Nagad Business">Nagad Business</option>
                <option value="Bank Wire">Bank Wire</option>
                <option value="Corporate Card">Corporate Card</option>
              </select>
            </div>
          </div>

          {/* Transactions Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-neutral-200 text-[11px] text-neutral-400 uppercase tracking-wider">
                  <th className="py-3 px-4">Txn ID & Date</th>
                  <th className="py-3 px-4">Title & Category</th>
                  <th className="py-3 px-4">Party & Location</th>
                  <th className="py-3 px-4">Method / Channel</th>
                  <th className="py-3 px-4">Amount</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Voucher</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 text-xs">
                {filteredTransactions.map((txn) => (
                  <tr key={txn.id} className="hover:bg-neutral-50 transition-colors">
                    <td className="py-3 px-4">
                      <div className="font-mono font-bold text-neutral-900">{txn.id}</div>
                      <div className="text-[11px] text-neutral-400">{txn.date}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-neutral-800">{txn.title}</div>
                      <span className="inline-block mt-0.5 text-[10px] font-bold text-neutral-600 bg-neutral-100 px-2 py-0.5 rounded">
                        {txn.category}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-medium text-neutral-800">{txn.party}</div>
                      <div className="text-[11px] text-neutral-500 flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3 h-3 text-neutral-400" /> {txn.location}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-medium text-neutral-700 bg-neutral-50 border border-neutral-200 px-2 py-1 rounded-lg">
                        {txn.method}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`font-bold text-sm ${txn.type === "inflow" ? "text-emerald-600" : "text-rose-600"}`}>
                        {txn.type === "inflow" ? "+" : "-"}{txn.amountFormatted}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 text-[10px] font-bold rounded-full flex items-center gap-1 w-fit">
                        <CheckCircle2 className="w-3 h-3" /> {txn.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => generatePaymentVoucherPDF(txn)}
                        className="px-2.5 py-1 text-neutral-700 bg-neutral-100 hover:bg-neutral-200 rounded-lg font-medium text-[11px] transition-colors inline-flex items-center gap-1"
                      >
                        <Receipt className="w-3 h-3" /> PDF
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ==================== SUB-TAB 3: SUPPLIER LOCATIONS & PROCUREMENT ==================== */}
      {subTab === "suppliers" && (
        <div className="space-y-6">
          {/* Header Controls */}
          <div className="bg-white p-6 rounded-2xl border border-neutral-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-bold text-neutral-900">Supplier Locations & Procurement Directory</h3>
              <p className="text-xs text-neutral-500">গাজীপুর, নারায়ণগঞ্জ, চট্টগ্রাম ও সিলেটের এক্সপোর্ট গ্রেড টেক্সটাইল হাব ও বকেয়া হিসাব</p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
                <input
                  type="text"
                  placeholder="সাপ্লায়ার বা ফ্যাব্রিক খুঁজুন..."
                  value={supplierSearch}
                  onChange={(e) => setSupplierSearch(e.target.value)}
                  className="pl-8 pr-3 py-1.5 text-xs rounded-xl border border-neutral-300 outline-none focus:border-neutral-900 w-48"
                />
              </div>

              <select
                value={supplierDistrictFilter}
                onChange={(e) => setSupplierDistrictFilter(e.target.value)}
                className="px-3 py-1.5 text-xs rounded-xl border border-neutral-300 outline-none bg-white text-neutral-700"
              >
                <option value="all">All Districts (সকল জেলা)</option>
                <option value="Gazipur">Gazipur (গাজীপুর)</option>
                <option value="Dhaka">Dhaka (ঢাকা)</option>
                <option value="Narayanganj">Narayanganj (নারায়ণগঞ্জ)</option>
                <option value="Chittagong">Chittagong (চট্টগ্রাম)</option>
                <option value="Sylhet">Sylhet (সিলেট)</option>
              </select>

              <button
                onClick={() => setShowAddSupplierModal(true)}
                className="px-3.5 py-1.5 bg-neutral-900 hover:bg-neutral-800 text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" /> + New Supplier
              </button>
            </div>
          </div>

          {/* Supplier Hub Cards Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredSuppliers.map((supplier) => (
              <div
                key={supplier.id}
                className="bg-white rounded-2xl border border-neutral-200 p-5 shadow-sm hover:shadow-md transition-all space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-bold text-fuchsia-600 bg-fuchsia-50 px-2 py-0.5 rounded-full uppercase tracking-wider">
                        {supplier.category}
                      </span>
                      <h4 className="font-bold text-neutral-900 text-base mt-1.5">{supplier.name}</h4>
                    </div>
                    <span className={`px-2.5 py-0.5 text-[10px] font-bold rounded-full shrink-0 ${
                      supplier.paymentStatus === "Paid" 
                        ? "bg-emerald-50 text-emerald-700" 
                        : "bg-amber-50 text-amber-700"
                    }`}>
                      {supplier.paymentStatus}
                    </span>
                  </div>

                  <div className="space-y-1.5 text-xs text-neutral-600">
                    <div className="flex items-center gap-1.5 text-neutral-800 font-medium">
                      <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                      <span>{supplier.location}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-neutral-500">
                      <Phone className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                      <span>{supplier.contactPerson} ({supplier.phone})</span>
                    </div>
                  </div>

                  {/* Financial Stats for Supplier */}
                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-neutral-100">
                    <div className="bg-neutral-50 p-2.5 rounded-xl">
                      <p className="text-[10px] text-neutral-400">Total Supplied</p>
                      <p className="font-bold text-neutral-900 text-xs mt-0.5">{supplier.totalSuppliedFormatted}</p>
                    </div>
                    <div className="bg-neutral-50 p-2.5 rounded-xl">
                      <p className="text-[10px] text-neutral-400">Due Balance</p>
                      <p className={`font-bold text-xs mt-0.5 ${supplier.dueAmount > 0 ? "text-rose-600" : "text-emerald-600"}`}>
                        {supplier.dueAmountFormatted}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t border-neutral-100 flex items-center justify-between gap-2">
                  <span className="text-[11px] text-neutral-400">
                    Lead time: <b>{supplier.leadTime}</b>
                  </span>
                  {supplier.dueAmount > 0 ? (
                    <button
                      onClick={() => {
                        setSettleSupplier(supplier);
                        setSettleAmount(supplier.dueAmount.toString());
                      }}
                      className="px-3 py-1.5 bg-neutral-900 hover:bg-neutral-800 text-white rounded-xl text-xs font-bold transition-all shadow-sm flex items-center gap-1"
                    >
                      <CreditCard className="w-3.5 h-3.5 text-amber-300" /> Settle Due
                    </button>
                  ) : (
                    <span className="text-xs font-semibold text-emerald-600 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> All Cleared
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ==================== SUB-TAB 4: P&L STATEMENT & AUDIT REPORTS ==================== */}
      {subTab === "reports" && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-neutral-200 shadow-sm space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold text-neutral-900">Profit & Loss Statement (P&L Audit)</h3>
                <p className="text-xs text-neutral-500">Swapno Kutheir Lifestyle Ltd • Q3 Financial Statement</p>
              </div>
              <button
                onClick={generateFinancialReportPDF}
                className="px-4 py-2 bg-neutral-900 hover:bg-neutral-800 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-2 shadow-sm"
              >
                <Download className="w-3.5 h-3.5 text-emerald-400" /> Download Certified Statement (PDF)
              </button>
            </div>

            {/* Financial Statement Table */}
            <div className="border border-neutral-200 rounded-xl overflow-hidden">
              <table className="w-full text-left border-collapse text-sm">
                <tbody>
                  {/* Revenue Block */}
                  <tr className="bg-neutral-50 font-bold text-neutral-900 border-b border-neutral-200">
                    <td className="py-3 px-4">1. Operating Gross Revenue (মোট আয়)</td>
                    <td className="py-3 px-4 text-right text-emerald-600">৳৮,৪৫,০০০</td>
                  </tr>
                  <tr className="border-b border-neutral-100 text-xs text-neutral-600">
                    <td className="py-2.5 px-6">• Online Store Sales & Direct Orders</td>
                    <td className="py-2.5 px-4 text-right">৳৭,১০,০০০</td>
                  </tr>
                  <tr className="border-b border-neutral-200 text-xs text-neutral-600">
                    <td className="py-2.5 px-6">• Corporate & Bulk Apparel Invoices</td>
                    <td className="py-2.5 px-4 text-right">৳১,৩৫,০০০</td>
                  </tr>

                  {/* COGS Block */}
                  <tr className="bg-neutral-50 font-bold text-neutral-900 border-b border-neutral-200">
                    <td className="py-3 px-4">2. Cost of Goods Sold / COGS (কাঁচামাল ও উৎপাদন ব্যয়)</td>
                    <td className="py-3 px-4 text-right text-rose-600">- ৳৩,০৫,০০০</td>
                  </tr>
                  <tr className="border-b border-neutral-100 text-xs text-neutral-600">
                    <td className="py-2.5 px-6">• Raw Fabrics & Denim Procurement (Apex & Narayanganj)</td>
                    <td className="py-2.5 px-4 text-right">৳২,১০,০০০</td>
                  </tr>
                  <tr className="border-b border-neutral-200 text-xs text-neutral-600">
                    <td className="py-2.5 px-6">• Manufacturing, Dyeing & Finishing Works</td>
                    <td className="py-2.5 px-4 text-right">৳৯৫,০০০</td>
                  </tr>

                  {/* Gross Profit */}
                  <tr className="bg-emerald-50 font-bold text-emerald-900 border-b border-emerald-200">
                    <td className="py-3 px-4">Gross Profit (মোট মুনাফা)</td>
                    <td className="py-3 px-4 text-right text-emerald-700">৳৫,৪০,০০০ (63.9%)</td>
                  </tr>

                  {/* Operating Expenses */}
                  <tr className="bg-neutral-50 font-bold text-neutral-900 border-b border-neutral-200">
                    <td className="py-3 px-4">3. Operating Expenses / OPEX (পরিচালন ব্যয়)</td>
                    <td className="py-3 px-4 text-right text-rose-600">- ৳১,৮০,০০০</td>
                  </tr>
                  <tr className="border-b border-neutral-100 text-xs text-neutral-600">
                    <td className="py-2.5 px-6">• Staff Payroll & Salaries (HR Module Synchronized)</td>
                    <td className="py-2.5 px-4 text-right">৳৮০,০০০</td>
                  </tr>
                  <tr className="border-b border-neutral-100 text-xs text-neutral-600">
                    <td className="py-2.5 px-6">• Digital Ads, Meta Marketing & Influencer Outreach</td>
                    <td className="py-2.5 px-4 text-right">৳৫৫,০০০</td>
                  </tr>
                  <tr className="border-b border-neutral-200 text-xs text-neutral-600">
                    <td className="py-2.5 px-6">• Courier Dispatch, RedX Freight & Packaging Materials</td>
                    <td className="py-2.5 px-4 text-right">৳৪৫,০০০</td>
                  </tr>

                  {/* Net Profit */}
                  <tr className="bg-neutral-900 text-white font-bold text-base">
                    <td className="py-4 px-4">Net Operating Profit (নিট মুনাফা)</td>
                    <td className="py-4 px-4 text-right text-emerald-400">৳৩,৬০,০০০ (42.6%)</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ==================== MODAL: SETTLE SUPPLIER PAYMENT ==================== */}
      {settleSupplier && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-5 animate-scaleUp">
            <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
              <div>
                <h3 className="font-bold text-neutral-900 text-base">Settle Supplier Invoice</h3>
                <p className="text-xs text-neutral-500">{settleSupplier.name}</p>
              </div>
              <button
                onClick={() => setSettleSupplier(null)}
                className="text-neutral-400 hover:text-neutral-700 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3">
              <div className="p-3 bg-neutral-50 rounded-xl space-y-1">
                <div className="flex justify-between text-xs text-neutral-500">
                  <span>Current Outstanding Due:</span>
                  <span className="font-bold text-rose-600">{settleSupplier.dueAmountFormatted}</span>
                </div>
                <div className="flex justify-between text-xs text-neutral-500">
                  <span>Location Hub:</span>
                  <span className="font-medium text-neutral-800">{settleSupplier.location}</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-1">Payment Amount (৳)</label>
                <input
                  type="number"
                  value={settleAmount}
                  onChange={(e) => setSettleAmount(e.target.value)}
                  placeholder="Enter amount to pay..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm font-bold text-neutral-900 outline-none focus:border-neutral-900"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-1">Disbursement Channel / Gateway</label>
                <select
                  value={settleMethod}
                  onChange={(e) => setSettleMethod(e.target.value as any)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-xs font-semibold text-neutral-900 outline-none bg-white"
                >
                  <option value="bKash Merchant">bKash Merchant Instant Settlement</option>
                  <option value="Nagad Business">Nagad Business Gateway</option>
                  <option value="Bank Wire">Bank Wire (Islami Bank / City Bank Corporate)</option>
                  <option value="Corporate Card">Corporate VISA Card</option>
                </select>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                onClick={() => setSettleSupplier(null)}
                className="flex-1 py-2.5 rounded-xl bg-neutral-100 hover:bg-neutral-200 text-neutral-700 text-xs font-bold transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSettlePayment}
                className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors shadow-md flex items-center justify-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" /> Confirm Payment
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== MODAL: ADD NEW SUPPLIER HUB ==================== */}
      {showAddSupplierModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4 animate-scaleUp">
            <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
              <div>
                <h3 className="font-bold text-neutral-900 text-base">Register New Supplier Hub</h3>
                <p className="text-xs text-neutral-500">Add textile mills, fabric suppliers & trim manufacturers</p>
              </div>
              <button
                onClick={() => setShowAddSupplierModal(false)}
                className="text-neutral-400 hover:text-neutral-700 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-1">Supplier Company Name</label>
                <input
                  type="text"
                  value={newSupplier.name}
                  onChange={(e) => setNewSupplier({ ...newSupplier, name: e.target.value })}
                  placeholder="e.g. Gazipur Organic Cotton Mills"
                  className="w-full px-3.5 py-2 rounded-xl border border-neutral-300 text-xs outline-none focus:border-neutral-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-neutral-700 mb-1">District / Region</label>
                  <select
                    value={newSupplier.district}
                    onChange={(e) => setNewSupplier({ ...newSupplier, district: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-neutral-300 text-xs outline-none bg-white"
                  >
                    <option value="Dhaka">Dhaka</option>
                    <option value="Gazipur">Gazipur</option>
                    <option value="Narayanganj">Narayanganj</option>
                    <option value="Chittagong">Chittagong</option>
                    <option value="Sylhet">Sylhet</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-neutral-700 mb-1">Category / Raw Material</label>
                  <input
                    type="text"
                    value={newSupplier.category}
                    onChange={(e) => setNewSupplier({ ...newSupplier, category: e.target.value })}
                    placeholder="e.g. Export Denim / Silk"
                    className="w-full px-3.5 py-2 rounded-xl border border-neutral-300 text-xs outline-none focus:border-neutral-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-1">Full Location Address</label>
                <input
                  type="text"
                  value={newSupplier.location}
                  onChange={(e) => setNewSupplier({ ...newSupplier, location: e.target.value })}
                  placeholder="e.g. টঙ্গী বিসিক শিল্পনগরী, ঢাকা"
                  className="w-full px-3.5 py-2 rounded-xl border border-neutral-300 text-xs outline-none focus:border-neutral-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-neutral-700 mb-1">Contact Person</label>
                  <input
                    type="text"
                    value={newSupplier.contactPerson}
                    onChange={(e) => setNewSupplier({ ...newSupplier, contactPerson: e.target.value })}
                    placeholder="e.g. তানভীর রহমান (ম্যানেজার)"
                    className="w-full px-3.5 py-2 rounded-xl border border-neutral-300 text-xs outline-none focus:border-neutral-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-neutral-700 mb-1">Phone Number</label>
                  <input
                    type="text"
                    value={newSupplier.phone}
                    onChange={(e) => setNewSupplier({ ...newSupplier, phone: e.target.value })}
                    placeholder="e.g. +880 1711-000000"
                    className="w-full px-3.5 py-2 rounded-xl border border-neutral-300 text-xs outline-none focus:border-neutral-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-neutral-700 mb-1">Total Supplied (৳)</label>
                  <input
                    type="number"
                    value={newSupplier.totalSupplied}
                    onChange={(e) => setNewSupplier({ ...newSupplier, totalSupplied: e.target.value })}
                    placeholder="e.g. 150000"
                    className="w-full px-3.5 py-2 rounded-xl border border-neutral-300 text-xs outline-none focus:border-neutral-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-neutral-700 mb-1">Initial Due (৳)</label>
                  <input
                    type="number"
                    value={newSupplier.dueAmount}
                    onChange={(e) => setNewSupplier({ ...newSupplier, dueAmount: e.target.value })}
                    placeholder="e.g. 20000"
                    className="w-full px-3.5 py-2 rounded-xl border border-neutral-300 text-xs outline-none focus:border-neutral-900"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                onClick={() => setShowAddSupplierModal(false)}
                className="flex-1 py-2.5 rounded-xl bg-neutral-100 hover:bg-neutral-200 text-neutral-700 text-xs font-bold transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateSupplier}
                className="flex-1 py-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-bold transition-colors shadow-md"
              >
                Save Supplier Hub
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
