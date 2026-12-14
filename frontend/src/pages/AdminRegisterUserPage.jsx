import { useState } from "react";
import { Navigate } from "react-router";
import { LuUserPlus, LuCheck } from "react-icons/lu";
import { useAuth } from "../services/AuthContext";

function AdminRegisterUserPage() {
  const { user, registeredUsers, registerByAdmin } = useAuth();

  const [role, setRole] = useState("Dosen");
  const [name, setName] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  // Lindungi halaman: selain Admin otomatis dikembalikan ke beranda
  if (user?.role !== "Admin") {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback({ type: "", text: "" });

    const res = await registerByAdmin({ name, identifier, email, password, role });

    if (res.success) {
      setFeedback({
        type: "success",
        text: res.message || `Akun ${role} berhasil didaftarkan.`,
      });
      setName("");
      setIdentifier("");
      setEmail("");
      setPassword("");
    } else {
      setFeedback({
        type: "error",
        text: res.message || "Gagal mendaftarkan akun.",
      });
    }
  };

  // Filter akun Dosen & Alumni untuk ditampilkan di tabel ringkas
  const staffAccounts = registeredUsers.filter((u) =>
    ["Dosen", "Alumni"].includes(u.role)
  );

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">
          Kelola & Daftarkan Akun Dosen / Alumni
        </h1>
        <p className="text-sm text-slate-500">
          Akun Dosen dan Alumni didaftarkan oleh Admin agar dapat mengakses portal login masing-masing.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        {/* Form Pendaftaran oleh Admin */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
          <div className="mb-4 flex items-center gap-2 text-slate-900">
            <LuUserPlus size={20} color="#6cb8f7" />
            <h2 className="text-base font-bold">Tambah Akun Baru</h2>
          </div>

          {feedback.text && (
            <div
              className={`mb-4 rounded-lg px-3 py-2 text-xs font-medium ${
                feedback.type === "success"
                  ? "border border-green-200 bg-green-50 text-green-700"
                  : "border border-red-200 bg-red-50 text-red-600"
              }`}
            >
              {feedback.text}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Peran Akun
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#6cb8f7] focus:outline-none"
              >
                <option value="Dosen">Dosen</option>
                <option value="Alumni">Alumni</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Nama Lengkap & Gelar
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={
                  role === "Dosen" ? "Dr. Budi Santoso" : "Siti Nurhaliza, S.Kom."
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#6cb8f7] focus:outline-none"
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                {role === "Dosen" ? "NIDN" : "Tahun Lulus / ID Alumni"}
              </label>
              <input
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder={role === "Dosen" ? "0412088501" : "AL-2023-014"}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#6cb8f7] focus:outline-none"
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Email Login
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@provia.ac.id"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#6cb8f7] focus:outline-none"
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Kata Sandi Awal
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Buat kata sandi sementara"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#6cb8f7] focus:outline-none"
                required
              />
            </div>

            <button
              type="submit"
              className="mt-2 w-full rounded-lg bg-[#6cb8f7] py-2.5 text-sm font-bold text-white transition-opacity hover:opacity-90"
            >
              Daftarkan Akun {role}
            </button>
          </form>
        </div>

        {/* Daftar Akun Dosen & Alumni Terdaftar */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-3">
          <h2 className="mb-4 text-base font-bold text-slate-900">
            Akun Dosen & Alumni Terdaftar ({staffAccounts.length})
          </h2>

          <div className="flex flex-col gap-2.5">
            {staffAccounts.map((acc) => (
              <div
                key={acc.id}
                className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 px-4 py-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-bold text-slate-900">{acc.name}</p>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        acc.role === "Dosen"
                          ? "bg-purple-100 text-purple-700"
                          : "bg-emerald-100 text-emerald-700"
                      }`}
                    >
                      {acc.role}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">
                    {acc.email} • ID: {acc.identifier}
                  </p>
                </div>

                <LuCheck size={18} className="text-emerald-500" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminRegisterUserPage;