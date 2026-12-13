export default function PageTop({ eyebrow, title, copy }) {
  return <section className="page-top"><div className="eyebrow"><span/> {eyebrow}</div><h1>{title}</h1>{copy && <p>{copy}</p>}</section>;
}
