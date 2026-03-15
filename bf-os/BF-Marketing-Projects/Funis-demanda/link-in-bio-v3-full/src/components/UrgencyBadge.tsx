interface UrgencyBadgeProps {
  text: string;
}

export function UrgencyBadge({ text }: UrgencyBadgeProps) {
  return (
    <span className="urgency-badge">
      <span className="urgency-dot"></span>
      {text}
    </span>
  );
}
