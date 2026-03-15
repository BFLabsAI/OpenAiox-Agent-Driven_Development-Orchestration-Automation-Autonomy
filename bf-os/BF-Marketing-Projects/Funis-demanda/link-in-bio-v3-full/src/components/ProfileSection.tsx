import { PROFILE } from '../data/content';

export function ProfileSection() {
  return (
    <section className="profile">
      <div className="profile-avatar">
        <img src={PROFILE.avatar} alt={PROFILE.name} />
      </div>
      <h1 className="profile-name">{PROFILE.name}</h1>
      <p className="profile-company">{PROFILE.company}</p>
      <p className="profile-tagline">{PROFILE.tagline}</p>
      <p className="profile-subheading">{PROFILE.subheading}</p>
    </section>
  );
}
