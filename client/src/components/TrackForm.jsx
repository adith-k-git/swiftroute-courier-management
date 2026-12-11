import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Search } from 'lucide-react';

export default function TrackForm({ dark = false, autoFocus = false, compact = false }) {
  const [trackingId, setTrackingId] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const submit = (event) => {
    event.preventDefault();
    const clean = trackingId.trim().toUpperCase();
    if (!clean) {
      setError('Enter your tracking ID to continue.');
      return;
    }
    setError('');
    navigate(`/track/${encodeURIComponent(clean)}`);
  };

  return (
    <form className={`track-form ${dark ? 'track-form-dark' : ''}`} onSubmit={submit} noValidate>
      <div className="track-form-row">
        <div className="track-form-input">
          <Search size={19} />
          <input
            type="text"
            value={trackingId}
            onChange={(event) => {
              setTrackingId(event.target.value.toUpperCase());
              if (error) setError('');
            }}
            placeholder="Enter tracking ID, e.g. SR-261211-5B2R"
            aria-label="Tracking ID"
            autoFocus={autoFocus}
            spellCheck="false"
            autoComplete="off"
          />
        </div>
        <button type="submit" className={`btn ${dark ? 'btn-lime' : 'btn-dark'} ${compact ? 'btn-sm' : ''}`}>
          Track
          <ArrowRight size={17} />
        </button>
      </div>
      {error && <span className="field-error">{error}</span>}
    </form>
  );
}
