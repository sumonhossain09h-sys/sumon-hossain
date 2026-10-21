/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter, Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import AdminDashboard from "./pages/AdminDashboard";
import AdminLogin from "./pages/AdminLogin";
import VirtualTrial from "./pages/VirtualTrial";
import ProtectedRoute from "./components/ProtectedRoute";
import { ShopProvider } from "./context/ShopContext";
import { NotificationProvider } from "./context/NotificationContext";

export default function App() {
  return (
    <ShopProvider>
      <NotificationProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Layout />}>
              <Route index element={<Home />} />
              <Route path="trial" element={<VirtualTrial />} />
            </Route>
            
            <Route path="/admin" element={<AdminLogin />} />
            <Route 
              path="/admin/dashboard" 
              element={
                <ProtectedRoute>
                  <div className="min-h-screen bg-[#FAFAFA] text-neutral-900 font-sans">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
                      <AdminDashboard />
                    </div>
                  </div>
                </ProtectedRoute>
              } 
            />
          </Routes>
        </BrowserRouter>
      </NotificationProvider>
    </ShopProvider>
  );
}
