import { useState, useEffect, FormEvent } from "react";
import { 
  signInWithGoogle, 
  logoutFirebase, 
  auth, 
  getCachedAccessToken,
  saveOrderToFirestore,
  saveFittingLogToFirestore
} from "../lib/firebase";
import { onAuthStateChanged, User } from "firebase/auth";
import { 
  scheduleCalendarAppointment, 
  exportToGoogleSheets, 
  uploadToGoogleDrive 
} from "../lib/workspace";
import { 
  Calendar, 
  FileSpreadsheet, 
  HardDrive, 
  Database, 
  Sparkles, 
  CheckCircle2, 
  Loader2, 
  LogOut, 
  Cloud, 
  ShieldCheck,
  AlertCircle
} from "lucide-react";

export default function WorkspaceHub() {
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [activeTab, setActiveTab] = useState<"calendar" | "sheets" | "drive" | "firebase">("calendar");

  // State for Google Calendar Form
  const [calSummary, setCalSummary] = useState("Swapno Kutheir VIP Fitting Appointment");
  const [calDesc, setCalDesc] = useState("Personalized size fitting & virtual trial session for export quality apparel.");
  const [calDate, setCalDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().slice(0, 16);
  });
  const [calStatus, setCalStatus] = useState<{ success?: boolean; message?: string; loading?: boolean }>({});

  // State for Google Sheets Form
  const [sheetTitle, setSheetTitle] = useState("Swapno Kutheir Orders & Favorites");
  const [sheetStatus, setSheetStatus] = useState<{ success?: boolean; message?: string; url?: string; loading?: boolean }>({});

  // State for Google Drive Form
  const [driveFileName, setDriveFileName] = useState("Swapno_Kutheir_Lookbook_Catalog.txt");
  const [driveStatus, setDriveStatus] = useState<{ success?: boolean; message?: string; loading?: boolean }>({});

  // State for Firebase Firestore Form
  const [firebaseStatus, setFirebaseStatus] = useState<{ success?: boolean; message?: string; loading?: boolean }>({});

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        setAccessToken(getCachedAccessToken());
      } else {
        setAccessToken(null);
      }
    });
    return () => unsubscribe();
  }, []);

  const handleGoogleLogin = async () => {
    setIsSigningIn(true);
    try {
      const res = await signInWithGoogle();
      if (res.accessToken) {
        setAccessToken(res.accessToken);
      }
    } catch (error: any) {
      console.error("Login failed:", error);
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleLogout = async () => {
    await logoutFirebase();
  };

  // Google Calendar Handler
  const handleScheduleCalendar = async (e: FormEvent) => {
    e.preventDefault();
    if (!accessToken) return;
    setCalStatus({ loading: true });
    try {
      const startDate = new Date(calDate);
      const endDate = new Date(startDate.getTime() + 60 * 60 * 1000); // 1 hour duration
      const result = await scheduleCalendarAppointment(accessToken, {
        summary: calSummary,
        description: calDesc,
        startDateTime: startDate.toISOString(),
        endDateTime: endDate.toISOString(),
      });
      setCalStatus({ 
        success: true, 
        message: `Appointment successfully scheduled in your Google Calendar! (ID: ${result.id})` 
      });
    } catch (err: any) {
      setCalStatus({ success: false, message: err.message || "Failed to schedule event." });
    }
  };

  // Google Sheets Handler
  const handleExportSheets = async () => {
    if (!accessToken) return;
    setSheetStatus({ loading: true });
    try {
      const headers = ["Item Name", "Category", "Price", "Export Quality Standard", "Date Added"];
      const rows = [
        ["Premium Men's Chino Pants", "Pants Collection", "৳1450", "Grade-A Cotton Twill", new Date().toLocaleDateString()],
        ["Trendy Women's Denim", "Women Collection", "৳1500", "Stretch Comfort Denim", new Date().toLocaleDateString()],
        ["Classic White T-Shirt", "T-Shirt Collection", "৳450", "100% Combed Cotton", new Date().toLocaleDateString()],
      ];
      const res = await exportToGoogleSheets(accessToken, sheetTitle, headers, rows);
      setSheetStatus({ 
        success: true, 
        message: "Sheet created successfully!", 
        url: res.spreadsheetUrl 
      });
    } catch (err: any) {
      setSheetStatus({ success: false, message: err.message || "Export to Google Sheets failed." });
    }
  };

  // Google Drive Handler
  const handleDriveUpload = async () => {
    if (!accessToken) return;
    setDriveStatus({ loading: true });
    try {
      const content = `SWAPNO KUTHEIR - EXPORT QUALITY APPAREL CATALOG\nA Concern of Red Bati International\n\n- Premium Men's Chino Pants (৳1450)\n- Classic White T-Shirt (৳450)\n- Trendy Women's Denim (৳1500)\n- Kids Comfort Cotton Wear (৳650)\n\nGenerated on: ${new Date().toLocaleString()}`;
      await uploadToGoogleDrive(accessToken, driveFileName, content, "text/plain");
      setDriveStatus({ success: true, message: `File '${driveFileName}' successfully uploaded to your Google Drive!` });
    } catch (err: any) {
      setDriveStatus({ success: false, message: err.message || "Upload to Google Drive failed." });
    }
  };

  // Firebase Firestore Handler
  const handleFirebaseSync = async () => {
    setFirebaseStatus({ loading: true });
    try {
      await saveOrderToFirestore({
        userId: user?.uid,
        userEmail: user?.email || "guest@swapnokutheir.com",
        items: [
          { title: "Premium Men's Chino Pants", price: "৳1450", qty: 1 },
          { title: "Classic White T-Shirt", price: "৳450", qty: 2 }
        ],
        total: "৳2350"
      });
      await saveFittingLogToFirestore({
        userId: user?.uid,
        userEmail: user?.email || "guest@swapnokutheir.com",
        productName: "Premium Men's Chino Pants",
        size: "32 (Waist)",
        notes: "Virtual AI size recommendation verified."
      });
      setFirebaseStatus({ 
        success: true, 
        message: "Order & Virtual Trial record saved securely to Firebase Firestore database!" 
      });
    } catch (err: any) {
      setFirebaseStatus({ success: false, message: err.message || "Firebase Firestore save failed." });
    }
  };

  return (
    <div className="w-full bg-gradient-to-br from-neutral-900 via-indigo-950 to-neutral-900 text-white rounded-[2.5rem] p-8 md:p-12 shadow-2xl border border-white/10 relative overflow-hidden my-12">
      {/* Background Accent Gradients */}
      <div className="absolute -top-24 -right-24 w-96 h-96 bg-fuchsia-600/20 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none"></div>

      <div className="relative z-10 space-y-8">
        
        {/* Header Title */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-white/10 pb-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-bold uppercase tracking-wider text-amber-300 mb-3">
              <Cloud className="w-3.5 h-3.5" /> Cloud & Workspace Integration Hub
            </div>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-white">
              Google Workspace & Firebase Cloud Hub
            </h2>
            <p className="text-neutral-300 text-sm md:text-base mt-1">
              Connect Google Calendar, Sheets, Drive, and Firebase Firestore to sync your orders and trial appointments.
            </p>
          </div>

          {/* User Sign-In / Auth Status */}
          <div className="flex items-center gap-3 bg-white/5 p-2 rounded-2xl border border-white/10">
            {user ? (
              <div className="flex items-center gap-3 px-2">
                {user.photoURL ? (
                  <img src={user.photoURL} alt={user.displayName || "User"} className="w-9 h-9 rounded-full ring-2 ring-fuchsia-400" />
                ) : (
                  <div className="w-9 h-9 rounded-full bg-fuchsia-600 flex items-center justify-center font-bold text-sm">
                    {user.email?.[0].toUpperCase()}
                  </div>
                )}
                <div className="text-xs">
                  <p className="font-bold text-white">{user.displayName || "Google User"}</p>
                  <p className="text-neutral-400 text-[11px] truncate max-w-[150px]">{user.email}</p>
                </div>
                <button
                  onClick={handleLogout}
                  title="Logout"
                  className="p-2 text-neutral-400 hover:text-red-400 transition-colors ml-2"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={handleGoogleLogin}
                disabled={isSigningIn}
                className="px-5 py-2.5 rounded-xl bg-white text-neutral-900 hover:bg-neutral-100 transition-all font-bold text-xs flex items-center gap-2.5 shadow-lg group"
              >
                {isSigningIn ? (
                  <Loader2 className="w-4 h-4 animate-spin text-fuchsia-600" />
                ) : (
                  <svg className="w-4 h-4" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"/>
                    <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.23v3.15C3.25 21.36 7.34 24 12 24z"/>
                    <path fill="#FBBC05" d="M5.28 14.24c-.25-.72-.38-1.49-.38-2.24s.13-1.52.38-2.24V6.61H1.23C.44 8.18 0 10.03 0 12s.44 3.82 1.23 5.39l4.05-3.15z"/>
                    <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.34 0 3.25 2.64 1.23 6.61l4.05 3.15c.95-2.85 3.6-4.96 6.72-4.96z"/>
                  </svg>
                )}
                <span>Sign in with Google</span>
              </button>
            )}
          </div>
        </div>

        {/* Tab Buttons */}
        <div className="flex flex-wrap gap-2 border-b border-white/10 pb-4">
          <button
            onClick={() => setActiveTab("calendar")}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
              activeTab === "calendar" 
                ? "bg-amber-400 text-neutral-900 shadow-lg" 
                : "bg-white/5 text-neutral-300 hover:bg-white/10"
            }`}
          >
            <Calendar className="w-4 h-4" /> Google Calendar
          </button>
          <button
            onClick={() => setActiveTab("sheets")}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
              activeTab === "sheets" 
                ? "bg-emerald-400 text-neutral-900 shadow-lg" 
                : "bg-white/5 text-neutral-300 hover:bg-white/10"
            }`}
          >
            <FileSpreadsheet className="w-4 h-4" /> Google Sheets
          </button>
          <button
            onClick={() => setActiveTab("drive")}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
              activeTab === "drive" 
                ? "bg-sky-400 text-neutral-900 shadow-lg" 
                : "bg-white/5 text-neutral-300 hover:bg-white/10"
            }`}
          >
            <HardDrive className="w-4 h-4" /> Google Drive
          </button>
          <button
            onClick={() => setActiveTab("firebase")}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
              activeTab === "firebase" 
                ? "bg-fuchsia-500 text-white shadow-lg" 
                : "bg-white/5 text-neutral-300 hover:bg-white/10"
            }`}
          >
            <Database className="w-4 h-4" /> Firebase Firestore
          </button>
        </div>

        {/* Tab Contents */}
        <div className="bg-white/5 rounded-2xl p-6 border border-white/10">
          
          {!accessToken && activeTab !== "firebase" && (
            <div className="mb-6 p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs flex items-center gap-3">
              <AlertCircle className="w-5 h-5 flex-shrink-0 text-amber-400" />
              <span>
                Please click <strong>"Sign in with Google"</strong> above to grant OAuth access to your Google Workspace account (Calendar, Sheets, Drive).
              </span>
            </div>
          )}

          {/* Google Calendar Tab */}
          {activeTab === "calendar" && (
            <div className="space-y-4 max-w-xl">
              <div className="flex items-center gap-2 text-amber-300 font-bold text-base">
                <Calendar className="w-5 h-5" /> Schedule Virtual Fitting Reminder on Google Calendar
              </div>
              <p className="text-xs text-neutral-300 leading-relaxed">
                Schedule a 1-on-1 virtual size fitting consultation or delivery appointment directly into your personal Google Calendar.
              </p>
              
              <form onSubmit={handleScheduleCalendar} className="space-y-3 pt-2">
                <div>
                  <label className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider block mb-1">Appointment Title</label>
                  <input 
                    type="text" 
                    value={calSummary} 
                    onChange={e => setCalSummary(e.target.value)} 
                    className="w-full bg-black/40 border border-white/15 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-amber-400"
                    required
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider block mb-1">Description</label>
                  <input 
                    type="text" 
                    value={calDesc} 
                    onChange={e => setCalDesc(e.target.value)} 
                    className="w-full bg-black/40 border border-white/15 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-amber-400"
                    required
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider block mb-1">Date & Time</label>
                  <input 
                    type="datetime-local" 
                    value={calDate} 
                    onChange={e => setCalDate(e.target.value)} 
                    className="w-full bg-black/40 border border-white/15 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-amber-400"
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={!accessToken || calStatus.loading}
                  className="px-6 py-2.5 rounded-xl bg-amber-400 text-neutral-900 font-bold text-xs hover:bg-amber-300 transition-all disabled:opacity-50 flex items-center gap-2 shadow-lg"
                >
                  {calStatus.loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                  Add to Google Calendar
                </button>
              </form>

              {calStatus.message && (
                <div className={`p-3 rounded-xl text-xs flex items-center gap-2 ${calStatus.success ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30" : "bg-rose-500/20 text-rose-300 border border-rose-500/30"}`}>
                  <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                  <span>{calStatus.message}</span>
                </div>
              )}
            </div>
          )}

          {/* Google Sheets Tab */}
          {activeTab === "sheets" && (
            <div className="space-y-4 max-w-xl">
              <div className="flex items-center gap-2 text-emerald-300 font-bold text-base">
                <FileSpreadsheet className="w-5 h-5" /> Export Store Orders & Wishlist to Google Sheets
              </div>
              <p className="text-xs text-neutral-300 leading-relaxed">
                Create a live Google Spreadsheet with your order details, selected fabric grades, and export quality verification items.
              </p>

              <div className="space-y-3 pt-2">
                <div>
                  <label className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider block mb-1">Spreadsheet Title</label>
                  <input 
                    type="text" 
                    value={sheetTitle} 
                    onChange={e => setSheetTitle(e.target.value)} 
                    className="w-full bg-black/40 border border-white/15 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-emerald-400"
                  />
                </div>

                <button
                  onClick={handleExportSheets}
                  disabled={!accessToken || sheetStatus.loading}
                  className="px-6 py-2.5 rounded-xl bg-emerald-400 text-neutral-900 font-bold text-xs hover:bg-emerald-300 transition-all disabled:opacity-50 flex items-center gap-2 shadow-lg"
                >
                  {sheetStatus.loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileSpreadsheet className="w-4 h-4" />}
                  Export to Google Sheets
                </button>
              </div>

              {sheetStatus.message && (
                <div className={`p-3 rounded-xl text-xs space-y-1 ${sheetStatus.success ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30" : "bg-rose-500/20 text-rose-300 border border-rose-500/30"}`}>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                    <span>{sheetStatus.message}</span>
                  </div>
                  {sheetStatus.url && (
                    <a href={sheetStatus.url} target="_blank" rel="noreferrer" className="underline font-bold text-emerald-200 block pl-6">
                      Open Spreadsheet in Google Sheets &rarr;
                    </a>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Google Drive Tab */}
          {activeTab === "drive" && (
            <div className="space-y-4 max-w-xl">
              <div className="flex items-center gap-2 text-sky-300 font-bold text-base">
                <HardDrive className="w-5 h-5" /> Backup Lookbook & Catalog Document to Google Drive
              </div>
              <p className="text-xs text-neutral-300 leading-relaxed">
                Save a digital copy of Swapno Kutheir's latest export collection lookbook and product specifications straight to your Google Drive.
              </p>

              <div className="space-y-3 pt-2">
                <div>
                  <label className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider block mb-1">Target Document Name</label>
                  <input 
                    type="text" 
                    value={driveFileName} 
                    onChange={e => setDriveFileName(e.target.value)} 
                    className="w-full bg-black/40 border border-white/15 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-sky-400"
                  />
                </div>

                <button
                  onClick={handleDriveUpload}
                  disabled={!accessToken || driveStatus.loading}
                  className="px-6 py-2.5 rounded-xl bg-sky-400 text-neutral-900 font-bold text-xs hover:bg-sky-300 transition-all disabled:opacity-50 flex items-center gap-2 shadow-lg"
                >
                  {driveStatus.loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <HardDrive className="w-4 h-4" />}
                  Backup to Google Drive
                </button>
              </div>

              {driveStatus.message && (
                <div className={`p-3 rounded-xl text-xs flex items-center gap-2 ${driveStatus.success ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30" : "bg-rose-500/20 text-rose-300 border border-rose-500/30"}`}>
                  <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                  <span>{driveStatus.message}</span>
                </div>
              )}
            </div>
          )}

          {/* Firebase Firestore Tab */}
          {activeTab === "firebase" && (
            <div className="space-y-4 max-w-xl">
              <div className="flex items-center gap-2 text-fuchsia-300 font-bold text-base">
                <Database className="w-5 h-5" /> Firebase Firestore Persistent Store Database
              </div>
              <p className="text-xs text-neutral-300 leading-relaxed">
                Store shopping carts, virtual AI fitting logs, and user profile metadata in Firebase Firestore.
              </p>

              <div className="pt-2">
                <button
                  onClick={handleFirebaseSync}
                  disabled={firebaseStatus.loading}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-fuchsia-600 to-indigo-600 text-white font-bold text-xs hover:opacity-90 transition-all disabled:opacity-50 flex items-center gap-2 shadow-lg"
                >
                  {firebaseStatus.loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />}
                  Save Sample Order & Fitting Log to Firestore
                </button>
              </div>

              {firebaseStatus.message && (
                <div className={`p-3 rounded-xl text-xs flex items-center gap-2 ${firebaseStatus.success ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30" : "bg-rose-500/20 text-rose-300 border border-rose-500/30"}`}>
                  <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                  <span>{firebaseStatus.message}</span>
                </div>
              )}
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
