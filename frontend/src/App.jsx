import { useState, useEffect } from 'react';
import { Routes, Route, useNavigate, useLocation } from 'react-router';
import DashboardLayout from './layouts/Dashboard';
import InternshipListPage from './pages/InternshipListPage';
import CompanyDetailPage from './pages/CompanyDetailPage';
import StudentAuthPage from './pages/StudentAuthPage';
import StaffLoginPage from './pages/StaffLoginPage';
import AdminRegisterUserPage from './pages/AdminRegisterUserPage';
import RoleDashboardPage from './pages/RoleDashboardPage';
import { Internships } from './data/internships';
import { useAuth } from './services/AuthContext';
import StudentCertificatePage from "./pages/StudentCertificatePage";
import InternshipProgressPage, {
  INITIAL_PROGRESS,
} from './pages/InternshipProgressPage';
import { API_BASE_URL } from './services/api';
import './App.css';

const App = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [internships, setInternships] = useState(Internships);
  const [searchQuery, setSearchQuery] = useState('');
  const [progressList, setProgressList] = useState(INITIAL_PROGRESS);

  // 1. Ambil daftar tempat magang & progres dari Laravel saat halaman dimuat
  useEffect(() => {
    fetch(`${API_BASE_URL}/internships`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) setInternships(data);
      })
      .catch((err) => console.error('Gagal memuat internships:', err));

    fetch(`${API_BASE_URL}/progress`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setProgressList(data);
      })
      .catch((err) => console.error('Gagal memuat progress:', err));
  }, []);

  // 2. Create Tempat Magang ke Laravel
  const onCreateInternship = async (newData) => {
    try {
      const res = await fetch(`${API_BASE_URL}/internships`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({ ...newData, created_by: user?.id }),
      });
      const saved = await res.json();
      setInternships((prev) => [saved, ...prev]);
    } catch (err) {
      console.error('Gagal menambah tempat magang:', err);
    }
  };

  // 3. Edit Tempat Magang ke Laravel
  const onEditInternship = async (id, updatedData) => {
    try {
      const res = await fetch(`${API_BASE_URL}/internships/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(updatedData),
      });
      const updated = await res.json();
      setInternships((prev) =>
        prev.map((item) => (item.id === id ? updated : item))
      );
    } catch (err) {
      console.error('Gagal mengubah tempat magang:', err);
    }
  };

  // 4. Hapus Tempat Magang di Laravel
  const onDeleteInternship = async (id) => {
    try {
      await fetch(`${API_BASE_URL}/internships/${id}`, {
        method: 'DELETE',
        headers: { Accept: 'application/json' },
      });
      setInternships((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      console.error('Gagal menghapus tempat magang:', err);
    }
  };

  // 5. Mahasiswa Ajukan Magang ke Laravel
  const onApplyInternship = async (internship) => {
    if (!user || user.role !== 'Mahasiswa') return;

    const alreadyAccepted = progressList.some(
      (p) =>
        (p.studentId === user.id || p.nim === user.identifier) &&
        p.alumniStatus === "accepted" &&
        p.adminStatus !== "cancelled"
    );

    if (alreadyAccepted) {
      alert(
        "Kamu sudah diterima di salah satu tempat magang dan tidak dapat mendaftar ke tempat magang lain."
      );
      return;
    }

    try {
      const res = await fetch(`${API_BASE_URL}/progress`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          student_id: user.id,
          internship_id: internship.id,
        }),
      });
      const created = await res.json();
      setProgressList((prev) => [
        created,
        ...prev.filter((p) => p.id !== created.id),
      ]);
    } catch (err) {
      console.error('Gagal mengajukan magang:', err);
    }
  };

  const handleSearchChange = (value) => {
    setSearchQuery(value);

    if (value.trim() !== '' && location.pathname !== '/tempat-magang') {
      navigate('/tempat-magang');
    }
  };

  const filteredInternships = internships.filter(
    (item) =>
      item.posisi.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.perusahaan.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.lokasi.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <Routes>
      <Route path="/login" element={<StudentAuthPage />} />
      <Route path="/register" element={<StudentAuthPage />} />
      <Route path="/login/:role" element={<StaffLoginPage />} />

      <Route
        path="/*"
        element={
          <DashboardLayout
            searchQuery={searchQuery}
            onSearchChange={handleSearchChange}
          >
            <Routes>
              <Route
                path="/"
                element={
                  user ? (
                    <RoleDashboardPage 
                      internships={internships} 
                      progressList={progressList}
                    />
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
                    onApply={onApplyInternship}
                    progressList={progressList}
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
              <Route path="/kelola-akun" element={<AdminRegisterUserPage />} />
              <Route
                path="/progres-magang"
                element={
                  <InternshipProgressPage
                    progressList={progressList}
                    setProgressList={setProgressList}
                  />
                }
              />
              <Route
                path="/sertifikat"
                element={<StudentCertificatePage progressList={progressList} />}
              />
            </Routes>
          </DashboardLayout>
        }
      />
    </Routes>
  );
};

export default App;