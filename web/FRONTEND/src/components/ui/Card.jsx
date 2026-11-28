function Card({ children, className = "", ...props }) {
  return (
    <section className={`dashboard-card ${className}`.trim()} {...props}>
      {children}
    </section>
  );
}

export default Card;
