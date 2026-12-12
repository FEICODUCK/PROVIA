import { useNavigate } from 'react-router';
import { LuMapPin, LuUsers } from 'react-icons/lu';

const InternshipCard = ({ internship }) => {
  const navigate = useNavigate();

  return (
    <div className="card bg-white p-4 flex flex-col justify-between">
      <div>
        {/* ini untuk header */}
        <div className="flex items-center justify-between mb-3">
          <img
            src={internship.logoURL || 'https://via.placeholder.com/48'}
            alt={internship.perusahaan}
            className="w-12 h-12 rounded-lg object-cover border border-gray-200"
          />
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-indigo-50 text-[#6cb8f7]">
            {internship.sistemKerja}
          </span>
        </div>

        {/* ini untuk perusahaan */}
        <h4 className="text-base font-bold text-gray-800 line-clamp-1">
          {internship.posisi}
        </h4>
        <p className="text-sm font-medium text-[#6cb8f7] mb-3">
          {internship.perusahaan}
        </p>

        {/* ini untuk lokasi sama kuotanya berapa */}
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

      {/* Tombol Pindah ke Halaman Perusahaan */}
      <button
        onClick={() => navigate(`/perusahaan/${internship.id}`)}
        className="mt-4 w-full py-2 rounded-lg bg-[#6cb8f7] hover:bg-[#9dd1fc] text-white text-sm font-medium transition-colors cursor-pointer"
      >
        Lihat Detail Perusahaan
      </button>
    </div>
  );
};

export default InternshipCard;