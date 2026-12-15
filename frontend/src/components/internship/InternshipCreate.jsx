import React, { useState } from 'react';
import { useAuth } from '../../services/AuthContext';

const InternshipCreate = ({ onCreateInternship }) => {
  const { user } = useAuth();

  const initialState = {
    posisi: '',
    perusahaan: '',
    lokasi: '',
    sistemKerja: 'WFO',
    kuota: 1,
    logoURL: '',
    deskripsi: '',
  };

  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState(initialState);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: name === 'kuota' ? Number(value) : value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onCreateInternship({
      ...formData,
      role: user?.role,
      createdById: user?.id,
      alumniName: user?.name,
    });
    setFormData(initialState);
    setShowForm(false);
  };

  return (
    <div className="product-create">
      <div className="toggle-add">
        <button
          type="button"
          className="edit-input-submit add-toggle"
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? 'Tutup' : '+ Tambah'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="form">
          <div className="form-add-title">Tambah Tempat Magang</div>

          <input
            type="text"
            name="posisi"
            placeholder="Posisi Magang"
            value={formData.posisi}
            onChange={handleChange}
            className="add-input-text"
            required
          />

          <input
            type="text"
            name="perusahaan"
            placeholder="Nama Perusahaan / Instansi"
            value={formData.perusahaan}
            onChange={handleChange}
            className="add-input-text"
            required
          />

          <input
            type="text"
            name="lokasi"
            placeholder="Lokasi"
            value={formData.lokasi}
            onChange={handleChange}
            className="add-input-text"
            required
          />

          <select
            name="sistemKerja"
            value={formData.sistemKerja}
            onChange={handleChange}
            className="add-input-text"
          >
            <option value="WFO">WFO</option>
            <option value="Hybrid">Hybrid</option>
            <option value="Remote">Remote</option>
          </select>

          <input
            type="number"
            name="kuota"
            placeholder="Kuota Mahasiswa"
            min="1"
            value={formData.kuota}
            onChange={handleChange}
            className="add-input-text"
            required
          />

          <input
            type="text"
            name="logoURL"
            placeholder="URL Logo Perusahaan (opsional)"
            value={formData.logoURL}
            onChange={handleChange}
            className="add-input-text"
          />

          <textarea
            name="deskripsi"
            placeholder="Deskripsi singkat & kualifikasi magang"
            rows="3"
            value={formData.deskripsi}
            onChange={handleChange}
            className="add-input-text"
            required
          />

          <button type="submit" className="edit-input-submit add">
            Simpan Tempat Magang
          </button>
        </form>
      )}
    </div>
  );
};

export default InternshipCreate;