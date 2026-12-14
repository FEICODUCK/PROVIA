import { useState } from "react";
import Sidebar from "../components/common/Sidebar";
import AppNavbar from "../components/common/Navbar";
import { useAuth } from "../services/AuthContext";

function DashboardLayout({ children, searchQuery, onSearchChange }) {
  const { user } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const isLoggedIn = Boolean(user);

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Tampilkan Sidebar HANYA jika user sudah login (bukan Guest) */}
      {isLoggedIn && (
        <Sidebar
          collapsed={collapsed}
          onToggle={() => setCollapsed((prev) => !prev)}
          mobileOpen={mobileOpen}
          onClose={() => setMobileOpen(false)}
        />
      )}

      {/* Konten Utama: beri padding-left hanya jika Sidebar tampil */}
      <div
        className={`flex min-h-screen flex-col transition-all duration-300 ${
          isLoggedIn ? (collapsed ? "md:pl-20" : "md:pl-64") : "pl-0"
        }`}
      >
        <AppNavbar
          onMenuClick={() => setMobileOpen(true)}
          searchQuery={searchQuery}
          onSearchChange={onSearchChange}
        />

        <main className="flex-1 p-5 md:p-7">{children}</main>
      </div>
    </div>
  );
}

export default DashboardLayout;