import { useState } from "react";
import { Navigate } from "react-router";
import {
  LuUserPlus,
  LuPencil,
  LuTrash2,
  LuX,
  LuFileSpreadsheet,
  LuFileText,
  LuSearch,
} from "react-icons/lu";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { useAuth } from "../services/AuthContext";

function AdminRegisterUserPage() {
  const {
    user,
    registeredUsers,
    registerByAdmin,
    updateUserByAdmin,
    deleteUserByAdmin,
  } = useAuth();

  // State Form Tambah / Edit
  const [editingId, setEditingId] = useState(null);
  const [role, setRole] = useState("Mahasiswa");
  const [name, setName] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [email, setEmail] = useState("");
  const [prodi, setProdi] = useState("Informatika");
  const [semester, setSemester] = useState(6);
  const [password, setPassword] = useState("");
  const [feedback, setFeedback] = useState({ type: "", text: "" });
  const [dosenId, setDosenId] = useState("");
  const dosenList = registeredUsers.filter((u) => u.role === "Dosen");

  // State Filter & Pencarian Tabel
  const [roleFilter, setRoleFilter] = useState("Semua");
  const [searchTerm, setSearchTerm] = useState("");

  if (user?.role !== "Admin") {
    return <Navigate to="/" replace />;
  }

  const resetForm = () => {
    setEditingId(null);
    setRole("Mahasiswa");
    setName("");
    setIdentifier("");
    setEmail("");
    setProdi("Informatika");
    setSemester(6);
    setPassword("");
  };

  const handleStartEdit = (acc) => {
    setFeedback({ type: "", text: "" });
    setEditingId(acc.id);
    setRole(acc.role);
    setName(acc.name);
    setIdentifier(acc.identifier);
    setEmail(acc.email);
    setProdi(acc.prodi || "Informatika");
    setSemester(acc.semester || 6);
    setPassword("");
  };

  const handleDelete = async (acc) => {
    const confirmed = window.confirm(
      `Yakin ingin menghapus akun ${acc.role} "${acc.name}" (${acc.identifier})?`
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

    const payload = {
      name,
      identifier,
      email,
      password,
      role,
      prodi: role === "Mahasiswa" ? prodi : null,
      semester: role === "Mahasiswa" ? Number(semester) : null,
      dosen_id: role === "Mahasiswa" && dosenId ? Number(dosenId) : null,
    };

    if (editingId) {
      const res = await updateUserByAdmin(editingId, payload);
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
      const res = await registerByAdmin(payload);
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

  // Filter akun selain Admin (Mahasiswa, Dosen, Alumni)
  const managedAccounts = registeredUsers.filter((u) =>
    ["Mahasiswa", "Dosen", "Alumni"].includes(u.role)
  );

  const filteredAccounts = managedAccounts.filter((acc) => {
    const matchRole = roleFilter === "Semua" || acc.role === roleFilter;
    const keyword = searchTerm.toLowerCase();
    const matchSearch =
      acc.name.toLowerCase().includes(keyword) ||
      acc.identifier.toLowerCase().includes(keyword) ||
      acc.email.toLowerCase().includes(keyword);
    return matchRole && matchSearch;
  });

  // EXPORT KE EXCEL (.xlsx)
  const handleExportExcel = () => {
    if (filteredAccounts.length === 0) return;

    const rows = filteredAccounts.map((acc, index) => ({
      No: index + 1,
      "Nama Lengkap": acc.name,
      Peran: acc.role,
      "NIM / NIDN / ID Alumni": acc.identifier,
      Email: acc.email,
      "Program Studi": acc.role === "Mahasiswa" ? acc.prodi || "-" : "-",
      Semester: acc.role === "Mahasiswa" ? acc.semester || "-" : "-",
    }));

    const worksheet = XLSX.utils.json_to_sheet(rows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Data Pengguna");

    const fileSuffix = roleFilter.toLowerCase();
    XLSX.writeFile(workbook, `Data_Pengguna_PROVIA_${fileSuffix}.xlsx`);
  };

  // EXPORT KE PDF (.pdf)
  const handleExportPDF = () => {
    if (filteredAccounts.length === 0) return;

    const doc = new jsPDF();
    doc.setFontSize(14);
    doc.text("Laporan Data Pengguna Sistem PROVIA", 14, 16);

    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(
      `Kategori: ${roleFilter} | Total Data: ${filteredAccounts.length} Akun`,
      14,
      23
    );

    const tableColumn = [
      "No",
      "Nama Lengkap",
      "Peran",
      "NIM / NIDN / ID",
      "Email",
      "Keterangan",
    ];

    const tableRows = filteredAccounts.map((acc, index) => [
      index + 1,
      acc.name,
      acc.role,
      acc.identifier,
      acc.email,
      acc.role === "Mahasiswa"
        ? `${acc.prodi || "Informatika"} (Sem ${acc.semester || 6})`
        : "-",
    ]);

    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 28,
      styles: { fontSize: 8.5 },
      headStyles: { fillColor: [108, 184, 247] },
    });

    const fileSuffix = roleFilter.toLowerCase();
    doc.save(`Data_Pengguna_PROVIA_${fileSuffix}.pdf`);
  };

  const getRoleBadgeStyle = (r) => {
    if (r === "Mahasiswa") return "bg-sky-100 text-sky-700";
    if (r === "Dosen") return "bg-purple-100 text-purple-700";
    return "bg-emerald-100 text-emerald-700";
  };

  const getIdentifierLabel = (r) => {
    if (r === "Mahasiswa") return "NIM";
    if (r === "Dosen") return "NIDN";
    return "Tahun Lulus / ID Alumni";
  };

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">
          Kelola Akun Mahasiswa, Dosen & Alumni
        </h1>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Form Pendaftaran / Edit (4 kolom) */}
        <div className="h-fit rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-4">
          <div className="mb-4 flex items-center justify-between text-slate-900">
            <div className="flex items-center gap-2">
              {editingId ? (
                <LuPencil size={18} color="#6cb8f7" />
              ) : (
                <LuUserPlus size={19} color="#6cb8f7" />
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
                <option value="Mahasiswa">Mahasiswa</option>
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
                  role === "Mahasiswa"
                    ? "Fery Harmawan"
                    : role === "Dosen"
                    ? "Dr. Budi Santoso"
                    : "Siti Aminah, S.Kom."
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#6cb8f7] focus:outline-none"
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                {getIdentifierLabel(role)}
              </label>
              <input
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder={
                  role === "Mahasiswa"
                    ? "2505619"
                    : role === "Dosen"
                    ? "0412088501"
                    : "AL-2023-014"
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#6cb8f7] focus:outline-none"
                required
              />
            </div>

            {role === "Mahasiswa" && (
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Dosen Pembimbing
                  </label>
                  <select
                    value={dosenId}
                    onChange={(e) => setDosenId(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#6cb8f7] focus:outline-none"
                  >
                    <option value="">-- Belum Ditentukan --</option>
                    {dosenList.map((dsn) => (
                      <option key={dsn.id} value={dsn.id}>
                        {dsn.name}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div className="col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Program Studi
                  </label>
                  <input
                    type="text"
                    value={prodi}
                    onChange={(e) => setProdi(e.target.value)}
                    placeholder="Informatika"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#6cb8f7] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Semester
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="14"
                    value={semester}
                    onChange={(e) => setSemester(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#6cb8f7] focus:outline-none"
                  />
                </div>
              </div>
            )}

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
                    : "Buat kata sandi"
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

        {/* Tabel Data Pengguna & Export (8 kolom) */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-8">
          {/* Baris Atas: Tab Filter Role + Tombol Export */}
          <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div className="flex flex-wrap gap-1.5">
              {["Semua", "Mahasiswa", "Dosen", "Alumni"].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setRoleFilter(tab)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                    roleFilter === tab
                      ? "bg-[#6cb8f7] text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleExportExcel}
                disabled={filteredAccounts.length === 0}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                <LuFileSpreadsheet size={14} />
                <span>Export Excel</span>
              </button>

              <button
                type="button"
                onClick={handleExportPDF}
                disabled={filteredAccounts.length === 0}
                className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                <LuFileText size={14} />
                <span>Export PDF</span>
              </button>
            </div>
          </div>

          {/* Pencarian */}
          <div className="mb-4 flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 focus-within:border-[#6cb8f7] focus-within:bg-white">
            <LuSearch size={15} className="text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Cari nama, NIM/NIDN/ID, atau email..."
              className="w-full bg-transparent text-xs text-slate-900 focus:outline-none"
            />
          </div>

          {/* Tabel Responsif */}
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-3.5 py-3">No</th>
                  <th className="px-3.5 py-3">Nama Pengguna</th>
                  <th className="px-3.5 py-3">Peran</th>
                  <th className="px-3.5 py-3">NIM / NIDN / ID</th>
                  <th className="px-3.5 py-3">Info Akademik</th>
                  <th className="px-3.5 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredAccounts.length === 0 ? (
                  <tr>
                    <td
                      colSpan="6"
                      className="px-4 py-8 text-center text-slate-400"
                    >
                      Tidak ada data akun yang sesuai dengan filter.
                    </td>
                  </tr>
                ) : (
                  filteredAccounts.map((acc, idx) => {
                    const isBeingEdited = editingId === acc.id;
                    return (
                      <tr
                        key={acc.id}
                        className={`transition-colors ${
                          isBeingEdited
                            ? "bg-[#6cb8f7]/10"
                            : "hover:bg-slate-50/80"
                        }`}
                      >
                        <td className="px-3.5 py-3 font-medium text-slate-500">
                          {idx + 1}
                        </td>
                        <td className="px-3.5 py-3">
                          <p className="font-bold text-slate-900">{acc.name}</p>
                          <p className="text-[11px] text-slate-500">
                            {acc.email}
                          </p>
                        </td>
                        <td className="px-3.5 py-3">
                          <span
                            className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${getRoleBadgeStyle(
                              acc.role
                            )}`}
                          >
                            {acc.role}
                          </span>
                        </td>
                        <td className="px-3.5 py-3 font-mono font-semibold text-slate-700">
                          {acc.identifier}
                        </td>
                        <td className="px-3.5 py-3 text-slate-600">
                          {acc.role === "Mahasiswa"
                            ? `${acc.prodi || "Informatika"} • Sem ${
                                acc.semester || 6
                              }`
                            : "-"}
                        </td>
                        <td className="px-3.5 py-3 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleStartEdit(acc)}
                              title="Edit Akun"
                              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 transition-colors hover:border-[#6cb8f7] hover:text-[#6cb8f7]"
                            >
                              <LuPencil size={12} />
                              <span>Edit</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDelete(acc)}
                              title="Hapus Akun"
                              className="inline-flex items-center gap-1 rounded-md border border-rose-200 bg-white px-2 py-1 text-[11px] font-semibold text-rose-600 transition-colors hover:bg-rose-50"
                            >
                              <LuTrash2 size={12} />
                              <span>Hapus</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminRegisterUserPage;