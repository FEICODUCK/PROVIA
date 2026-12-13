import InternshipCreate from '../components/internship/InternshipCreate';
import InternshipList from '../components/internship/InternshipList';

// Nanti tinggal import aset gambar kamu di sini, contoh:
// import emptyImg from '../assets/empty-internship.png';

const InternshipListPage = ({ internships, onCreate }) => {
  return (
    <div>
      <div className="internship-page-container">
        <div className="page-header">
          <div className="app-title">
            Daftar Tempat Magang
          </div>
          <InternshipCreate onCreateInternship={onCreate} />
        </div>

        {internships.length === 0 ? (
          <div className="empty-state-container">
            {/* Placeholder Image untuk Aset Kamu */}
            <div className="empty-state-image-wrapper">
              <img
                src="" /* Ganti dengan {emptyImg} atau path "/assets/nama-file.png" */
                alt="Tempat magang tidak ditemukan"
                className="empty-state-img"
              />
            </div>

            <h3 className="empty-state-title">Tempat magang belum ditemukan</h3>
            <p className="empty-state-desc">
              Data tempat magang belum tersedia atau tidak sesuai dengan kata kunci pencarian.
            </p>
          </div>
        ) : (
          <InternshipList internships={internships} />
        )}
      </div>
    </div>
  );
};

export default InternshipListPage;