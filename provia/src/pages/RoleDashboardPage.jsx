import { Link } from "react-router";
import {
  LuBriefcase,
  LuUsers,
  LuBuilding2,
  LuFileCheck2,
  LuUserCheck,
  LuArrowRight,
} from "react-icons/lu";
import { useAuth } from "../services/AuthContext"; // Sesuaikan jika folder kamu ../context/AuthContext
import { BarChartCard, DonutChartCard } from "../components/dashboard/Charts";

function RoleDashboardPage({ internships = [] }) {
  const { user, registeredUsers = [] } = useAuth();
  const role = user?.role || "Mahasiswa";

  // Hitung statistik riil dari data aplikasi
  const totalLowongan = internships.length;
  const totalKuota = internships.reduce(
    (sum, item) => sum + Number(item.kuota || 0),
    0
  );

  const wfoCount = internships.filter((i) => i.sistemKerja === "WFO").length;
  const hybridCount = internships.filter((i) => i.sistemKerja === "Hybrid").length;
  const remoteCount = internships.filter((i) => i.sistemKerja === "Remote").length;

  const mhsCount = registeredUsers.filter((u) => u.role === "Mahasiswa").length;
  const alumniCount = registeredUsers.filter((u) => u.role === "Alumni").length;
  const dosenCount = registeredUsers.filter((u) => u.role === "Dosen").length;
  const adminCount = registeredUsers.filter((u) => u.role === "Admin").length;

  // Konfigurasi tampilan & data grafik per peran
  const dashboardConfig = {
    Mahasiswa: {
      greeting: `Halo, ${user?.name}!`,
      subtitle: "Pantau ketersediaan kuota magang dan perkembangan status lamaranmu.",
      stats: [
        { label: "Lowongan Tersedia", value: totalLowongan, icon: LuBuilding2 },
        { label: "Total Kuota Magang", value: totalKuota, icon: LuUsers },
        { label: "Lamaran Terkirim", value: 3, icon: LuFileCheck2 },
        { label: "Tahap Wawancara", value: 1, icon: LuUserCheck },
      ],
      barChart: {
        title: "Tren Kuota Magang Dibuka",
        subtitle: "Jumlah kuota magang mahasiswa dalam 6 bulan terakhir",
        data: [
          { label: "Jul", value: 12 },
          { label: "Agu", value: 18 },
          { label: "Sep", value: 25 },
          { label: "Okt", value: 20 },
          { label: "Nov", value: 30 },
          { label: "Des", value: totalKuota || 15 },
        ],
      },
      donutChart: {
        title: "Sebaran Sistem Kerja Magang",
        subtitle: "Proporsi lowongan berdasarkan metode kerja",
        items: [
          { label: "WFO", value: wfoCount || 1, color: "#6cb8f7" },
          { label: "Hybrid", value: hybridCount || 1, color: "#0f172a" },
          { label: "Remote", value: remoteCount || 1, color: "#94a3b8" },
        ],
      },
    },

    Alumni: {
      greeting: `Selamat Datang, ${user?.name}`,
      subtitle: "Ringkasan kontribusi lowongan magang dan ketertarikan pelamar.",
      stats: [
        { label: "Lowongan Aktif", value: totalLowongan, icon: LuBriefcase },
        { label: "Kuota Dibuka", value: totalKuota, icon: LuUsers },
        { label: "Pelamar Masuk", value: 24, icon: LuFileCheck2 },
        { label: "Mahasiswa Diterima", value: 6, icon: LuUserCheck },
      ],
      barChart: {
        title: "Statistik Pelamar per Posisi",
        subtitle: "Jumlah mahasiswa yang melamar pada tiap posisi magang",
        data:
          internships.length > 0
            ? internships.slice(0, 5).map((item) => ({
                label: item.posisi.slice(0, 10),
                value: Number(item.kuota || 2) * 3,
              }))
            : [
                { label: "Frontend", value: 14 },
                { label: "Backend", value: 11 },
                { label: "UI/UX", value: 9 },
              ],
      },
      donutChart: {
        title: "Status Seleksi Pelamar",
        subtitle: "Distribusi tahapan seleksi kandidat magang",
        items: [
          { label: "Menunggu Review", value: 11, color: "#6cb8f7" },
          { label: "Wawancara", value: 7, color: "#0f172a" },
          { label: "Diterima", value: 6, color: "#10b981" },
        ],
      },
    },

    Dosen: {
      greeting: `Selamat Bertugas, ${user?.name}`,
      subtitle: "Monitoring mitra industri, kuota magang, dan progres bimbingan mahasiswa.",
      stats: [
        { label: "Mitra Perusahaan", value: totalLowongan, icon: LuBuilding2 },
        { label: "Mahasiswa Bimbingan", value: 18, icon: LuUsers },
        { label: "Laporan Masuk", value: 14, icon: LuFileCheck2 },
        { label: "Siap Sidang Magang", value: 9, icon: LuUserCheck },
      ],
      barChart: {
        title: "Laporan Kegiatan Magang per Bulan",
        subtitle: "Jumlah laporan logbook mahasiswa yang telah diverifikasi",
        data: [
          { label: "Jul", value: 8 },
          { label: "Agu", value: 14 },
          { label: "Sep", value: 19 },
          { label: "Okt", value: 22 },
          { label: "Nov", value: 27 },
          { label: "Des", value: 31 },
        ],
      },
      donutChart: {
        title: "Sebaran Sistem Kerja Mitra",
        subtitle: "Klasifikasi lokasi kerja tempat magang mahasiswa",
        items: [
          { label: "WFO", value: wfoCount || 1, color: "#6cb8f7" },
          { label: "Hybrid", value: hybridCount || 1, color: "#0f172a" },
          { label: "Remote", value: remoteCount || 1, color: "#94a3b8" },
        ],
      },
    },

    Admin: {
      greeting: `Dashboard Administrator — ${user?.name}`,
      subtitle: "Ringkasan keseluruhan pengguna, mitra magang, dan aktivitas sistem PROVIA.",
      stats: [
        { label: "Total Pengguna", value: registeredUsers.length, icon: LuUsers },
        { label: "Mitra Magang", value: totalLowongan, icon: LuBuilding2 },
        { label: "Total Kuota", value: totalKuota, icon: LuBriefcase },
        { label: "Dosen & Alumni", value: dosenCount + alumniCount, icon: LuUserCheck },
      ],
      barChart: {
        title: "Pertumbuhan Mitra & Kuota Magang",
        subtitle: "Rekapitulasi penambahan kuota magang semester ini",
        data: [
          { label: "Jul", value: 10 },
          { label: "Agu", value: 16 },
          { label: "Sep", value: 24 },
          { label: "Okt", value: 28 },
          { label: "Nov", value: 35 },
          { label: "Des", value: totalKuota || 20 },
        ],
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
          <span className="inline-block rounded-full bg-[#6cb8f7]/15 px-3 py-1 text-xs font-bold text-[#6cb8f7]">
            Dashboard {role}
          </span>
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