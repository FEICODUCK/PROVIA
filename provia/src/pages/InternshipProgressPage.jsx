import { useState } from "react";
import { Link } from "react-router";
import {
  LuCheck,
  LuX,
  LuClock,
  LuUpload,
  LuFileText,
  LuShieldCheck,
  LuBan,
  LuPlay,
  LuExternalLink,
  LuLoader,
  LuEye,
  LuBriefcase,
} from "react-icons/lu";
import { useAuth } from "../services/AuthContext";

const CLOUDINARY_CLOUD_NAME = "demo";
const CLOUDINARY_UPLOAD_PRESET = "docs_upload_example_us_preset";

const INITIAL_PROGRESS = [
  {
    id: 101,
    internshipId: 1,
    studentId: 1,
    studentName: "Fery Harmawan",
    nim: "2505619",
    perusahaan: "PT Teknologi Nusantara",
    posisi: "Frontend Developer Intern",
    alumniStatus: "accepted",
    reportTitle: "Laporan Magang - Frontend Developer",
    dosenStatus: "not_submitted", // 'not_submitted' | 'pending' | 'approved' | 'revision'
    uploadedFileName: "",
    uploadedFileUrl: "",
    adminStatus: "ongoing", // 'ongoing' | 'cancelled'
  },
];

function InternshipProgressPage({ progressList, setProgressList }) {
  const { user } = useAuth();
  const role = user?.role;
  const isStaff = ["Dosen", "Alumni", "Admin"].includes(role);

  const [reportTitles, setReportTitles] = useState({});
  const [selectedFiles, setSelectedFiles] = useState({});
  const [uploadingId, setUploadingId] = useState(null);
  const [uploadError, setUploadError] = useState("");
  const [viewingReport, setViewingReport] = useState(null);

  if (!user) return null;

  const displayedList =
    role === "Mahasiswa"
      ? progressList.filter(
          (item) => item.studentId === user.id || item.nim === user.identifier
        )
      : progressList;

  // 1. Alumni ACC / Tolak penerimaan tempat magang
  const handleAlumniDecision = (id, decision) => {
    setProgressList((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, alumniStatus: decision } : item
      )
    );
  };

  // 2. Mahasiswa Upload File Laporan ke API Eksternal (setelah ACC Alumni)
  const handleUploadReportFile = async (id, currentTitle) => {
    const file = selectedFiles[id];
    if (!file) {
      setUploadError("Silakan pilih berkas laporan (PDF/DOCX) terlebih dahulu.");
      return;
    }

    const titleToSave =
      reportTitles[id]?.trim() || currentTitle || file.name.replace(/\.[^/.]+$/, "");

    setUploadError("");
    setUploadingId(id);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);

      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/auto/upload`,
        {
          method: "POST",
          body: formData,
        }
      );

      let uploadedUrl = "";
      const uploadedName = file.name;

      if (response.ok) {
        const result = await response.json();
        uploadedUrl = result.secure_url;
      } else {
        const fallbackForm = new FormData();
        fallbackForm.append("file", file);

        const fallbackRes = await fetch("https://tmpfiles.org/api/v1/upload", {
          method: "POST",
          body: fallbackForm,
        });

        if (!fallbackRes.ok) {
          throw new Error("Gagal mengunggah file ke server.");
        }

        const fallbackData = await fallbackRes.json();
        uploadedUrl = fallbackData?.data?.url || "";
      }

      setProgressList((prev) =>
        prev.map((item) =>
          item.id === id
            ? {
                ...item,
                reportTitle: titleToSave,
                uploadedFileName: uploadedName,
                uploadedFileUrl: uploadedUrl,
                dosenStatus: "pending", // Otomatis masuk antrean pemeriksaan Dosen
              }
            : item
        )
      );

      setSelectedFiles((prev) => ({ ...prev, [id]: null }));
    } catch (err) {
      setUploadError(
        err.message || "Terjadi kesalahan saat mengunggah file ke API."
      );
    } finally {
      setUploadingId(null);
    }
  };

  // 3. Dosen ACC / Revisi file laporan yang sudah diunggah mahasiswa
  const handleDosenDecision = (id, decision) => {
    setProgressList((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, dosenStatus: decision } : item
      )
    );
    setViewingReport((prev) =>
      prev && prev.id === id ? { ...prev, dosenStatus: decision } : prev
    );
  };

  // 4. Admin menetapkan status Dilanjutkan / Dibatalkan
  const handleAdminStatus = (id, status) => {
    setProgressList((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, adminStatus: status } : item
      )
    );
  };

  // Garis visual progres: Pengajuan -> ACC Alumni -> Upload File Laporan -> ACC Dosen -> Pantauan Admin
  const getVisualTimeline = (item) => {
    const steps = [
      {
        label: "Pengajuan Magang",
        sub: "Mahasiswa",
        status: "done",
      },
      {
        label: "ACC Tempat Magang",
        sub: "Oleh Alumni",
        status:
          item.alumniStatus === "accepted"
            ? "done"
            : item.alumniStatus === "rejected"
            ? "rejected"
            : "active",
      },
      {
        label: "Upload Laporan",
        sub: "File Mahasiswa",
        status:
          item.alumniStatus !== "accepted"
            ? "locked"
            : item.uploadedFileName
            ? "done"
            : "active",
      },
      {
        label: "ACC Laporan",
        sub: "Oleh Dosen",
        status:
          !item.uploadedFileName
            ? "locked"
            : item.dosenStatus === "approved"
            ? "done"
            : item.dosenStatus === "revision"
            ? "rejected"
            : "active",
      },
      {
        label:
          item.adminStatus === "cancelled"
            ? "Dibatalkan Admin"
            : "Status Dilanjutkan",
        sub: "Pantauan Admin",
        status:
          item.adminStatus === "cancelled"
            ? "rejected"
            : item.dosenStatus === "approved"
            ? "done"
            : "active",
      },
    ];

    let completedSegments = 0;
    if (item.alumniStatus === "accepted") completedSegments = 1;
    if (item.uploadedFileName) completedSegments = 2;
    if (item.dosenStatus === "approved") completedSegments = 4;

    const linePercent = Math.min((completedSegments / 4) * 100, 100);

    return { steps, linePercent };
  };

  return (
    <div className="mx-auto max-w-5xl">
      {/* Header Halaman */}
      <div className="mb-6">
        <span className="inline-block rounded-full bg-[#6cb8f7]/15 px-3 py-1 text-xs font-bold text-[#6cb8f7]">
          Monitoring & Persetujuan Magang
        </span>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">
          Progres Magang
        </h1>
        <p className="text-sm text-slate-500">
          {role === "Mahasiswa" &&
            "Pantau status penerimaan tempat magang dan unggah berkas laporan langsung setelah mendapat ACC Alumni."}
          {role === "Alumni" &&
            "Tinjau pengajuan mahasiswa, lihat dokumen laporan terunggah, dan berikan ACC tempat magang."}
          {role === "Dosen" &&
            "Periksa file laporan yang diunggah mahasiswa dan berikan ACC laporan."}
          {role === "Admin" &&
            "Pantau seluruh garis progres magang, periksa berkas laporan, dan kelola status keberlanjutan program."}
        </p>
      </div>

      {uploadError && (
        <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-600">
          {uploadError}
        </div>
      )}

      {/* Daftar Kartu Progres Magang */}
      {displayedList.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl bg-white p-10 text-center shadow-md shadow-slate-200/70">
          <p className="text-sm font-medium text-slate-500">
            {role === "Mahasiswa"
              ? "Kamu belum mengajukan tempat magang. Pilih lowongan dari menu Daftar Tempat Magang."
              : "Belum ada data progres magang mahasiswa yang tercatat."}
          </p>
          {role === "Mahasiswa" && (
            <Link
              to="/tempat-magang"
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#6cb8f7] px-4 py-2 text-xs font-bold text-white transition-opacity hover:opacity-90"
            >
              <LuBriefcase size={14} />
              <span>Lihat Tempat Magang</span>
            </Link>
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {displayedList.map((item) => {
            const { steps, linePercent } = getVisualTimeline(item);
            const isCancelled = item.adminStatus === "cancelled";
            const isUploading = uploadingId === item.id;
            const currentTitle =
              reportTitles[item.id] !== undefined
                ? reportTitles[item.id]
                : item.reportTitle;

            return (
              <div
                key={item.id}
                className={`rounded-2xl bg-white p-6 shadow-md shadow-slate-200/70 transition-all ${
                  isCancelled ? "opacity-85 ring-2 ring-rose-500/40" : ""
                }`}
              >
                {/* Header Kartu */}
                <div className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base font-bold text-slate-900">
                        {item.studentName}
                      </h2>
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">
                        NIM: {item.nim}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs font-medium text-slate-500">
                      <span className="font-semibold text-[#6cb8f7]">
                        {item.posisi}
                      </span>{" "}
                      • {item.perusahaan}
                    </p>
                  </div>

                  <div>
                    {isCancelled ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1 text-xs font-bold text-rose-600">
                        <LuBan size={13} />
                        Dibatalkan Admin
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#6cb8f7]/15 px-3 py-1 text-xs font-bold text-[#6cb8f7]">
                        <LuShieldCheck size={14} />
                        Status: Dilanjutkan
                      </span>
                    )}
                  </div>
                </div>

                {/* GARIS VISUAL PROGRES */}
                <div className="my-7 overflow-x-auto pb-2">
                  <div className="relative min-w-[540px] px-6">
                    <div className="absolute left-12 right-12 top-4 h-1 rounded-full bg-slate-200" />
                    <div
                      style={{ width: `calc(${linePercent}% - 0px)` }}
                      className={`absolute left-12 top-4 h-1 max-w-[calc(100%-6rem)] rounded-full transition-all duration-500 ${
                        isCancelled || item.alumniStatus === "rejected"
                          ? "bg-rose-500"
                          : "bg-[#6cb8f7]"
                      }`}
                    />

                    <div className="relative z-10 flex justify-between">
                      {steps.map((step, idx) => {
                        let circleStyle =
                          "border-2 border-slate-300 bg-white text-slate-400";
                        if (step.status === "done") {
                          circleStyle =
                            "bg-[#6cb8f7] text-white shadow-sm shadow-[#6cb8f7]/40";
                        } else if (step.status === "active") {
                          circleStyle =
                            "border-2 border-[#6cb8f7] bg-white text-[#6cb8f7]";
                        } else if (step.status === "rejected") {
                          circleStyle = "bg-rose-500 text-white";
                        }

                        return (
                          <div
                            key={step.label}
                            className="flex w-28 flex-col items-center text-center"
                          >
                            <div
                              className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition-all ${circleStyle}`}
                            >
                              {step.status === "done" ? (
                                <LuCheck size={15} />
                              ) : step.status === "rejected" ? (
                                <LuX size={15} />
                              ) : step.status === "active" ? (
                                <LuClock size={14} />
                              ) : (
                                idx + 1
                              )}
                            </div>
                            <p className="mt-2 text-xs font-bold text-slate-800">
                              {step.label}
                            </p>
                            <span className="text-[11px] text-slate-400">
                              {step.sub}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* PANEL KONTROL & DETAIL FILE LAPORAN */}
                <div className="rounded-xl bg-slate-50 p-4">
                  {/* Info File Terunggah (Tampil ke semua role jika sudah upload) */}
                  {item.uploadedFileName && (
                    <div className="mb-4 rounded-lg bg-white p-3.5 shadow-sm">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                          <LuFileText size={15} className="text-[#6cb8f7]" />
                          <span>{item.reportTitle || item.uploadedFileName}</span>
                        </div>

                        <div className="flex items-center gap-2">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                              item.dosenStatus === "approved"
                                ? "bg-emerald-50 text-emerald-600"
                                : item.dosenStatus === "revision"
                                ? "bg-rose-50 text-rose-600"
                                : "bg-amber-50 text-amber-600"
                            }`}
                          >
                            {item.dosenStatus === "approved"
                              ? "Sudah ACC Dosen"
                              : item.dosenStatus === "revision"
                              ? "Perlu Revisi"
                              : "Menunggu ACC Dosen"}
                          </span>

                          {isStaff && (
                            <button
                              type="button"
                              onClick={() => setViewingReport(item)}
                              className="inline-flex items-center gap-1.5 rounded-lg bg-[#6cb8f7]/15 px-3 py-1 text-xs font-bold text-[#6cb8f7] transition-colors hover:bg-[#6cb8f7] hover:text-white"
                            >
                              <LuEye size={13} />
                              <span>Lihat Isi Laporan</span>
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="mt-2.5 flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-md bg-[#6cb8f7]/15 px-2.5 py-1 text-xs font-semibold text-[#6cb8f7]">
                          <LuCheck size={13} />
                          Berkas: {item.uploadedFileName}
                        </span>
                        {item.uploadedFileUrl && (
                          <a
                            href={item.uploadedFileUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 rounded-md bg-slate-900 px-2.5 py-1 text-xs font-semibold text-white transition-opacity hover:opacity-90"
                          >
                            <span>Buka Berkas</span>
                            <LuExternalLink size={12} />
                          </a>
                        )}
                      </div>
                    </div>
                  )}

                  {/* AKSI ALUMNI */}
                  {role === "Alumni" && !isCancelled && (
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <p className="text-xs font-semibold text-slate-700">
                        Keputusan Penerimaan Tempat Magang:{" "}
                        <span className="uppercase text-[#6cb8f7]">
                          {item.alumniStatus === "accepted"
                            ? "Diterima"
                            : item.alumniStatus === "rejected"
                            ? "Tidak Diterima"
                            : "Menunggu Konfirmasi"}
                        </span>
                      </p>

                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleAlumniDecision(item.id, "accepted")}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#6cb8f7] px-3.5 py-1.5 text-xs font-bold text-white transition-opacity hover:opacity-90"
                        >
                          <LuCheck size={14} />
                          <span>ACC Diterima</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAlumniDecision(item.id, "rejected")}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-rose-500 px-3.5 py-1.5 text-xs font-bold text-white transition-opacity hover:opacity-90"
                        >
                          <LuX size={14} />
                          <span>Tolak</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* AKSI MAHASISWA: Langsung Upload File Laporan setelah ACC Alumni */}
                  {role === "Mahasiswa" && !isCancelled && (
                    <div>
                      {item.alumniStatus === "pending" && (
                        <p className="text-xs text-slate-500">
                          Menunggu ACC penerimaan tempat magang dari pihak Alumni sebelum dapat mengunggah file laporan.
                        </p>
                      )}

                      {item.alumniStatus === "rejected" && (
                        <p className="text-xs font-semibold text-rose-600">
                          Pengajuan pada tempat magang ini tidak diterima oleh Alumni. Silakan ajukan tempat magang lain dari menu Tempat Magang.
                        </p>
                      )}

                      {item.alumniStatus === "accepted" && (
                        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                          <div className="flex-1 space-y-2">
                            <p className="text-xs font-bold text-slate-800">
                              {item.dosenStatus === "approved"
                                ? "Laporan telah di-ACC Dosen. Unggah ulang jika ada pembaruan file:"
                                : item.dosenStatus === "revision"
                                ? "Dosen meminta revisi. Unggah berkas laporan hasil perbaikan:"
                                : "Unggah File Laporan Magang (PDF/DOCX) untuk diperiksa Dosen:"}
                            </p>

                            <input
                              type="text"
                              placeholder="Judul Laporan Magang"
                              value={currentTitle}
                              onChange={(e) =>
                                setReportTitles({
                                  ...reportTitles,
                                  [item.id]: e.target.value,
                                })
                              }
                              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#6cb8f7] focus:outline-none"
                            />

                            <input
                              type="file"
                              accept=".pdf,.doc,.docx"
                              disabled={isUploading}
                              onChange={(e) =>
                                setSelectedFiles({
                                  ...selectedFiles,
                                  [item.id]: e.target.files?.[0] || null,
                                })
                              }
                              className="block text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-slate-900 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white hover:file:opacity-90"
                            />
                          </div>

                          <button
                            type="button"
                            disabled={isUploading}
                            onClick={() =>
                              handleUploadReportFile(item.id, currentTitle)
                            }
                            className="inline-flex items-center justify-center gap-1.5 self-start rounded-lg bg-[#6cb8f7] px-4 py-2.5 text-xs font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-60 sm:self-end"
                          >
                            {isUploading ? (
                              <>
                                <LuLoader size={14} className="animate-spin" />
                                <span>Mengunggah...</span>
                              </>
                            ) : (
                              <>
                                <LuUpload size={14} />
                                <span>
                                  {item.uploadedFileName
                                    ? "Upload Ulang"
                                    : "Upload Laporan"}
                                </span>
                              </>
                            )}
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {/* AKSI DOSEN */}
                  {role === "Dosen" && !isCancelled && (
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <p className="text-xs font-semibold text-slate-700">
                        {!item.uploadedFileName
                          ? "Mahasiswa belum mengunggah file laporan."
                          : "Validasi File Laporan Magang Mahasiswa:"}
                      </p>

                      {item.uploadedFileName && (
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              handleDosenDecision(item.id, "approved")
                            }
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#6cb8f7] px-3.5 py-1.5 text-xs font-bold text-white transition-opacity hover:opacity-90"
                          >
                            <LuCheck size={14} />
                            <span>ACC Laporan</span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleDosenDecision(item.id, "revision")
                            }
                            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-bold text-white transition-opacity hover:opacity-90"
                          >
                            <span>Minta Revisi</span>
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {/* AKSI ADMIN */}
                  {role === "Admin" && (
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <p className="text-xs font-semibold text-slate-700">
                        Kendali Status Keberlanjutan Magang:
                      </p>

                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleAdminStatus(item.id, "ongoing")}
                          className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition-all ${
                            item.adminStatus === "ongoing"
                              ? "bg-[#6cb8f7] text-white"
                              : "bg-white text-slate-700 shadow-sm hover:bg-slate-100"
                          }`}
                        >
                          <LuPlay size={13} />
                          <span>Dilanjutkan</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleAdminStatus(item.id, "cancelled")}
                          className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition-all ${
                            item.adminStatus === "cancelled"
                              ? "bg-rose-500 text-white"
                              : "bg-white text-rose-600 shadow-sm hover:bg-rose-50"
                          }`}
                        >
                          <LuBan size={13} />
                          <span>Dibatalkan</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* MODAL PRATINJAU FILE LAPORAN UNTUK STAFF */}
      {viewingReport && (
        <div
          onClick={() => setViewingReport(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <div>
                <span className="inline-block rounded-full bg-[#6cb8f7]/15 px-2.5 py-0.5 text-[11px] font-bold text-[#6cb8f7]">
                  Pratinjau Dokumen Laporan
                </span>
                <h3 className="mt-1 text-lg font-bold text-slate-900">
                  {viewingReport.reportTitle || viewingReport.uploadedFileName}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setViewingReport(null)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
              >
                <LuX size={18} />
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-6">
              <div className="grid grid-cols-1 gap-3 rounded-xl bg-slate-50 p-4 text-xs sm:grid-cols-2">
                <div>
                  <p className="text-slate-400">Nama Mahasiswa</p>
                  <p className="font-bold text-slate-900">
                    {viewingReport.studentName} ({viewingReport.nim})
                  </p>
                </div>
                <div>
                  <p className="text-slate-400">Tempat & Posisi Magang</p>
                  <p className="font-bold text-slate-900">
                    {viewingReport.perusahaan} —{" "}
                    <span className="text-[#6cb8f7]">
                      {viewingReport.posisi}
                    </span>
                  </p>
                </div>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Berkas Laporan Terunggah
                  </h4>
                  {viewingReport.uploadedFileUrl && (
                    <a
                      href={viewingReport.uploadedFileUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#6cb8f7] hover:underline"
                    >
                      <span>Buka di Tab Baru</span>
                      <LuExternalLink size={13} />
                    </a>
                  )}
                </div>

                {viewingReport.uploadedFileUrl &&
                viewingReport.uploadedFileName.toLowerCase().endsWith(".pdf") ? (
                  <iframe
                    src={viewingReport.uploadedFileUrl}
                    title={viewingReport.uploadedFileName}
                    className="h-96 w-full rounded-xl border border-slate-200"
                  />
                ) : (
                  <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-4 text-xs">
                    <span className="font-semibold text-slate-700">
                      {viewingReport.uploadedFileName}
                    </span>
                    {viewingReport.uploadedFileUrl && (
                      <a
                        href={viewingReport.uploadedFileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-lg bg-[#6cb8f7] px-3.5 py-2 font-bold text-white"
                      >
                        Unduh File
                      </a>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-slate-50 px-6 py-3.5">
              {role === "Dosen" &&
              viewingReport.adminStatus !== "cancelled" ? (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleDosenDecision(viewingReport.id, "approved")}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#6cb8f7] px-4 py-2 text-xs font-bold text-white transition-opacity hover:opacity-90"
                  >
                    <LuCheck size={14} />
                    <span>ACC Laporan Ini</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDosenDecision(viewingReport.id, "revision")}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-bold text-white transition-opacity hover:opacity-90"
                  >
                    <span>Minta Revisi</span>
                  </button>
                </div>
              ) : (
                <span className="text-xs text-slate-400">
                  Mode baca laporan ({role})
                </span>
              )}

              <button
                type="button"
                onClick={() => setViewingReport(null)}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export { INITIAL_PROGRESS };
export default InternshipProgressPage;