import { useState } from "react";
import { useNavigate, Link, useLocation } from "react-router";
import { LuLock, LuUser, LuMail, LuIdCard, LuArrowLeft } from "react-icons/lu";
import { useAuth } from "../services/AuthContext"; // Sesuaikan jika folder kamu ../context/AuthContext

function StudentAuthPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { login, registerMahasiswa, registeredUsers = [] } = useAuth();
  const dosenList = registeredUsers.filter((u) => u.role === "Dosen");
  const [dosenId, setDosenId] = useState("");

  const isRegisterMode = location.pathname === "/register";

  const [name, setName] = useState("");
  const [nim, setNim] = useState("");
  const [email, setEmail] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (isRegisterMode) {
      const res = await registerMahasiswa({ name, nim, email, password, dosenId });
      if (res.success) {
        navigate("/");
      } else {
        setErrorMsg(res.message);
      }
    } else {
      const res = await login("Mahasiswa", identifier, password);
      if (res.success) {
        navigate("/");
      } else {
        setErrorMsg(res.message);
      }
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
          <span>Kembali</span>
        </Link>

        <h1 className="text-xl font-bold text-slate-900">
          {isRegisterMode ? "Daftar Akun Mahasiswa" : "Login Mahasiswa"}
        </h1>
        <p className="mt-1 text-xs text-slate-500">
          {isRegisterMode
            ? "Buat akun menggunakan NIM aktif untuk melamar tempat magang."
            : "Masuk menggunakan NIM atau email mahasiswa yang telah terdaftar."}
        </p>

        {errorMsg && (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-3.5">
          {isRegisterMode ? (
            <>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Nama Lengkap
                </label>
                <div className="flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 focus-within:border-[#6cb8f7]">
                  <LuUser size={16} className="text-slate-400" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Contoh: Fery Harmawan"
                    className="w-full text-sm text-slate-900 focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  NIM
                </label>
                <div className="flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 focus-within:border-[#6cb8f7]">
                  <LuIdCard size={16} className="text-slate-400" />
                  <input
                    type="text"
                    value={nim}
                    onChange={(e) => setNim(e.target.value)}
                    placeholder="Contoh: 2505619"
                    className="w-full text-sm text-slate-900 focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Email Mahasiswa
                </label>
                <div className="flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 focus-within:border-[#6cb8f7]">
                  <LuMail size={16} className="text-slate-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@provia.ac.id"
                    className="w-full text-sm text-slate-900 focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Dosen Pembimbing Magang
                </label>
                <select
                  value={dosenId}
                  onChange={(e) => setDosenId(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#6cb8f7] focus:outline-none"
                  required
                >
                  <option value="">-- Pilih Dosen Pembimbing --</option>
                  {dosenList.map((dsn) => (
                    <option key={dsn.id} value={dsn.id}>
                      {dsn.name} (NIDN: {dsn.identifier})
                    </option>
                  ))}
                </select>
              </div>
            </>
          ) : (
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                NIM atau Email
              </label>
              <div className="flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 focus-within:border-[#6cb8f7]">
                <LuUser size={16} className="text-slate-400" />
                <input
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="237006001 atau email@provia.ac.id"
                  className="w-full text-sm text-slate-900 focus:outline-none"
                  required
                />
              </div>
            </div>
          )}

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
            {isRegisterMode ? "Daftar Sekarang" : "Masuk"}
          </button>
        </form>

        {/* Tautan Highlight #6cb8f7 */}
        <div className="mt-5 border-t border-slate-100 pt-4 text-center text-xs text-slate-600">
          {isRegisterMode ? (
            <>
              Sudah punya akun mahasiswa?{" "}
              <Link
                to="/login"
                onClick={() => setErrorMsg("")}
                className="font-bold text-[#6cb8f7] hover:underline"
              >
                Login di sini
              </Link>
            </>
          ) : (
            <>
              Belum punya akun?{" "}
              <Link
                to="/register"
                onClick={() => setErrorMsg("")}
                className="font-bold text-[#6cb8f7] hover:underline"
              >
                Daftarkan akun baru
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default StudentAuthPage;