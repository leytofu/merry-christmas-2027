interface ControlsProps {
  muted: boolean;
  onToggle: () => void;
  showSkip?: boolean;
  onSkip?: () => void;
}

/** Always-reachable top-right pill bar: Skip (while show runs) + Sound toggle. */
export function Controls({ muted, onToggle, showSkip = false, onSkip }: ControlsProps) {
  return (
    <div className="controls">
      {showSkip && onSkip ? (
        <button
          type="button"
          className="skip"
          aria-label="Skip to greeting and QR"
          onClick={onSkip}
        >
          <span>Skip</span>
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false">
            <path
              d="M5 6.5 13 12l-8 5.5v-11Zm10.5 0h2v11h-2v-11Z"
              fill="currentColor"
            />
          </svg>
        </button>
      ) : null}

      <button
        type="button"
        className="mute"
        aria-pressed={muted}
        aria-label={muted ? 'Unmute sound' : 'Mute sound'}
        onClick={onToggle}
      >
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
          <path
            d="M4 9.5h3.2L12 5.6v12.8L7.2 14.5H4z"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          {muted ? (
            <path d="M16 9.2l4.6 5.6M20.6 9.2 16 14.8" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          ) : (
            <>
              <path d="M15.4 9.2a4 4 0 0 1 0 5.6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              <path d="M18 6.8a7.4 7.4 0 0 1 0 10.4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </>
          )}
        </svg>
        <span>{muted ? 'Muted' : 'Sound on'}</span>
      </button>
    </div>
  );
}
