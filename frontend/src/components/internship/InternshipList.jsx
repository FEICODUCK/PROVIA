import InternshipCard from './InternshipCard';

const InternshipList = ({ internships, onApply, progressList }) => {
  return (
    <div className="cards">
      {internships.map((internship) => (
        <InternshipCard
          key={internship.id}
          internship={internship}
          onApply={onApply}
          progressList={progressList}
        />
      ))}
    </div>
  );
};

export default InternshipList;