export default function PageHead({ title, text }) {
  return (
    <div className="pagehead">
      <h2>{title}</h2>
      <p>{text}</p>
    </div>
  )
}
