import { useState } from 'react';
import { Routes, Route } from 'react-router';
import DashboardLayout from './layouts/Dashboard';
import InternshipListPage from './pages/InternshipListPage';
import CompanyDetailPage from './pages/CompanyDetailPage';
import StudentAuthPage from './pages/StudentAuthPage';
import StaffLoginPage from './pages/StaffLoginPage';
import AdminRegisterUserPage from './pages/AdminRegisterUserPage';
import RoleDashboardPage from './pages/RoleDashboardPage';
import { Internships } from './data/internships';
import { useAuth } from './services/AuthContext';
import InternshipProgressPage, {
  INITIAL_PROGRESS,
} from './pages/InternshipProgressPage';
import './App.css';

const App = () => {
  const { user } = useAuth();
  const [internships, setInternships] = useState(Internships);
  const [searchQuery, setSearchQuery] = useState('');
  const [progressList, setProgressList] = useState(INITIAL_PROGRESS);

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
        item.id === id ? { ...item, ...updatedData } : item
      )
    );
  };

  const onDeleteInternship = (id) => {
    setInternships(internships.filter((item) => item.id !== id));
  };

  const filteredInternships = internships.filter(
    (item) =>
      item.posisi.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.perusahaan.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.lokasi.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const onApplyInternship = (internship) => {
    if (!user || user.role !== 'Mahasiswa') return;

    // Cegah pengajuan ganda pada lowongan yang sama
    const alreadyApplied = progressList.some(
      (item) =>
        (item.studentId === user.id || item.nim === user.identifier) &&
        item.internshipId === internship.id
    );

    if (alreadyApplied) {
      alert('Kamu sudah mengajukan tempat magang ini. Cek statusnya di menu Progres Magang.');
      return;
    }

    const newEntry = {
      id: Date.now(),
      internshipId: internship.id,
      studentId: user.id,
      studentName: user.name || 'Fery Harmawan',
      nim: user.identifier || '237006001',
      perusahaan: internship.perusahaan,
      posisi: internship.posisi,
      alumniStatus: 'pending',
      reportTitle: '',
      reportSummary: '',
      dosenStatus: 'not_submitted',
      uploadedFileName: '',
      uploadedFileUrl: '',
      adminStatus: 'ongoing',
    };

      setProgressList((prev) => [newEntry, ...prev]);
  };

  return (
    <Routes>
      {/* 1. Route Autentikasi (Layar Penuh Tanpa Navbar & Sidebar) */}
      <Route path="/login" element={<StudentAuthPage />} />
      <Route path="/register" element={<StudentAuthPage />} />
      <Route path="/login/:role" element={<StaffLoginPage />} />

      {/* 2. Route Utama di dalam DashboardLayout */}
      <Route
        path="/*"
        element={
          <DashboardLayout
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
          >
            {/* Wajib dibungkus <Routes> di sini */}
            <Routes>
              <Route
                path="/"
                element={
                  user ? (
                    <RoleDashboardPage internships={internships} />
                  ) : (
                    <InternshipListPage
                      internships={filteredInternships}
                      onCreate={onCreateInternship}
                      onApply={onApplyInternship}
                      progressList={progressList}
                    />
                  )
                }
              />
              <Route
                path="/tempat-magang"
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
                    onApply={onApplyInternship}
                    progressList={progressList}
                  />
                }
              />
              <Route
                path="/kelola-akun"
                element={<AdminRegisterUserPage />}
              />
              
              <Route
                path="/progres-magang"
                element={
                  <InternshipProgressPage
                    progressList={progressList}
                    setProgressList={setProgressList}
                    internships={internships}
                  />
                }
              />
            </Routes>

          </DashboardLayout>
        }
      />
    </Routes>
  );
};

export default App;