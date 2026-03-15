import { UrgencyBadge } from './UrgencyBadge';

interface PrimaryCTAProps {
  id: string;
  label: string;
  caption: string;
  urgency?: string | null;
  active?: boolean;
  opensForm?: boolean;
  href?: string;
  onClick?: () => void;
}

export function PrimaryCTA({ 
  label, 
  caption, 
  urgency, 
  active = true, 
  opensForm = false,
  href,
  onClick 
}: PrimaryCTAProps) {
  const className = `primary-cta ${active ? 'is-active' : 'is-disabled'}`;
  
  if (!active || opensForm) {
    return (
      <button className={className} onClick={onClick} disabled={!active}>
        <div className="cta-content">
          <h2>{label}</h2>
          <p>{caption}</p>
        </div>
        {urgency && <UrgencyBadge text={urgency} />}
      </button>
    );
  }
  
  return (
    <a className={className} href={href} target="_blank" rel="noopener noreferrer">
      <div className="cta-content">
        <h2>{label}</h2>
        <p>{caption}</p>
      </div>
      {urgency && <UrgencyBadge text={urgency} />}
    </a>
  );
}
