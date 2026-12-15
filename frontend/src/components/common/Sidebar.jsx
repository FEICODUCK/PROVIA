import { useState, useEffect } from "react";
import { NavLink } from "react-router";
import {
  LuLayoutDashboard,
  LuBriefcase,
  LuGitCommitHorizontal,
  LuUserPlus,
  LuMenu,
  LuX,
  LuAward,
} from "react-icons/lu";
import { useAuth } from "../../services/AuthContext"; // Sesuaikan path folder kamu

function Sidebar({ collapsed, onToggle, mobileOpen, onClose }) {
  const { user } = useAuth();
  const [isTransitioning, setIsTransitioning] = useState(false);

  useEffect(() => {
    setIsTransitioning(true);
    const timer = setTimeout(() => {
      setIsTransitioning(false);
    }, 300);

    return () => clearTimeout(timer);
  }, [collapsed]);

  if (!user) return null;

  const allMenuItems = [
    {
      title: "Dashboard",
      icon: LuLayoutDashboard,
      path: "/",
      roles: ["Mahasiswa", "Alumni", "Dosen", "Admin"],
    },
    {
      title: "Tempat Magang",
      icon: LuBriefcase,
      path: "/tempat-magang",
      roles: ["Mahasiswa", "Alumni", "Dosen", "Admin"],
    },
    {
      title: "Progres Magang",
      icon: LuGitCommitHorizontal,
      path: "/progres-magang",
      roles: ["Mahasiswa", "Alumni", "Dosen", "Admin"],
    },
    {
      title: "Sertifikat",
      icon: LuAward,
      path: "/sertifikat",
      roles: ["Mahasiswa"],
    },
    {
      title: "Kelola Akun",
      icon: LuUserPlus,
      path: "/kelola-akun",
      roles: ["Admin"],
    },
  ];

  const visibleMenuItems = allMenuItems.filter((item) =>
    item.roles.includes(user.role)
  );

  const contentVisibilityClass = isTransitioning
    ? "md:opacity-0 md:invisible"
    : "md:opacity-100 md:visible transition-opacity duration-200";

  return (
    <>
      {mobileOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
        />
      )}

      <aside
        onTransitionEnd={(e) => {
          if (e.propertyName === "width") {
            setIsTransitioning(false);
          }
        }}
        className={`
          fixed left-0 top-0 z-50
          flex h-dvh flex-col overflow-hidden
          bg-slate-800 text-white
          transition-all duration-300 ease-in-out
          ${collapsed ? "md:w-20" : "md:w-64"}
          w-64
          ${
            mobileOpen
              ? "translate-x-0"
              : "-translate-x-full md:translate-x-0"
          }
        `}
      >
        <div
          className={`flex h-16 shrink-0 items-center border-b border-slate-800 bg-slate-900 ${
            collapsed ? "justify-center px-0" : "justify-between px-3"
          }`}
        >
          {!collapsed && (
            <span
              className={`whitespace-nowrap text-xl font-bold tracking-wide ${contentVisibilityClass}`}
            >
              PROVIA
            </span>
          )}

          <button
            onClick={onToggle}
            aria-label="Toggle sidebar"
            className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-lg text-slate-300 transition-colors duration-200 hover:bg-slate-800 hover:text-[#6cb8f7] md:flex"
          >
            <LuMenu size={24} />
          </button>

          <button
            onClick={onClose}
            aria-label="close sidebar"
            className="rounded-lg p-2 text-slate-300 transition-colors hover:bg-slate-800 md:hidden"
          >
            <LuX size={21} />
          </button>
        </div>

        <nav
          className={`flex-1 space-y-2 overflow-y-auto overflow-x-hidden p-3 ${contentVisibilityClass}`}
        >
          {visibleMenuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.title}
                to={item.path}
                end={item.path === "/"}
                title={collapsed ? item.title : ""}
                onClick={onClose}
                className={({ isActive }) => `
                  flex w-full items-center rounded-lg px-3 py-3
                  text-sm font-medium transition-colors duration-200
                  ${collapsed ? "md:justify-center md:px-0" : "gap-3 md:justify-start"}
                  ${
                    isActive
                      ? "bg-[#6cb8f7]/15 text-[#6cb8f7]"
                      : "text-slate-300 hover:bg-slate-700/70 hover:text-white"
                  }
                `}
              >
                <Icon size={21} className="shrink-0" />
                {!collapsed && (
                  <span className="whitespace-nowrap">{item.title}</span>
                )}
              </NavLink>
            );
          })}
        </nav>
      </aside>
    </>
  );
}

export default Sidebar;