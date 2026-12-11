import { Star } from 'lucide-react';

export default function RatingStars({
  value = 0,
  onChange,
  readonly = false,
  size = 20,
  showValue = false,
}) {
  return (
    <span className={`rating-stars ${readonly ? 'is-readonly' : ''}`} aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => {
        const active = star <= Number(value);
        const content = (
          <Star
            size={size}
            className={active ? 'star-filled' : 'star-empty'}
            fill={active ? 'currentColor' : 'none'}
          />
        );

        if (readonly) {
          return (
            <span key={star} className="rating-star">
              {content}
            </span>
          );
        }

        return (
          <button
            key={star}
            type="button"
            className={`rating-star ${active ? 'is-active' : ''}`}
            onClick={() => onChange?.(star)}
            aria-label={`Rate ${star} out of 5`}
            aria-pressed={active}
          >
            {content}
          </button>
        );
      })}
      {showValue && value ? <span className="rating-value">{Number(value).toFixed(1)}</span> : null}
    </span>
  );
}
