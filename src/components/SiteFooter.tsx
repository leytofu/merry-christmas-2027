import { MUSIC_CREDIT } from '../lib/musicConfig';

/** Compact, truthful music credit: names the stand-in explicitly and links the licence. */
export function SiteFooter() {
  return (
    <footer className="site-footer">
      <p>
        Music: &ldquo;{MUSIC_CREDIT.title}&rdquo; by {MUSIC_CREDIT.artist} ·{' '}
        <a href={MUSIC_CREDIT.licenseUrl} target="_blank" rel="noreferrer">
          {MUSIC_CREDIT.license}
        </a>{' '}
        ·{' '}
        {MUSIC_CREDIT.isStandIn ? (
          <strong>stand-in — not &ldquo;{MUSIC_CREDIT.standInFor}&rdquo;</strong>
        ) : (
          <>licensed recording</>
        )}
      </p>
    </footer>
  );
}
