import { SECONDARY_LINKS } from '../data/content';

export function SecondaryLinks() {
  return (
    <section className="secondary-links">
      {SECONDARY_LINKS.map((link) => (
        <a
          key={link.id}
          className="secondary-link"
          href={link.href}
          target="_blank"
          rel="noopener noreferrer"
        >
          <div className="secondary-link-content">
            <h3>{link.title}</h3>
            <p>{link.caption}</p>
          </div>
          <span className="secondary-link-arrow">-</span>
        </a>
      ))}
    </section>
  );
}
