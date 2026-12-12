import { Navbar } from "flowbite-react";
import {
  LuUserRound,
  LuChevronDown,
  LuMenu,
} from "react-icons/lu";

function AppNavbar({ onMenuClick }) {
  const user = {
    name: "Fery",
    role: "Admin",
  };

  return (
    <Navbar
      fluid
      className="sticky top-0 z-40 border-b border-slate-800 bg-slate-900 px-5 py-2 shadow-sm"
    >
      {/* Mobile Burger */}
      <button
        type="button"
        onClick={onMenuClick}
        aria-label="Buka sidebar"
        className="flex h-9 w-9 items-center justify-center rounded-lg text-gray-200 transition-colors duration-200 hover:bg-slate-800 hover:text-[#6cb8f7] md:hidden"
      >
        <LuMenu size={23} />
      </button>

      {/* User Actions */}
      <div className="flex items-center gap-3 ml-auto">
        {/* Profile */}
        <button
          type="button"
          className="group flex items-center gap-2 rounded-lg px-2 py-1 transition-colors duration-200 hover:bg-gray-700"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#6cb8f7]/20">
            <LuUserRound size={19} color="#6cb8f7" />
          </div>

          <div className="hidden text-left sm:block">
            <p className="text-sm font-semibold leading-5 text-white">
              {user.name}
            </p>

            <p className="text-xs font-medium leading-4 text-gray-300">
              {user.role}
            </p>
          </div>

          <LuChevronDown
            size={16}
            color="#D1D5DB"
            className="transition-colors duration-200 group-hover:text-[#6cb8f7]"
          />
        </button>
      </div>
    </Navbar>
  );
}

export default AppNavbar;
