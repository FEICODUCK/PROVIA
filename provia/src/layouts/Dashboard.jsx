import { useState } from "react";
import AppNavbar from "../components/common/Navbar";
import Sidebar from "../components/common/Sidebar";

function DashboardLayout({ children, searchQuery, onSearchChange }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gray-100">

      {/* Navbar */}
      <AppNavbar
        onMenuClick={() => setMobileOpen(true)}
        searchQuery={searchQuery}
        onSearchChange={onSearchChange}
      />

      {/* Sidebar */}
      <Sidebar
        collapsed={collapsed}
        onToggle={() => setCollapsed(!collapsed)}
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />

      {/* Main Content */}
      <main
        className={`
          min-h-[calc(100vh-64px)]
          p-5 md:p-8
          transition-all duration-300 ease-in-out
          ${collapsed ? "md:ml-20" : "md:ml-64"}
        `}
      >
        {children}
      </main>
    </div>
  );
}

export default DashboardLayout;
