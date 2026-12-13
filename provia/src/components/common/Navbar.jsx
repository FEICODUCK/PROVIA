import { LuMenu } from "react-icons/lu";
import SearchBar from "../ui/SearchBar";
import AccountDropdown from "../ui/AccountDropDown";

function AppNavbar({ onMenuClick, searchQuery, onSearchChange }) {
  return (
    <header className="sticky top-0 z-40 flex h-16 w-full items-center justify-between gap-3 border-b border-slate-800 bg-slate-900 px-5 shadow-sm">
      {/* Bagian Kiri */}
      <div className="flex flex-1 items-center justify-start">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Buka sidebar"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-200 transition-colors duration-200 hover:bg-slate-800 hover:text-[#6cb8f7] md:hidden"
        >
          <LuMenu size={23} />
        </button>
      </div>

      {/* Bagian Tengah (SearchBar Selalu Presisi di Tengah) */}
      <div className="flex w-full max-w-md justify-center">
        <SearchBar
          searchQuery={searchQuery}
          onSearchChange={onSearchChange}
        />
      </div>

      {/* Bagian Kanan (Akun / Profil) */}
      <div className="flex flex-1 items-center justify-end">
        <AccountDropdown />
      </div>
    </header>
  );
}

export default AppNavbar;