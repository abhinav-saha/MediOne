function ProfileSection({ title, description, children }) {
  return (
    <section className="profile-section dashboard-card">
      <div className="profile-section-heading">
        <div>
          <h2>{title}</h2>
          {description && <p className="muted-text">{description}</p>}
        </div>
      </div>
      {children}
    </section>
  );
}

export default ProfileSection;
