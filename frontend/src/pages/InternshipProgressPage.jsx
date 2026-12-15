import { useState, useEffect } from "react";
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
  LuBriefcase,
  LuAward,
} from "react-icons/lu";
import { useAuth } from "../services/AuthContext";
import { API_BASE_URL } from "../services/api";

export const INITIAL_PROGRESS = [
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
    dosenStatus: "not_submitted",
    uploadedFileName: "",
    uploadedFileUrl: "",
    adminStatus: "ongoing",
  },
];

function InternshipProgressPage({
  progressList = [],
  setProgressList,
  internships = [],
}) {
  const { user, registeredUsers = [] } = useAuth();
  const role = user?.role;

  const [reportTitles, setReportTitles] = useState({});
  const [selectedFiles, setSelectedFiles] = useState({});
  const [uploadingId, setUploadingId] = useState(null);
  const [uploadError, setUploadError] = useState("");
  const [liveInternships, setLiveInternships] = useState(internships);

  // Sinkronkan data terbaru dari server Laravel saat halaman dibuka
  useEffect(() => {
    fetch(`${API_BASE_URL}/progress`, {
      headers: { Accept: "application/json" },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data) && typeof setProgressList === "function") {
          setProgressList(data);
        }
      })
      .catch(() => {});

    if (Array.isArray(internships) && internships.length > 0) {
      setLiveInternships(internships);
    } else {
      fetch(`${API_BASE_URL}/internships`, {
        headers: { Accept: "application/json" },
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (Array.isArray(data)) {
            setLiveInternships(data);
          }
        })
        .catch(() => {});
    }
  }, [internships, setProgressList]);

  if (!user) return null;

  const safeList = Array.isArray(progressList) ? progressList : [];

  const displayedList =
    role === "Mahasiswa"
      ? safeList.filter(
          (item) =>
            Number(item.studentId ?? item.student_id) === Number(user.id) ||
            String(item.nim) === String(user.identifier)
        )
      : role === "Alumni"
      ? safeList.filter((item) => {
          const directOwnerId =
            item.internshipOwnerId ?? item.internship_owner_id;
          if (directOwnerId && Number(directOwnerId) === Number(user.id)) {
            return true;
          }

          if (
            item.internshipOwnerName &&
            item.internshipOwnerName.toLowerCase() === user.name?.toLowerCase()
          ) {
            return true;
          }

          const myOwnedInternships = liveInternships.filter((intern) => {
            const ownerId = intern.createdById ?? intern.created_by;
            const ownerName = intern.alumniName ?? intern.alumni_name;
            return (
              (ownerId && Number(ownerId) === Number(user.id)) ||
              (ownerName &&
                ownerName.toLowerCase() === user.name?.toLowerCase())
            );
          });

          const itemInternId = item.internshipId ?? item.internship_id;
          return myOwnedInternships.some(
            (intern) =>
              Number(intern.id) === Number(itemInternId) ||
              (intern.perusahaan?.toLowerCase() ===
                item.perusahaan?.toLowerCase() &&
                intern.posisi?.toLowerCase() === item.posisi?.toLowerCase())
          );
        })
      : role === "Dosen"
      ? safeList.filter((item) => {
          const itemDosenId = item.dosenId ?? item.dosen_id;
          if (itemDosenId && Number(itemDosenId) === Number(user.id)) {
            return true;
          }

          if (
            item.dosenName &&
            item.dosenName !== "-" &&
            item.dosenName.toLowerCase() === user.name?.toLowerCase()
          ) {
            return true;
          }

          const hasMenteeMatch = registeredUsers.some((u) => {
            const userDosenId = u.dosenId ?? u.dosen_id;
            return (
              u.role === "Mahasiswa" &&
              userDosenId &&
              Number(userDosenId) === Number(user.id) &&
              (Number(u.id) === Number(item.studentId ?? item.student_id) ||
                String(u.identifier) === String(item.nim))
            );
          });

          if (hasMenteeMatch) return true;

          const noDosenAssignedAnywhere =
            !itemDosenId &&
            !registeredUsers.some(
              (u) =>
                u.role === "Mahasiswa" &&
                (u.dosenId || u.dosen_id) &&
                (Number(u.id) === Number(item.studentId ?? item.student_id) ||
                  String(u.identifier) === String(item.nim))
            );

          return noDosenAssignedAnywhere;
        })
      : safeList;

  // 1. Alumni ACC / Tolak penerimaan tempat magang
  const handleAlumniDecision = async (id, decision) => {
    const res = await fetch(`${API_BASE_URL}/progress/${id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ alumniStatus: decision }),
    });
    if (res.ok) {
      const updated = await res.json();
      setProgressList((prev) =>
        prev.map((item) => (item.id === id ? updated : item))
      );
    }
  };

  // 2. Mahasiswa Upload File Laporan langsung ke Laravel Storage
  const handleUploadReportFile = async (id, currentTitle) => {
    const file = selectedFiles[id];
    if (!file) {
      setUploadError("Silakan pilih berkas laporan (PDF/DOCX) terlebih dahulu.");
      return;
    }

    const titleToSave =
      reportTitles[id]?.trim() ||
      currentTitle ||
      file.name.replace(/\.[^/.]+$/, "");

    setUploadError("");
    setUploadingId(id);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("reportTitle", titleToSave);

      const response = await fetch(`${API_BASE_URL}/progress/${id}/upload`, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Gagal mengunggah file laporan ke server Laravel.");
      }

      const updatedItem = await response.json();
      setProgressList((prev) =>
        prev.map((item) => (item.id === id ? updatedItem : item))
      );
      setSelectedFiles((prev) => ({ ...prev, [id]: null }));
    } catch (err) {
      setUploadError(err.message || "Terjadi kesalahan saat mengunggah file.");
    } finally {
      setUploadingId(null);
    }
  };

  // 3. Dosen ACC / Revisi file laporan
  const handleDosenDecision = async (id, decision) => {
    const res = await fetch(`${API_BASE_URL}/progress/${id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        dosenStatus: decision,
        approverName: decision === "approved" ? user?.name : null,
        approverNidn: decision === "approved" ? user?.identifier : null,
      }),
    });
    if (res.ok) {
      const updated = await res.json();
      setProgressList((prev) =>
        prev.map((item) => (item.id === id ? updated : item))
      );
    }
  };

  // 4. Dosen ACC & Terbitkan Sertifikat Magang
  const handleIssueCertificate = async (id) => {
    const res = await fetch(`${API_BASE_URL}/progress/${id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        issueCertificate: true,
        approverName: user?.name,
        approverNidn: user?.identifier,
      }),
    });
    if (res.ok) {
      const updated = await res.json();
      setProgressList((prev) =>
        prev.map((item) => (item.id === id ? updated : item))
      );
    }
  };

  // 5. Admin menetapkan status Dilanjutkan / Selesai / Dibatalkan
  const handleAdminStatus = async (id, status) => {
    const res = await fetch(`${API_BASE_URL}/progress/${id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ adminStatus: status }),
    });
    if (res.ok) {
      const updated = await res.json();
      setProgressList((prev) =>
        prev.map((item) => (item.id === id ? updated : item))
      );
    }
  };

  const getVisualTimeline = (item) => {
    const hasCertificate = Boolean(item.certificateUrl);
    const isFinished =
      item.adminStatus === "completed" ||
      (hasCertificate && item.adminStatus !== "cancelled");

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
        label: "ACC Sertifikat",
        sub: "Oleh Dosen",
        status:
          item.dosenStatus !== "approved"
            ? "locked"
            : hasCertificate
            ? "done"
            : "active",
      },
      {
        label:
          item.adminStatus === "cancelled"
            ? "Dibatalkan Admin"
            : isFinished
            ? "Magang Selesai"
            : "Status Dilanjutkan",
        sub: isFinished ? "Tuntas" : "Pantauan Admin",
        status:
          item.adminStatus === "cancelled"
            ? "rejected"
            : isFinished
            ? "done"
            : "active",
      },
    ];

    let completedSegments = 0;
    if (item.alumniStatus === "accepted") completedSegments = 1;
    if (item.uploadedFileName) completedSegments = 2;
    if (item.dosenStatus === "approved") completedSegments = 3;
    if (hasCertificate) completedSegments = 4;
    if (isFinished) completedSegments = 5;

    const linePercent = Math.min((completedSegments / 5) * 100, 100);

    return { steps, linePercent };
  };

  return (
    <div className="mx-auto max-w-5xl">
      {/* Header Halaman */}
      <div className="mb-6">
        <h1 className="mt-2 text-2xl font-bold text-slate-900">
          Progres Magang
        </h1>
        <p className="text-sm text-slate-500">
          {role === "Mahasiswa" &&
            "Pantau status penerimaan tempat magang dan unggah berkas laporan langsung setelah mendapat ACC Alumni."}
          {role === "Alumni" &&
            "Tinjau pengajuan mahasiswa pada lowongan tempat magang Anda dan berikan ACC penerimaan."}
          {role === "Dosen" &&
            "Periksa berkas laporan yang diunggah mahasiswa, berikan ACC laporan, dan terbitkan sertifikat."}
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
              : role === "Alumni"
              ? "Belum ada mahasiswa yang mendaftar ke tempat magang yang Anda buat."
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
            const isCompleted =
              !isCancelled &&
              (item.adminStatus === "completed" || Boolean(item.certificateUrl));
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
                    ) : isCompleted ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-600">
                        <LuCheck size={14} />
                        Status: Selesai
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

                {/* BANNER SERTIFIKAT JIKA SUDAH TERBIT */}
                {item.certificateUrl && !isCancelled && (
                  <div className="mb-4 flex flex-col justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/80 p-4 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
                        <LuAward size={20} />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-emerald-900">
                          Sertifikat Kelulusan Magang Telah Terbit
                        </p>
                        <p className="text-[11px] text-emerald-700">
                          Nomor Sertifikat: {item.certificateNumber}
                        </p>
                      </div>
                    </div>

                    <a
                      href={item.certificateUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-sm transition-opacity hover:opacity-90"
                    >
                      <LuAward size={14} />
                      <span>Buka Sertifikat (PDF)</span>
                    </a>
                  </div>
                )}

                {/* PANEL KONTROL & DETAIL FILE LAPORAN */}
                <div className="rounded-xl bg-slate-50 p-4">
                  {item.uploadedFileName && (
                    <div className="mb-4 rounded-lg bg-white p-3.5 shadow-sm">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                          <LuFileText size={15} className="text-[#6cb8f7]" />
                          <span>{item.reportTitle || item.uploadedFileName}</span>
                        </div>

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
                          onClick={() =>
                            handleAlumniDecision(item.id, "accepted")
                          }
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#6cb8f7] px-3.5 py-1.5 text-xs font-bold text-white transition-opacity hover:opacity-90"
                        >
                          <LuCheck size={14} />
                          <span>ACC Diterima</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleAlumniDecision(item.id, "rejected")
                          }
                          className="inline-flex items-center gap-1.5 rounded-lg bg-rose-500 px-3.5 py-1.5 text-xs font-bold text-white transition-opacity hover:opacity-90"
                        >
                          <LuX size={14} />
                          <span>Tolak</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* AKSI MAHASISWA */}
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
                          : item.certificateUrl
                          ? "Laporan & Sertifikat kelulusan telah di-ACC."
                          : item.dosenStatus === "approved"
                          ? "Laporan sudah di-ACC. Silakan terbitkan sertifikat:"
                          : "Validasi File Laporan & Sertifikat Mahasiswa:"}
                      </p>

                      {item.uploadedFileName && (
                        <div className="flex flex-wrap gap-2">
                          {item.dosenStatus !== "approved" && (
                            <button
                              type="button"
                              onClick={() => handleDosenDecision(item.id, "approved")}
                              className="inline-flex items-center gap-1.5 rounded-lg bg-[#6cb8f7] px-3.5 py-1.5 text-xs font-bold text-white transition-opacity hover:opacity-90"
                            >
                              <LuCheck size={14} />
                              <span>ACC Laporan</span>
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => handleIssueCertificate(item.id)}
                            disabled={item.dosenStatus !== "approved" && !item.certificateUrl}
                            title={
                              item.dosenStatus !== "approved"
                                ? "ACC Laporan terlebih dahulu sebelum menerbitkan sertifikat"
                                : "Terbitkan Sertifikat Kelulusan"
                            }
                            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45"
                          >
                            <LuAward size={14} />
                            <span>
                              {item.certificateUrl ? "Perbarui Sertifikat" : "ACC Sertifikat"}
                            </span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDosenDecision(item.id, "revision")}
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

                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => handleAdminStatus(item.id, "ongoing")}
                          className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition-all ${
                            item.adminStatus === "ongoing" && !isCompleted
                              ? "bg-[#6cb8f7] text-white"
                              : "bg-white text-slate-700 shadow-sm hover:bg-slate-100"
                          }`}
                        >
                          <LuPlay size={13} />
                          <span>Dilanjutkan</span>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            handleAdminStatus(item.id, "completed")
                          }
                          className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition-all ${
                            isCompleted
                              ? "bg-emerald-600 text-white"
                              : "bg-white text-emerald-600 shadow-sm hover:bg-emerald-50"
                          }`}
                        >
                          <LuCheck size={14} />
                          <span>Selesai</span>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            handleAdminStatus(item.id, "cancelled")
                          }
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
    </div>
  );
}

export default InternshipProgressPage;