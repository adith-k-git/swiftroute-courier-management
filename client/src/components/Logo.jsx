import { Link } from 'react-router-dom';

export default function Logo({ compact = false, className = '' }) {
  return (
    <Link to="/" className={`brand ${className}`} aria-label="SwiftRoute home">
      <span className="brand-mark">
        <svg viewBox="0 0 40 40" aria-hidden="true">
          <path
            d="M8 27c6.5 0 6.5-14 12-14s5.5 14 12 14"
            fill="none"
            stroke="currentColor"
            strokeWidth="3.4"
            strokeLinecap="round"
          />
          <circle cx="8" cy="27" r="2.8" fill="currentColor" />
          <circle cx="32" cy="27" r="2.8" fill="currentColor" />
          <circle cx="20" cy="13" r="2.8" fill="currentColor" />
        </svg>
      </span>
      {!compact && (
        <span className="brand-word">
          Swift<span>Route</span>
        </span>
      )}
    </Link>
  );
}
