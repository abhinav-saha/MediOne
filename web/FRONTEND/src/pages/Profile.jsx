<<<<<<< Updated upstream
=======
import { useState } from "react";
import { UserRound, Save } from "lucide-react";
import { useMedicationContext } from "../context/MedicationContext";
import ProfileSection from "../components/profile/ProfileSection";

function Profile() {
  const { profile, updateProfile } = useMedicationContext();
  const [values, setValues] = useState(profile);
  const [saved, setSaved] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setSaved(false);
  }

  function handleSubmit(event) {
    event.preventDefault();
    updateProfile(values);
    setSaved(true);
  }

  return (
    <div className="profile-page page-stack">
      <section className="welcome-section">
        <div>
          <p className="eyebrow">YOUR DETAILS</p>
          <h1>Profile</h1>
          <p className="muted-text">Manage the personal details displayed in this app.</p>
        </div>
        <div className="welcome-decoration"><UserRound size={24} /></div>
      </section>

      <div className="demo-note">No account or sign-in is active right now. These details are saved locally in this browser only.</div>

      <ProfileSection title="Personal information" description="These details are optional and can be changed at any time.">
        <form className="profile-form" onSubmit={handleSubmit}>
          <label className="form-field">Name<input name="name" value={values.name || ""} onChange={handleChange} placeholder="Your name" /></label>
          <label className="form-field">Email<input name="email" type="email" value={values.email || ""} onChange={handleChange} placeholder="you@example.com" /></label>
          <label className="form-field">Phone<input name="phone" type="tel" value={values.phone || ""} onChange={handleChange} placeholder="Phone number" /></label>
          <label className="form-field">Timezone<input name="timezone" value={values.timezone || ""} onChange={handleChange} placeholder="e.g. Asia/Kolkata" /></label>
          <div className="form-actions">
            <button className="primary-button" type="submit"><Save size={16} /> Save details</button>
            {saved && <span className="save-confirmation" role="status">Saved on this device.</span>}
          </div>
        </form>
      </ProfileSection>
    </div>
  );
}

export default Profile;
>>>>>>> Stashed changes
