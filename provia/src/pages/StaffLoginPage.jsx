import { useState } from "react";
import { useParams, useNavigate, Navigate, Link } from "react-router";
import { LuLock, LuUser, LuArrowLeft, LuShieldAlert } from "react-icons/lu";
import { useAuth } from "../services/AuthContext"; // Sesuaikan jika folder kamu ../context/AuthContext

const STAFF_META = {
  admin: {
    role: "Admin",
    badge: "Portal Administrator",
    title: "Login Administrator",
    subtitle: "Masuk sebagai pengelola sistem dan pendaftaran akun PROVIA.",
    idLabel: "Username atau Email Admin",
    idPlaceholder: "admin atau fery.admin@provia.ac.id",
    note: "Akses terbatas hanya untuk Administrator terdaftar.",
  },
  dosen: {
    role: "Dosen",
    badge: "Portal Dosen",
    title: "Login Dosen",
    subtitle: "Masuk menggunakan NIDN atau email dosen yang telah terdaftar.",
    idLabel: "NIDN atau Email Dosen",
    idPlaceholder: "0412088501 atau budi.dosen@provia.ac.id",
    note: "Belum memiliki akun? Akun Dosen didaftarkan langsung oleh Admin.",
  },
  alumni: {
    role: "Alumni",
    badge: "Portal Alumni",
    title: "Login Alumni",
    subtitle: "Masuk untuk membagikan dan mengelola informasi tempat magang.",
    idLabel: "Email atau ID Alumni",
    idPlaceholder: "siti.alumni@provia.ac.id",
    note: "Belum memiliki akun? Akun Alumni didaftarkan oleh Admin.",
  },
};

function StaffLoginPage() {
  const { role } = useParams();
  const navigate = useNavigate();
  const { login } = useAuth();

  const roleKey = role?.toLowerCase();
  const meta = STAFF_META[roleKey];

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  if (!meta) {
    return <Navigate to="/login" replace />;
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMsg("");

    const res = login(meta.role, identifier, password);
    if (res.success) {
      navigate("/");
    } else {
      setErrorMsg(res.message);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-white px-4 py-8">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 shadow-md">
        <Link
          to="/"
          className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition-colors hover:text-[#6cb8f7]"
        >
          <LuArrowLeft size={14} />
          <span>Kembali ke Daftar Magang</span>
        </Link>

        {/* Badge dengan aksen #6cb8f7 */}
        <div className="mb-2">
          <span className="inline-block rounded-full bg-[#6cb8f7]/15 px-3 py-1 text-xs font-bold text-[#6cb8f7]">
            {meta.badge}
          </span>
        </div>

        <h1 className="text-xl font-bold text-slate-900">{meta.title}</h1>
        <p className="mt-1 text-xs text-slate-500">{meta.subtitle}</p>

        {errorMsg && (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-3.5">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              {meta.idLabel}
            </label>
            <div className="flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 focus-within:border-[#6cb8f7]">
              <LuUser size={16} className="text-slate-400" />
              <input
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder={meta.idPlaceholder}
                className="w-full text-sm text-slate-900 focus:outline-none"
                required
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Kata Sandi
            </label>
            <div className="flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 focus-within:border-[#6cb8f7]">
              <LuLock size={16} className="text-slate-400" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan kata sandi"
                className="w-full text-sm text-slate-900 focus:outline-none"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="mt-2 w-full rounded-lg bg-[#6cb8f7] py-2.5 text-sm font-bold text-white transition-opacity hover:opacity-90"
          >
            Masuk
          </button>
        </form>

        {/* Footer Info dengan ikon #6cb8f7 */}
        <div className="mt-5 border-t border-slate-100 pt-4">
          <div className="flex items-start gap-2 rounded-lg bg-slate-50 px-3 py-2.5 text-xs text-slate-500">
            <LuShieldAlert size={15} className="mt-0.5 shrink-0 text-[#6cb8f7]" />
            <span>{meta.note}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default StaffLoginPage;