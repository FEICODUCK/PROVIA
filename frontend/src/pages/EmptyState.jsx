import emptyImg from "../assets/empty.png";

function EmptyState({
  image = emptyImg, 
  title = "Tempat magang tidak ditemukan",
  description = "Data tempat magang belum tersedia atau tidak sesuai dengan kata kunci pencarian Anda.",
}) {
  return (
    <div className="empty-state-container">
      {/* Placeholder Image */}
      <div className="empty-state-image-wrapper">
        <img
          src={image}
          alt={title}
          className="empty-state-img"
        />
      </div>

      <h3 className="empty-state-title">{title}</h3>
      <p className="empty-state-desc">{description}</p>
    </div>
  );
}

export default EmptyState;