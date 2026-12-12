import InternshipCard from './InternshipCard';

const InternshipList = ({ internships }) => {
  return (
    <div className="cards">
      {internships.map((internship) => (
        <InternshipCard key={internship.id} internship={internship} />
      ))}
    </div>
  );
};

export default InternshipList;