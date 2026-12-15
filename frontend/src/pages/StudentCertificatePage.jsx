import { useState, useEffect } from "react";
import { Navigate, Link } from "react-router";
import { LuAward, LuDownload, LuBriefcase } from "react-icons/lu";
import { useAuth } from "../services/AuthContext";
import { API_BASE_URL } from "../services/api";

function StudentCertificatePage({ progressList = [] }) {
  const { user } = useAuth();
  const [liveProgress, setLiveProgress] = useState(progressList);

  useEffect(() => {
    if (Array.isArray(progressList) && progressList.length > 0) {
      setLiveProgress(progressList);
    }

    fetch(`${API_BASE_URL}/progress`, {
      headers: { Accept: "application/json" },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data)) {
          setLiveProgress(data);
        }
      })
      .catch(() => {});
  }, [progressList]);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const myCertificates = liveProgress
    .map((item) => ({
      ...item,
      resolvedCertUrl: item.certificateUrl || item.certificate_url || "",
      resolvedCertNumber:
        item.certificateNumber ||
        item.certificate_number ||
        `PROVIA/CERT/${new Date().getFullYear()}/${String(item.id).padStart(4, "0")}`,
    }))
    .filter((item) => {
      const isMyProgress =
        Number(item.studentId ?? item.student_id) === Number(user.id) ||
        String(item.nim) === String(user.identifier);

      const isNotCancelled =
        (item.adminStatus || item.admin_status) !== "cancelled";

      return isMyProgress && Boolean(item.resolvedCertUrl) && isNotCancelled;
    });

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">
          Sertifikat Magang
        </h1>
      </div>

      {myCertificates.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#6cb8f7]/15 text-[#6cb8f7]">
            <LuAward size={28} />
          </div>
          <h2 className="text-base font-bold text-slate-900">
            Belum Ada Sertifikat Tersedia
          </h2>
          <p className="mt-1 max-w-md text-xs leading-relaxed text-slate-500">
            Sertifikat akan muncul secara otomatis di halaman ini setelah proses magang dan sertifikat Anda mendapat persetujuan (ACC) dari Dosen Pembimbing.
          </p>
          <Link
            to="/progres-magang"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#6cb8f7] px-4 py-2.5 text-xs font-bold text-white transition-opacity hover:opacity-90"
          >
            <LuBriefcase size={14} />
            <span>Cek Progres Magang</span>
          </Link>
        </div>
      ) : (
        <div className="space-y-8">
          {myCertificates.map((cert) => (
            <div key={cert.id} className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-bold text-slate-900">
                  {cert.posisi} — {cert.perusahaan}
                </h2>

                <a
                  href={cert.resolvedCertUrl}
                  download={`Sertifikat_Magang_${cert.nim}.pdf`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white transition-opacity hover:opacity-90"
                >
                  <LuDownload size={14} />
                  <span>Unduh PDF</span>
                </a>
              </div>

              {/* Sertifikat Langsung Tanpa Background Hitam PDF Viewer */}
              <div className="w-full select-none overflow-x-auto bg-white">
                <div className="min-w-[680px] border-[8px] border-[#6cb8f7] bg-white p-2">
                  <div className="border-2 border-slate-300 px-8 py-9 text-center text-slate-900 sm:px-14 sm:py-11">
                    <span className="inline-block rounded-full bg-sky-100 px-4 py-1.5 text-[11px] font-bold uppercase tracking-widest text-sky-700">
                      Platform Informasi Magang Kampus • PROVIA
                    </span>

                    <h3 className="mt-4 text-2xl font-bold uppercase tracking-wider text-slate-900 sm:text-3xl">
                      Sertifikat Kelulusan Magang
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      Nomor: {cert.resolvedCertNumber}
                    </p>

                    <p className="mt-6 text-sm text-slate-600">
                      Diberikan dengan bangga kepada:
                    </p>
                    <div className="mt-2 inline-block border-b-2 border-[#6cb8f7] px-8 pb-1.5 text-2xl font-bold text-sky-600 sm:text-3xl">
                      {cert.studentName || user.name}
                    </div>
                    <p className="mt-2 text-xs font-bold text-slate-700">
                      NIM: {cert.nim || user.identifier} • Program Studi{" "}
                      {user.prodi || "Informatika"}
                    </p>

                    <p className="mx-auto mt-5 max-w-2xl text-xs leading-relaxed text-slate-700 sm:text-sm">
                      Telah berhasil menyelesaikan seluruh rangkaian program praktik kerja magang sebagai{" "}
                      <span className="font-bold text-slate-900">
                        {cert.posisi}
                      </span>{" "}
                      di{" "}
                      <span className="font-bold text-slate-900">
                        {cert.perusahaan}
                      </span>
                      , serta telah memenuhi seluruh persyaratan pelaporan dan validasi akademik dengan predikat{" "}
                      <span className="font-bold text-slate-900">
                        SANGAT BAIK
                      </span>
                      .
                    </p>

                    <div className="mt-10 grid grid-cols-2 gap-6 text-xs text-slate-600">
                      <div className="text-center">
                        <p>Koordinator Program Magang PROVIA</p>
                        <div className="h-14" />
                        <p className="font-bold text-slate-900 underline">
                          Administrator Sistem PROVIA
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-500">
                          Sistem Informasi Magang Terpadu
                        </p>
                      </div>

                      <div className="text-center">
                        <p>
                          Disetujui & Disahkan Oleh,
                          <br />
                          Dosen Pembimbing Magang
                        </p>
                        <div className="h-12" />
                        <p className="font-bold text-slate-900 underline">
                          {cert.dosenName && cert.dosenName !== "-"
                            ? cert.dosenName
                            : user.dosenName || "Dosen Pembimbing Akademik"}
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-500">
                          Dosen Pembimbing Terverifikasi
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default StudentCertificatePage;