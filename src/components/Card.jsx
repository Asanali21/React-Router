function Card({ title, text, children }) {
  return (
    <article className="card">
      <h3>{title}</h3>
      <p>{text}</p>
      {children}
    </article>
  );
}

export default Card;
