import { useNavigate } from 'react-router';
import { LuMapPin, LuUsers, LuSend, LuCheck } from 'react-icons/lu';
import { useAuth } from '../../services/AuthContext';

const InternshipCard = ({ internship, onApply, progressList = [] }) => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const sistemKerja =
    internship.sistemKerja || internship.sistem_kerja || 'WFO';
  const logoUrl =
    internship.logoURL ||
    internship.logo_url ||
    'https://placehold.co/48x48/e0f2fe/0284c7?text=MAGANG';

  const isMahasiswa = user?.role === 'Mahasiswa';
  const isApplied =
    isMahasiswa &&
    progressList.some(
      (p) =>
        (Number(p.studentId) === Number(user.id) ||
          String(p.nim) === String(user.identifier)) &&
        Number(p.internshipId) === Number(internship.id) &&
        p.adminStatus !== 'cancelled'
    );

  const handleApplyClick = (e) => {
    e.stopPropagation();
    if (onApply) {
      onApply(internship);
      navigate('/progres-magang');
    }
  };

  return (
    <div className="card bg-white p-4 flex flex-col justify-between">
      <div>
        {/* Header Card */}
        <div className="flex items-center justify-between mb-3">
          <img
            src={logoUrl}
            alt={internship.perusahaan}
            className="w-12 h-12 rounded-lg object-cover border border-gray-200"
          />
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-indigo-50 text-[#6cb8f7]">
            {sistemKerja}
          </span>
        </div>

        {/* Posisi & Perusahaan */}
        <h4 className="text-base font-bold text-gray-800 line-clamp-1">
          {internship.posisi}
        </h4>
        <p className="text-sm font-medium text-[#6cb8f7] mb-3">
          {internship.perusahaan}
        </p>

        {/* Lokasi & Kuota */}
        <div className="space-y-1.5 text-xs text-gray-500 mb-3">
          <div className="flex items-center gap-1.5">
            <LuMapPin size={14} className="shrink-0" />
            <span className="truncate">{internship.lokasi}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <LuUsers size={14} className="shrink-0" />
            <span>Kuota: {internship.kuota} Mahasiswa</span>
          </div>
        </div>

        {/* Deskripsi Singkat */}
        <p className="text-xs text-gray-600 line-clamp-2">
          {internship.deskripsi}
        </p>
      </div>

      {/* Tombol Aksi */}
      <div className="mt-4 flex flex-col gap-2">
        {isMahasiswa &&
          (isApplied ? (
            <button
              type="button"
              onClick={() => navigate('/progres-magang')}
              className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-50 py-2 text-xs font-bold text-emerald-600 transition-colors hover:bg-emerald-100 cursor-pointer"
            >
              <LuCheck size={14} />
              <span>Sudah Diajukan</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleApplyClick}
              className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#6cb8f7] hover:bg-[#9dd1fc] py-2 text-xs font-bold text-white transition-colors cursor-pointer"
            >
              <LuSend size={13} />
              <span>Ajukan Magang</span>
            </button>
          ))}

        <button
          type="button"
          onClick={() => navigate(`/perusahaan/${internship.id}`)}
          className={`w-full py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
            isMahasiswa
              ? 'border border-slate-200 bg-slate-50 text-slate-700 hover:border-[#6cb8f7] hover:text-[#6cb8f7]'
              : 'bg-[#6cb8f7] hover:bg-[#9dd1fc] text-white'
          }`}
        >
          Lihat Detail Perusahaan
        </button>
      </div>
    </div>
  );
};

export default InternshipCard;