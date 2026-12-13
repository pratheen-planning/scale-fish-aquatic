export default function ProjectCard({ item, onClick }) {
  return <button className="project-card" onClick={() => onClick?.(item)}>
    <div className="project-image"><img src={item.image} alt={item.title} loading="lazy"/><span className="image-arrow">↗</span></div>
    <div className="project-meta"><span>{item.category}</span><h3>{item.title}</h3></div>
  </button>;
}
