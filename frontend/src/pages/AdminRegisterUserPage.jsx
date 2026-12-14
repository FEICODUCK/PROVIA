import { useState } from "react";
import { Navigate } from "react-router";
import { LuUserPlus, LuPencil, LuTrash2, LuX } from "react-icons/lu";
import { useAuth } from "../services/AuthContext";

function AdminRegisterUserPage() {
  const {
    user,
    registeredUsers,
    registerByAdmin,
    updateUserByAdmin,
    deleteUserByAdmin,
  } = useAuth();

  const [editingId, setEditingId] = useState(null);
  const [role, setRole] = useState("Dosen");
  const [name, setName] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  if (user?.role !== "Admin") {
    return <Navigate to="/" replace />;
  }

  const resetForm = () => {
    setEditingId(null);
    setRole("Dosen");
    setName("");
    setIdentifier("");
    setEmail("");
    setPassword("");
  };

  const handleStartEdit = (acc) => {
    setFeedback({ type: "", text: "" });
    setEditingId(acc.id);
    setRole(acc.role);
    setName(acc.name);
    setIdentifier(acc.identifier);
    setEmail(acc.email);
    setPassword("");
  };

  const handleDelete = async (acc) => {
    const confirmed = window.confirm(
      `Yakin ingin menghapus akun ${acc.role} "${acc.name}"?`
    );
    if (!confirmed) return;

    setFeedback({ type: "", text: "" });
    const res = await deleteUserByAdmin(acc.id);

    if (res.success) {
      if (editingId === acc.id) resetForm();
      setFeedback({
        type: "success",
        text: res.message || `Akun ${acc.name} berhasil dihapus.`,
      });
    } else {
      setFeedback({
        type: "error",
        text: res.message || "Gagal menghapus akun.",
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback({ type: "", text: "" });

    if (editingId) {
      const res = await updateUserByAdmin(editingId, {
        name,
        identifier,
        email,
        password,
        role,
      });

      if (res.success) {
        setFeedback({
          type: "success",
          text: res.message || `Akun ${role} berhasil diperbarui.`,
        });
        resetForm();
      } else {
        setFeedback({
          type: "error",
          text: res.message || "Gagal memperbarui akun.",
        });
      }
    } else {
      const res = await registerByAdmin({
        name,
        identifier,
        email,
        password,
        role,
      });

      if (res.success) {
        setFeedback({
          type: "success",
          text: res.message || `Akun ${role} berhasil didaftarkan.`,
        });
        resetForm();
      } else {
        setFeedback({
          type: "error",
          text: res.message || "Gagal mendaftarkan akun.",
        });
      }
    }
  };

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
          Admin dapat mendaftarkan akun baru, memperbarui data, maupun menghapus akun Dosen dan Alumni.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        {/* Form Pendaftaran / Edit oleh Admin */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
          <div className="mb-4 flex items-center justify-between text-slate-900">
            <div className="flex items-center gap-2">
              {editingId ? (
                <LuPencil size={19} color="#6cb8f7" />
              ) : (
                <LuUserPlus size={20} color="#6cb8f7" />
              )}
              <h2 className="text-base font-bold">
                {editingId ? "Edit Akun Terdaftar" : "Tambah Akun Baru"}
              </h2>
            </div>

            {editingId && (
              <button
                type="button"
                onClick={() => {
                  resetForm();
                  setFeedback({ type: "", text: "" });
                }}
                className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-200"
              >
                <LuX size={13} />
                <span>Batal</span>
              </button>
            )}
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
                  role === "Dosen"
                    ? "Dr. Budi Santoso"
                    : "Siti Nurhaliza, S.Kom."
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
                {editingId
                  ? "Kata Sandi Baru (Kosongkan jika tetap)"
                  : "Kata Sandi Awal"}
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={
                  editingId
                    ? "Isi hanya jika ingin reset password"
                    : "Buat kata sandi sementara"
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#6cb8f7] focus:outline-none"
                required={!editingId}
              />
            </div>

            <button
              type="submit"
              className="mt-2 w-full rounded-lg bg-[#6cb8f7] py-2.5 text-sm font-bold text-white transition-opacity hover:opacity-90"
            >
              {editingId ? "Simpan Perubahan" : `Daftarkan Akun ${role}`}
            </button>
          </form>
        </div>

        {/* Daftar Akun Dosen & Alumni Terdaftar */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-3">
          <h2 className="mb-4 text-base font-bold text-slate-900">
            Akun Dosen & Alumni Terdaftar ({staffAccounts.length})
          </h2>

          <div className="flex flex-col gap-2.5">
            {staffAccounts.map((acc) => {
              const isBeingEdited = editingId === acc.id;
              return (
                <div
                  key={acc.id}
                  className={`flex items-center justify-between gap-3 rounded-lg border px-4 py-3 transition-colors ${
                    isBeingEdited
                      ? "border-[#6cb8f7] bg-[#6cb8f7]/10"
                      : "border-slate-100 bg-slate-50"
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-sm font-bold text-slate-900">
                        {acc.name}
                      </p>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                          acc.role === "Dosen"
                            ? "bg-purple-100 text-purple-700"
                            : "bg-emerald-100 text-emerald-700"
                        }`}
                      >
                        {acc.role}
                      </span>
                    </div>
                    <p className="truncate text-xs text-slate-500">
                      {acc.email} • ID: {acc.identifier}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleStartEdit(acc)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[#6cb8f7] hover:text-[#6cb8f7]"
                    >
                      <LuPencil size={13} />
                      <span>Edit</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(acc)}
                      className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-50"
                    >
                      <LuTrash2 size={13} />
                      <span>Hapus</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminRegisterUserPage;