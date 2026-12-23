/** Always-reachable mute pill in the top-right safe area. */
export function Controls({ muted, onToggle }: { muted: boolean; onToggle: () => void }) {
  return (
    <div className="controls">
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
