import { Link } from 'react-router';
import InternshipCreate from '../components/internship/InternshipCreate';
import InternshipList from '../components/internship/InternshipList';
import EmptyState from './EmptyState';
import { useAuth } from '../services/AuthContext'; // Sesuaikan jika folder kamu ../context/AuthContext

import heroImg from '../assets/hero.svg';

const InternshipListPage = ({ internships, onCreate, onApply, progressList }) => {
  const { user } = useAuth();
  const canCreateInternship = ['Alumni', 'Dosen', 'Admin'].includes(user?.role);

  return (
    <div className="internship-page-container">
      {!user && (
        <div className="mb-10 flex flex-col items-center justify-between gap-8 py-4 md:flex-row md:py-8">
          {/* Hero */}
          <div className="flex h-64 w-full shrink-0 items-center justify-center overflow-hidden md:h-80 md:w-96 lg:h-96 lg:w-110 rounded-full">
            <img
              src={heroImg}
              alt="Ilustrasi Magang PROVIA"
              className="h-full w-full object-contain"
            />
          </div>

          {/* Teks & Tombol Aksi */}
          <div className="flex-1 text-left">
            <span className="inline-block rounded-full bg-[#6cb8f7]/15 px-3.5 py-1.5 text-sm font-bold text-[#6cb8f7]">
              Platform Informasi Magang Kampus
            </span>

            <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight text-slate-900 md:text-4xl lg:text-5xl">
              Temukan Tempat Magang Terverifikasi di PROVIA
            </h1>

            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 md:text-lg">
              Jelajahi peluang magang yang direkomendasikan langsung oleh jaringan Alumni, Dosen, dan mitra industri. Daftar sebagai mahasiswa untuk mulai melamar.
            </p>

            <div className="mt-7 flex flex-wrap gap-3.5">
              <Link
                to="/register"
                className="rounded-xl bg-[#6cb8f7] px-6 py-3 text-sm font-bold text-white shadow-sm transition-opacity hover:opacity-90 md:text-base"
              >
                Daftarkan Akun
              </Link>
              <Link
                to="/login"
                className="rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition-colors hover:border-[#6cb8f7] hover:text-[#6cb8f7] md:text-base"
              >
                Masuk
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Header & Daftar Tempat Magang */}
      <div className="page-header">
        <div className="app-title">Daftar Tempat Magang</div>
        {canCreateInternship && (
          <InternshipCreate onCreateInternship={onCreate} />
        )}
      </div>

      {internships.length === 0 ? (
        <EmptyState />
      ) : (
        <InternshipList
          internships={internships}
          onApply={onApply}
          progressList={progressList}
        />
      )}
    </div>
  );
};

export default InternshipListPage;