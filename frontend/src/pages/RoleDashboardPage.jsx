import { Link } from "react-router";
import {
  LuBriefcase,
  LuUsers,
  LuBuilding2,
  LuFileCheck2,
  LuUserCheck,
  LuArrowRight,
} from "react-icons/lu";
import { useAuth } from "../services/AuthContext";
import { BarChartCard, DonutChartCard } from "../components/dashboard/Charts";

function RoleDashboardPage({ internships = [], progressList = [] }) {
  const { user, registeredUsers = [] } = useAuth();
  const role = user?.role || "Mahasiswa";

  // 1. Statistik Tempat Magang
  const totalLowongan = internships.length;
  const totalKuota = internships.reduce(
    (sum, item) => sum + Number(item.kuota || 0),
    0
  );

  const getSistemKerja = (item) =>
    String(item.sistemKerja || item.sistem_kerja || "WFO").toUpperCase();

  const wfoCount = internships.filter(
    (i) => getSistemKerja(i) === "WFO"
  ).length;
  const hybridCount = internships.filter(
    (i) => getSistemKerja(i) === "HYBRID"
  ).length;
  const remoteCount = internships.filter(
    (i) => getSistemKerja(i) === "REMOTE"
  ).length;

  // 2. Statistik Akun Pengguna
  const mhsCount = registeredUsers.filter((u) => u.role === "Mahasiswa").length;
  const alumniCount = registeredUsers.filter((u) => u.role === "Alumni").length;
  const dosenCount = registeredUsers.filter((u) => u.role === "Dosen").length;
  const adminCount = registeredUsers.filter((u) => u.role === "Admin").length;

  // 3. Statistik Progres Magang Riil dari Database
  const myProgress = progressList.filter(
    (p) =>
      Number(p.studentId ?? p.student_id) === Number(user?.id) ||
      String(p.nim) === String(user?.identifier)
  );
  const myAcceptedCount = myProgress.filter(
    (p) => (p.alumniStatus || p.alumni_status) === "accepted"
  ).length;

  const totalPelamar = progressList.length;
  const alumniPendingCount = progressList.filter(
    (p) => (p.alumniStatus || p.alumni_status) === "pending"
  ).length;
  const alumniAcceptedCount = progressList.filter(
    (p) => (p.alumniStatus || p.alumni_status) === "accepted"
  ).length;
  const alumniRejectedCount = progressList.filter(
    (p) => (p.alumniStatus || p.alumni_status) === "rejected"
  ).length;

  const laporanMasukCount = progressList.filter((p) =>
    Boolean(p.uploadedFileName || p.uploaded_file_name)
  ).length;
  const laporanAccCount = progressList.filter(
    (p) => (p.dosenStatus || p.dosen_status) === "approved"
  ).length;

  // Hitung jumlah pelamar per posisi lowongan secara dinamis
  // Hitung jumlah pelamar per posisi lowongan secara dinamis (urut dari terbanyak)
  const pelamarPerPosisi =
    internships.length > 0
      ? internships
          .map((item) => {
            const count = progressList.filter((p) => {
              const pInternId = p.internshipId ?? p.internship_id;
              if (pInternId && Number(pInternId) === Number(item.id)) {
                return true;
              }
              return (
                p.posisi?.toLowerCase() === item.posisi?.toLowerCase() &&
                p.perusahaan?.toLowerCase() === item.perusahaan?.toLowerCase()
              );
            }).length;

            return {
              label: item.posisi.slice(0, 12),
              value: count,
            };
          })
          .sort((a, b) => b.value - a.value)
          .slice(0, 5)
      : [{ label: "Belum ada", value: 0 }];

  const dashboardConfig = {
    Mahasiswa: {
      greeting: `Halo, ${user?.name}`,
      subtitle:
        "Pantau ketersediaan kuota magang dan perkembangan status lamaranmu secara real-time.",
      stats: [
        { label: "Lowongan Tersedia", value: totalLowongan, icon: LuBuilding2 },
        { label: "Total Kuota Magang", value: totalKuota, icon: LuUsers },
        { label: "Lamaran Terkirim", value: myProgress.length, icon: LuFileCheck2 },
        { label: "Diterima Alumni", value: myAcceptedCount, icon: LuUserCheck },
      ],
      barChart: {
        title: "Kuota per Tempat Magang",
        subtitle: "Jumlah kuota yang tersedia pada tiap lowongan aktif",
        data:
          internships.length > 0
            ? internships.slice(0, 6).map((item) => ({
                label: item.perusahaan.replace(/^PT\s+/i, "").slice(0, 10),
                value: Number(item.kuota || 0),
              }))
            : [{ label: "Kosong", value: 0 }],
      },
      donutChart: {
        title: "Sebaran Sistem Kerja Magang",
        subtitle: "Proporsi lowongan berdasarkan metode kerja",
        items: [
          { label: "WFO", value: wfoCount, color: "#6cb8f7" },
          { label: "Hybrid", value: hybridCount, color: "#0f172a" },
          { label: "Remote", value: remoteCount, color: "#94a3b8" },
        ],
      },
    },

    Alumni: {
      greeting: `Selamat Datang, ${user?.name}`,
      subtitle:
        "Ringkasan kontribusi lowongan magang dan status penerimaan pelamar.",
      stats: [
        { label: "Lowongan Aktif", value: totalLowongan, icon: LuBriefcase },
        { label: "Kuota Dibuka", value: totalKuota, icon: LuUsers },
        { label: "Pelamar Masuk", value: totalPelamar, icon: LuFileCheck2 },
        { label: "Mahasiswa Diterima", value: alumniAcceptedCount, icon: LuUserCheck },
      ],
      barChart: {
        title: "Statistik Pelamar per Posisi",
        subtitle: "Jumlah mahasiswa yang melamar pada tiap posisi magang",
        data: pelamarPerPosisi,
      },
      donutChart: {
        title: "Status Seleksi Pelamar",
        subtitle: "Distribusi keputusan penerimaan tempat magang",
        items: [
          { label: "Menunggu Review", value: alumniPendingCount, color: "#6cb8f7" },
          { label: "Diterima", value: alumniAcceptedCount, color: "#10b981" },
          { label: "Ditolak", value: alumniRejectedCount, color: "#f43f5e" },
        ],
      },
    },

    Dosen: {
      greeting: `Selamat Bertugas, ${user?.name}`,
      subtitle:
        "Monitoring mitra industri, laporan magang masuk, dan status validasi.",
      stats: [
        { label: "Mitra Perusahaan", value: totalLowongan, icon: LuBuilding2 },
        { label: "Mahasiswa Magang", value: alumniAcceptedCount, icon: LuUsers },
        { label: "Laporan Diunggah", value: laporanMasukCount, icon: LuFileCheck2 },
        { label: "Laporan Di-ACC", value: laporanAccCount, icon: LuUserCheck },
      ],
      barChart: {
        title: "Pelamar per Posisi Magang",
        subtitle: "Sebaran mahasiswa pada lowongan mitra industri",
        data: pelamarPerPosisi,
      },
      donutChart: {
        title: "Sebaran Sistem Kerja Mitra",
        subtitle: "Klasifikasi lokasi kerja tempat magang mahasiswa",
        items: [
          { label: "WFO", value: wfoCount, color: "#6cb8f7" },
          { label: "Hybrid", value: hybridCount, color: "#0f172a" },
          { label: "Remote", value: remoteCount, color: "#94a3b8" },
        ],
      },
    },

    Admin: {
      greeting: `Dashboard Administrator — ${user?.name}`,
      subtitle:
        "Ringkasan keseluruhan pengguna, mitra magang, dan progres laporan PROVIA.",
      stats: [
        { label: "Total Pengguna", value: registeredUsers.length, icon: LuUsers },
        { label: "Mitra Magang", value: totalLowongan, icon: LuBuilding2 },
        { label: "Total Pengajuan", value: totalPelamar, icon: LuBriefcase },
        { label: "Laporan Di-ACC", value: laporanAccCount, icon: LuUserCheck },
      ],
      barChart: {
        title: "Pelamar per Posisi Magang",
        subtitle: "Rekapitulasi pengajuan mahasiswa per lowongan",
        data: pelamarPerPosisi,
      },
      donutChart: {
        title: "Komposisi Akun Pengguna",
        subtitle: "Distribusi peran terdaftar di dalam sistem PROVIA",
        items: [
          { label: "Mahasiswa", value: mhsCount, color: "#6cb8f7" },
          { label: "Alumni", value: alumniCount, color: "#10b981" },
          { label: "Dosen", value: dosenCount, color: "#0f172a" },
          { label: "Admin", value: adminCount, color: "#94a3b8" },
        ],
      },
    },
  };

  const activeData = dashboardConfig[role] || dashboardConfig.Mahasiswa;

  return (
    <div className="mx-auto max-w-6xl">
      {/* Header Dashboard */}
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="mt-2 text-2xl font-bold text-slate-900">
            {activeData.greeting}
          </h1>
          <p className="text-sm text-slate-500">{activeData.subtitle}</p>
        </div>

        <Link
          to="/tempat-magang"
          className="inline-flex items-center gap-2 self-start rounded-xl bg-[#6cb8f7] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition-opacity hover:opacity-90 sm:self-auto"
        >
          <span>Lihat Daftar Tempat Magang</span>
          <LuArrowRight size={15} />
        </Link>
      </div>

      {/* 4 Kartu Statistik Utama */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {activeData.stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="flex items-center gap-4 rounded-2xl bg-white p-5 shadow-md shadow-slate-200/70 transition-shadow hover:shadow-lg"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#6cb8f7]/15 text-[#6cb8f7]">
                <Icon size={22} />
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">{stat.label}</p>
                <p className="text-2xl font-extrabold text-slate-900">
                  {stat.value}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* 2 Kolom Visualisasi Grafik */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <BarChartCard
          title={activeData.barChart.title}
          subtitle={activeData.barChart.subtitle}
          data={activeData.barChart.data}
        />

        <DonutChartCard
          title={activeData.donutChart.title}
          subtitle={activeData.donutChart.subtitle}
          items={activeData.donutChart.items}
        />
      </div>
    </div>
  );
}

export default RoleDashboardPage;