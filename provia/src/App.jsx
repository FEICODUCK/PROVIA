import { useState } from 'react';
import { Routes, Route } from 'react-router';
import DashboardLayout from './layouts/Dashboard';
import InternshipListPage from './pages/InternshipListPage';
import CompanyDetailPage from './pages/CompanyDetailPage';
import StudentAuthPage from './pages/StudentAuthPage';
import StaffLoginPage from './pages/StaffLoginPage';
import AdminRegisterUserPage from './pages/AdminRegisterUserPage';
import { Internships } from './data/internships';
import { useAuth } from './services/AuthContext';
import './App.css';

const App = () => {
  const { user } = useAuth();
  const [internships, setInternships] = useState(Internships);

  const onCreateInternship = (newData) => {
    setInternships([
      ...internships,
      {
        id: Math.round(Math.random() * 10000),
        ...newData,
        createdById: user?.id || null,
        createdByName: user?.name || 'Admin',
        createdByRole: user?.role || 'Admin',
      },
    ]);
  };

  const onEditInternship = (id, updatedData) => {
    setInternships(
      internships.map((item) =>
        item.id === Number(id) ? { ...item, ...updatedData } : item
      )
    );
  };

  const onDeleteInternship = (id) => {
    setInternships(internships.filter((item) => item.id !== Number(id)));
  };

  const [searchQuery, setSearchQuery] = useState("");

  const filteredInternships = internships.filter((item) => {
    const keyword = searchQuery.toLowerCase();
    return (
      item.posisi?.toLowerCase().includes(keyword) ||
      item.perusahaan?.toLowerCase().includes(keyword) ||
      item.lokasi?.toLowerCase().includes(keyword)
    );
  });

return (
    <Routes>
      {/* Portal Mahasiswa (Bisa Login & Register Mandiri) */}
      <Route path="/login" element={<StudentAuthPage />} />
      <Route path="/register" element={<StudentAuthPage />} />

      {/* Portal Internal & Mitra (Tanpa Register Mandiri) */}
      <Route path="/login/:role" element={<StaffLoginPage />} />

      {/* Halaman Dashboard Utama */}
      <Route
        path="/*"
        element={
          <DashboardLayout
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
          >
            <Routes>
              <Route
                path="/"
                element={
                  <InternshipListPage
                    internships={filteredInternships}
                    onCreate={onCreateInternship}
                  />
                }
              />
              <Route
                path="/perusahaan/:id"
                element={
                  <CompanyDetailPage
                    internships={internships}
                    onEdit={onEditInternship}
                    onDelete={onDeleteInternship}
                  />
                }
              />
              <Route
                path="/kelola-akun"
                element={<AdminRegisterUserPage />}
              />
            </Routes>
          </DashboardLayout>
        }
      />
    </Routes>
  );
};

export default App;