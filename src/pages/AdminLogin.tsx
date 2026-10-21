import React, { useState } from "react";
import { Store, Lock, User, ArrowRight, ShieldCheck } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function AdminLogin() {
  const [loginId, setLoginId] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleQuickLogin = () => {
    localStorage.setItem("isAdminAuth", "true");
    navigate("/admin/dashboard");
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    // Simulated Authentication
    setTimeout(() => {
      if (loginId.trim() === "admin" && password.trim() === "admin123") {
        localStorage.setItem("isAdminAuth", "true");
        navigate("/admin/dashboard");
      } else {
        setError("ভুল লগইন আইডি অথবা পাসওয়ার্ড!");
        setIsLoading(false);
      }
    }, 800);
  };

  return (
    <div className="min-h-screen bg-neutral-950 flex flex-col justify-center items-center p-4 relative overflow-hidden">
      {/* Background elements */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-gradient-to-br from-fuchsia-600/20 to-indigo-600/20 rounded-full mix-blend-screen filter blur-[80px] opacity-50 animate-pulse"></div>
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-gradient-to-tr from-amber-600/20 to-fuchsia-600/20 rounded-full mix-blend-screen filter blur-[80px] opacity-50 animate-pulse" style={{ animationDelay: '2s' }}></div>

      <div className="w-full max-w-md relative z-10">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-neutral-800 to-neutral-900 rounded-2xl mx-auto flex items-center justify-center shadow-xl mb-4 border border-white/10">
            <ShieldCheck className="w-8 h-8 text-fuchsia-400" />
          </div>
          <h1 className="text-3xl font-serif font-bold text-white tracking-tight">Admin Portal</h1>
          <p className="text-neutral-400 mt-2 text-sm">Swapno Kutir Control Panel & AI Dashboard</p>
        </div>

        <div className="bg-white/10 backdrop-blur-xl border border-white/20 p-8 rounded-[2rem] shadow-2xl space-y-6">
          {/* Quick Direct Access Banner */}
          <div className="bg-gradient-to-r from-fuchsia-600/20 to-indigo-600/20 border border-fuchsia-500/30 rounded-2xl p-4 text-center">
            <p className="text-xs text-neutral-300 mb-3 font-medium">Demo Credentials: <span className="text-fuchsia-300 font-bold">ID: admin</span> | <span className="text-fuchsia-300 font-bold">Pass: admin123</span></p>
            <button
              onClick={handleQuickLogin}
              type="button"
              className="w-full py-3 bg-gradient-to-r from-fuchsia-600 to-indigo-600 text-white rounded-xl font-bold hover:from-fuchsia-500 hover:to-indigo-500 transition-all shadow-lg flex items-center justify-center gap-2"
            >
              <ShieldCheck className="w-4 h-4" />
              1-Click Open Admin Dashboard
            </button>
          </div>

          <div className="relative flex items-center my-4">
            <div className="flex-grow border-t border-white/10"></div>
            <span className="flex-shrink mx-4 text-xs text-neutral-500 uppercase">Or Login Manually</span>
            <div className="flex-grow border-t border-white/10"></div>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-neutral-300 mb-1.5">Login ID</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <User className="w-5 h-5 text-neutral-400" />
                </div>
                <input
                  type="text"
                  value={loginId}
                  onChange={(e) => setLoginId(e.target.value)}
                  className="w-full pl-11 pr-4 py-2.5 bg-black/30 border border-white/10 rounded-xl text-white placeholder-neutral-500 focus:outline-none focus:ring-2 focus:ring-fuchsia-500 transition-all text-sm"
                  placeholder="admin"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-neutral-300 mb-1.5">Password</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Lock className="w-5 h-5 text-neutral-400" />
                </div>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-11 pr-4 py-2.5 bg-black/30 border border-white/10 rounded-xl text-white placeholder-neutral-500 focus:outline-none focus:ring-2 focus:ring-fuchsia-500 transition-all text-sm"
                  placeholder="admin123"
                />
              </div>
            </div>

            {error && (
              <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl">
                <p className="text-xs text-red-400 text-center font-medium">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 mt-2 bg-white text-neutral-900 rounded-xl font-bold hover:bg-neutral-200 transition-colors flex items-center justify-center gap-2 group disabled:opacity-70 text-sm"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-neutral-900 border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  Standard Admin Login
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>
        </div>
        
        <p className="text-center text-neutral-500 text-xs mt-6">
          Swapno Kutheir Control System • Red Bati International
        </p>
      </div>
    </div>
  );
}
