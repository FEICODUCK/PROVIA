import InternshipCreate from '../components/internship/InternshipCreate';
import InternshipList from '../components/internship/InternshipList'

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
            <InternshipList internships={internships} />
        </div>
    </div>
  );
};

export default InternshipListPage;