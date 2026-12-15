import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router';
import { LuArrowLeft, LuMapPin, LuUsers, LuBriefcase } from 'react-icons/lu';
import { AiTwotoneEdit } from 'react-icons/ai';
import { MdDeleteForever } from 'react-icons/md';
import { useAuth } from '../services/AuthContext'; // Sesuaikan jika folder kamu bernama ../context/AuthContext
import { API_BASE_URL } from '../services/api';

const CompanyDetailPage = ({ internships = [], onEdit, onDelete }) => {
  const { user } = useAuth();
  const { id } = useParams();
  const navigate = useNavigate();

  const [fetchedInternship, setFetchedInternship] = useState(null);
  const [loading, setLoading] = useState(false);

  const rawInternship =
    internships.find((item) => Number(item.id) === Number(id)) ||
    fetchedInternship;

  // Normalisasi field agar mendukung camelCase maupun snake_case dari Laravel
  const internship = rawInternship
    ? {
        ...rawInternship,
        sistemKerja:
          rawInternship.sistemKerja || rawInternship.sistem_kerja || 'WFO',
        logoURL: rawInternship.logoURL || rawInternship.logo_url || '',
        createdById:
          rawInternship.createdById ?? rawInternship.created_by ?? null,
      }
    : null;

  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    posisi: '',
    perusahaan: '',
    lokasi: '',
    sistemKerja: 'WFO',
    kuota: 1,
    logoURL: '',
    deskripsi: '',
  });

  // Ambil data langsung dari API jika halaman di-refresh pada URL detail
  useEffect(() => {
    if (!rawInternship && id) {
      setLoading(true);
      fetch(`${API_BASE_URL}/internships`, {
        headers: { Accept: 'application/json' },
      })
        .then((res) => (res.ok ? res.json() : []))
        .then((list) => {
          if (Array.isArray(list)) {
            const found = list.find((item) => Number(item.id) === Number(id));
            if (found) setFetchedInternship(found);
          }
        })
        .catch(() => {})
        .finally(() => setLoading(false));
    }
  }, [id, rawInternship]);

  if (loading && !internship) {
    return (
      <div className="detail-page">
        <div className="detail-card" style={{ textAlign: 'center' }}>
          <p>Memuat detail tempat magang...</p>
        </div>
      </div>
    );
  }

  // 1. Cek ketersediaan data terlebih dahulu sebelum membaca properti internship
  if (!internship) {
    return (
      <div className="detail-page">
        <div className="detail-card" style={{ textAlign: 'center' }}>
          <p>Data tempat magang tidak ditemukan.</p>
          <button
            onClick={() => navigate('/tempat-magang')}
            className="edit-input-submit add"
            style={{ width: '180px', marginTop: '12px' }}
          >
            Kembali
          </button>
        </div>
      </div>
    );
  }

  // 2. Hak akses kelola (Edit & Hapus) khusus Alumni
  const canManageInternship =
    user?.role === 'Alumni' &&
    (!internship.createdById ||
      Number(internship.createdById) === Number(user.id));

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSave = (e) => {
    e.preventDefault();
    onEdit(internship.id, formData);
    setIsEditing(false);
  };

  const handleDelete = () => {
    onDelete(internship.id);
    navigate('/tempat-magang');
  };

  return (
    <div className="detail-page">
      <button onClick={() => navigate(-1)} className="detail-back-btn">
        <LuArrowLeft size={18} />
        <span>Kembali</span>
      </button>

      <div className="detail-card">
        {isEditing && canManageInternship ? (
          <form onSubmit={handleSave} className="detail-edit-form">
            <h2 className="detail-title">Edit Informasi Tempat Magang</h2>

            <div className="detail-form-grid">
              <div className="detail-form-group">
                <label>Posisi Magang</label>
                <input
                  type="text"
                  name="posisi"
                  value={formData.posisi}
                  onChange={handleChange}
                  className="detail-input"
                  required
                />
              </div>

              <div className="detail-form-group">
                <label>Nama Perusahaan</label>
                <input
                  type="text"
                  name="perusahaan"
                  value={formData.perusahaan}
                  onChange={handleChange}
                  className="detail-input"
                  required
                />
              </div>

              <div className="detail-form-group">
                <label>Lokasi</label>
                <input
                  type="text"
                  name="lokasi"
                  value={formData.lokasi}
                  onChange={handleChange}
                  className="detail-input"
                />
              </div>

              <div className="detail-form-group">
                <label>Sistem Kerja</label>
                <select
                  name="sistemKerja"
                  value={formData.sistemKerja}
                  onChange={handleChange}
                  className="detail-input"
                >
                  <option value="WFO">WFO</option>
                  <option value="Hybrid">Hybrid</option>
                  <option value="Remote">Remote</option>
                </select>
              </div>

              <div className="detail-form-group">
                <label>Kuota Mahasiswa</label>
                <input
                  type="number"
                  name="kuota"
                  value={formData.kuota}
                  onChange={handleChange}
                  min="1"
                  className="detail-input"
                />
              </div>

              <div className="detail-form-group">
                <label>URL Logo Perusahaan</label>
                <input
                  type="text"
                  name="logoURL"
                  value={formData.logoURL}
                  onChange={handleChange}
                  className="detail-input"
                />
              </div>
            </div>

            <div className="detail-form-group">
              <label>Deskripsi & Kualifikasi</label>
              <textarea
                name="deskripsi"
                rows="4"
                value={formData.deskripsi}
                onChange={handleChange}
                className="detail-input"
              />
            </div>

            <div className="detail-form-buttons">
              <button
                type="button"
                onClick={() => {
                  setFormData(internship);
                  setIsEditing(false);
                }}
                className="edit-input-cancel cancel"
              >
                Batal
              </button>
              <button
                type="submit"
                className="edit-input-submit save"
                style={{ marginBottom: 0 }}
              >
                Simpan
              </button>
            </div>
          </form>
        ) : (
          <div>
            <div className="detail-header">
              <div className="detail-company-info">
                <img
                  src={internship.logoURL || 'https://placehold.co/68x68/e0f2fe/0284c7?text=MAGANG'}
                  alt={internship.perusahaan}
                  className="detail-logo"
                />
                <div>
                  <h1 className="detail-title">{internship.posisi}</h1>
                  <p className="detail-subtitle">{internship.perusahaan}</p>
                </div>
              </div>

              {/* Tombol Edit & Hapus hanya muncul untuk Alumni */}
              {canManageInternship && (
                <div className="detail-actions">
                  <button
                    onClick={() => {
                      setFormData(internship);
                      setIsEditing(true);
                    }}
                    className="edit-input-submit add"
                    style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
                  >
                    <AiTwotoneEdit size={16} />
                    <span>Edit</span>
                  </button>
                  <button
                    onClick={handleDelete}
                    className="edit-input-cancel cancel"
                    style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
                  >
                    <MdDeleteForever size={18} />
                    <span>Hapus</span>
                  </button>
                </div>
              )}
            </div>

            <div className="detail-meta-grid">
              <div className="detail-meta-item">
                <LuMapPin size={18} color="rgb(108, 184, 247)" />
                <span>{internship.lokasi}</span>
              </div>
              <div className="detail-meta-item">
                <LuBriefcase size={18} color="rgb(108, 184, 247)" />
                <span>{internship.sistemKerja}</span>
              </div>
              <div className="detail-meta-item">
                <LuUsers size={18} color="rgb(108, 184, 247)" />
                <span>Kuota: {internship.kuota} Mahasiswa</span>
              </div>
            </div>

            <div>
              <h3 className="detail-section-title">
                Deskripsi & Kualifikasi Magang
              </h3>
              <p className="detail-description">{internship.deskripsi}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CompanyDetailPage;