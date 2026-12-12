import React from 'react';
import InternshipCard from '../components/internship/InternshipCard';
// Sesuaikan dengan komponen form create Anda
import InternshipCreate from '../components/internship/InternshipCreate';

const InternshipListPage = ({ internships, onCreate }) => {
  return (
    <div>
        <div className="page-header">
            <div>
                <h1 className="app-title">Daftar Tempat Magang</h1>
                <p className="app-subtitle">
                Temukan dan kelola informasi lowongan magang perusahaan mitra
                </p>
            </div>
        </div>
    </div>
  );
};

export default InternshipListPage;