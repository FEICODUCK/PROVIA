
import {
  LuGraduationCap,
  LuLayoutDashboard,
  LuUsers,
  LuUserRound,
  LuSettings,
  LuLogOut,
  LuMenu,
  LuX,
} from "react-icons/lu";

function Sidebar({
  collapsed,
  onToggle,
  mobileOpen,
  onClose,
}) {
  const menuItems = [
    { title: "Dashboard", icon: LuLayoutDashboard },
    { title: "Profil", icon: LuUsers },
    { title: "Laporan", icon: LuGraduationCap },
    { title: "Dosen", icon: LuUserRound },
  ];

  return (
    <>
      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
        />
      )}

      <aside
        className={`
          fixed left-0 top-0 z-50
          flex h-dvh flex-col
          bg-gray-800 text-white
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
        {/* Logo */}
        <div
        className={`bg-gray-900 flex h-15 shrink-0 items-center transition-all duration-300 ease-in-out ${
            collapsed ? "justify-center px-0" : "justify-between px-3"
        }`}
        >
            <div
                className={`flex items-center gap-3 overflow-hidden transition-all duration-300 ease-in-out ${
                collapsed
                    ? "w-0 opacity-0"
                    : "w-auto opacity-100"
                }`}
            >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-500">
                <LuGraduationCap size={21} color="#FFFFFF" />
                </div>

                <span className="whitespace-nowrap text-xl font-bold tracking-wide">
                    PROVIA
                </span>
            </div>

            {/* Desktop Burger */}
            <button
                onClick={onToggle}
                aria-label="Toggle sidebar"
                className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-lg text-gray-300 transition-colors duration-200 hover:bg-gray-700 hover:text-indigo-300 md:flex"
            >
                <LuMenu size={24} />
            </button>

            {/* Mobile Close */}
            <button
                onClick={onClose}
                aria-label="close sidebar"
                className="rounded-lg p-2 text-gray-300 transition-colors hover:bg-gray-700 md:hidden"
            >
                <LuX size={21} />
            </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-2 overflow-y-auto overflow-x-hidden p-3">
          {menuItems.map((item, index) => {
            const Icon = item.icon;
            const active = index === 0;

            return (
              <button
                key={item.title}
                title={collapsed ? item.title : ""}
                onClick={onClose}
                className={`
                  flex w-full items-center gap-3 rounded-lg px-3 py-3
                  text-sm font-medium transition-colors duration-200
                  "md:justify-start"
                  ${
                    active
                      ? "bg-indigo-500/15 text-indigo-300"
                      : "text-gray-300 hover:bg-gray-700 hover:text-white"
                  }
                `}
              >
                <Icon size={21} className="shrink-0" />

                <span
                  className={`whitespace-nowrap ${
                    collapsed ? "md:hidden" : ""
                  }`}
                >
                  {item.title}
                </span>
              </button>
            );
          })}
        </nav>

        <div className="shrink-0 p-3">
          <button
            title={collapsed ? "Pengaturan" : ""}
            className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm text-gray-300 transition-colors hover:bg-gray-700 hover:text-white ${
              collapsed ? "md:justify-center" : ""
            }`}
          >
            <LuSettings size={21} className="shrink-0" />

            <span className={collapsed ? "md:hidden" : ""}>
              Pengaturan
            </span>
          </button>

          <button
            title={collapsed ? "Keluar" : ""}
            className={`mt-1 flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm text-rose-400 transition-colors hover:bg-rose-500/10 ${
              collapsed ? "md:justify-center" : ""
            }`}
          >
            <LuLogOut size={21} className="shrink-0" />

            <span className={collapsed ? "md:hidden" : ""}>
              Keluar
            </span>
          </button>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
