import { FaSearchengin } from "react-icons/fa6";

function SearchBar({ searchQuery, onSearchChange }) {
  return (
    <div className="flex w-full items-center gap-2 rounded-full border border-slate-700 bg-slate-800 px-3 py-2 transition-colors focus-within:border-[#6cb8f7]">
      {/* Ikon Kaca Pembesar duduk rapi di dalam flex */}
      <FaSearchengin size={25} className="shrink-0 text-slate-400" />

      {/* Input transparan mengisi sisa ruang */}
      <input
        type="text"
        value={searchQuery}
        onChange={(e) => onSearchChange(e.target.value)}
        placeholder="Cari posisi, perusahaan, atau lokasi..."
        className="w-full min-w-0 bg-transparent text-sm text-white placeholder-slate-400 focus:outline-none"
      />

      {/* Tombol Reset (X) */}
      {searchQuery && (
        <button
          type="button"
          onClick={() => onSearchChange("")}
          aria-label="Hapus pencarian"
          className="shrink-0 text-slate-400 transition-colors hover:text-white"
        >
        </button>
      )}
    </div>
  );
}

export default SearchBar;