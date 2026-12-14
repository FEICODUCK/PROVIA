import { Link } from "react-router";
import { LuMenu } from "react-icons/lu";
import { useAuth } from "../../services/AuthContext"; // Sesuaikan jika folder kamu ../../context/AuthContext
import SearchBar from "../ui/SearchBar";
import AccountDropdown from "../ui/AccountDropDown";

function AppNavbar({ onMenuClick, searchQuery, onSearchChange }) {
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-40 flex h-16 w-full items-center justify-between gap-3 border-b border-slate-800 bg-slate-900 px-5 shadow-sm">
      {/* Bagian Kiri */}
      <div className="flex flex-1 items-center justify-start">
        {user ? (
          /* Tombol Burger Mobile hanya muncul saat user sudah login (ada Sidebar) */
          <button
            type="button"
            onClick={onMenuClick}
            aria-label="Buka sidebar"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-200 transition-colors duration-200 hover:bg-slate-800 hover:text-[#6cb8f7] md:hidden"
          >
            <LuMenu size={23} />
          </button>
        ) : (
          /* Logo PROVIA di Navbar saat mode Guest (karena Sidebar disembunyikan) */
          <Link
            to="/"
            className="text-xl font-bold tracking-wide text-white transition-colors hover:text-[#6cb8f7]"
          >
            PROVIA
          </Link>
        )}
      </div>

      {/* Bagian Tengah */}
      <div className="flex w-full max-w-md justify-center">
        <SearchBar searchQuery={searchQuery} onSearchChange={onSearchChange} />
      </div>

      {/* Bagian Kanan */}
      <div className="flex flex-1 items-center justify-end gap-2">
        {user ? (
          <AccountDropdown />
        ) : (
          <>
            <Link
              to="/login"
              className="rounded-lg border border-slate-700 px-3.5 py-1.5 text-sm font-semibold text-slate-200 transition-colors hover:border-[#6cb8f7] hover:text-[#6cb8f7]"
            >
              Login
            </Link>
            <Link
              to="/register"
              className="rounded-lg bg-[#6cb8f7] px-3.5 py-1.5 text-sm font-semibold text-slate-900 transition-opacity hover:opacity-90"
            >
              Daftar
            </Link>
          </>
        )}
      </div>
    </header>
  );
}

export default AppNavbar;