import { Navbar, NavbarBrand } from "flowbite-react";
import { LuGraduationCap, LuBell, LuUserRound, LuChevronDown } from "react-icons/lu";

function AppNavbar() {
  const user = {
    name: "Fery",
    role: "Admin",
  };

  return (
    <Navbar fluid className="!border-b !border-gray-700 !bg-gray-800 px-5 py-2 shadow-sm sticky top-0 z-50">
        {/* Logo */}
        <NavbarBrand href="/" className="gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg !bg-indigo-500">
            <LuGraduationCap size={19} color="#FFFFFF" />
            </div>

            <span className="!text-lg !font-bold !tracking-wide !text-white">
            PROVIA
            </span>
        </NavbarBrand>

        {/* User Actions */}
        <div className="flex items-center gap-3">
            {/* Notification */}
            <button
            type="button"
            aria-label="Notifikasi"
            className="relative flex h-9 w-9 items-center justify-center rounded-lg !text-gray-200 transition-colors duration-200 hover:!bg-gray-700 hover:!text-indigo-300"
            >
            <LuBell size={20} strokeWidth={2.2} />
            <span className="absolute right-2 top-2 h-2 w-2 rounded-full border-2 border-gray-800 !bg-rose-400" />
            </button>

            {/* Profile */}
            <button
            type="button"
            className="group flex items-center gap-2 rounded-lg px-2 py-1 transition-colors duration-200 hover:!bg-gray-700"
            >
            <div className="flex h-8 w-8 items-center justify-center rounded-full !bg-indigo-500/20">
                <LuUserRound size={19} color="#A5B4FC" />
            </div>

            <div className="hidden text-left sm:block">
                <p className="!text-sm !font-semibold !leading-5 !text-white">
                {user.name}
                </p>

                <p className="!text-xs !font-medium !leading-4 !text-gray-300">
                {user.role}
                </p>
            </div>

            <LuChevronDown
                size={16}
                color="#D1D5DB"
                className="transition-colors duration-200 group-hover:!text-indigo-300"
            />
            </button>
        </div>
    </Navbar>
  );
}

export default AppNavbar