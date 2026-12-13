import InternshipCreate from '../components/internship/InternshipCreate';
import InternshipList from '../components/internship/InternshipList';
import EmptyState from './EmptyState';
import { useAuth } from '../services/AuthContext';

const InternshipListPage = ({ internships, onCreate }) => {
  const { user } = useAuth();

  // Hanya Alumni, Dosen, dan Admin yang diizinkan menambah tempat magang
  const canCreateInternship = ['Alumni', 'Dosen', 'Admin'].includes(user?.role);

  return (
    <div>
      <div className="internship-page-container">
        <div className="page-header">
          <div className="app-title">
            Daftar Tempat Magang
          </div>

          {canCreateInternship && (
            <InternshipCreate onCreateInternship={onCreate} />
          )}
        </div>

        {internships.length === 0 ? (
          <EmptyState />
        ) : (
          <InternshipList internships={internships} />
        )}
      </div>
    </div>
  );
};

export default InternshipListPage;