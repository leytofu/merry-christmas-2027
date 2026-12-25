import { useEffect, useRef, useState } from 'react';
import { COPY, GCASH_QR_URL } from '../lib/story';

interface GcashQrPopupProps {
  open: boolean;
  animateGift?: boolean;
  onClose: () => void;
}

type RevealStage = 'gift-pop' | 'gift-open' | 'qr';

/**
 * Finale reveal: a festive crimson-and-gold gift box pops into the center, lifts its lid with
 * a warm golden glow, and smoothly unveils the scannable QR card.
 */
export function GcashQrPopup({ open, animateGift = false, onClose }: GcashQrPopupProps) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const [stage, setStage] = useState<RevealStage>(animateGift ? 'gift-pop' : 'qr');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!open) {
      setSaved(false);
      setStage(animateGift ? 'gift-pop' : 'qr');
      return;
    }

    if (!animateGift) {
      setStage('qr');
      return;
    }

    setStage('gift-pop');
    const openLidTimer = window.setTimeout(() => setStage('gift-open'), 780);
    const showQrTimer = window.setTimeout(() => setStage('qr'), 1480);
    return () => {
      window.clearTimeout(openLidTimer);
      window.clearTimeout(showQrTimer);
    };
  }, [open, animateGift]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (!open || stage !== 'qr') return;
    const frame = requestAnimationFrame(() => closeBtnRef.current?.focus({ preventScroll: true }));
    return () => cancelAnimationFrame(frame);
  }, [open, stage]);

  useEffect(() => {
    if (!saved) return;
    const timer = window.setTimeout(() => setSaved(false), 2200);
    return () => window.clearTimeout(timer);
  }, [saved]);

  if (!open) return null;

  const showingGift = stage !== 'qr';

  return (
    <div
      className="qr-backdrop"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      {showingGift ? (
        <button
          type="button"
          className={`gift-reveal is-${stage}`}
          aria-label="Opening Christmas gift box to reveal QR code"
          onClick={() => setStage('qr')}
        >
          <span className="gift-reveal__aura" aria-hidden="true" />
          <span className="gift-reveal__sparkles" aria-hidden="true">
            <span className="gift-spark gift-spark--1" />
            <span className="gift-spark gift-spark--2" />
            <span className="gift-spark gift-spark--3" />
            <span className="gift-spark gift-spark--4" />
            <span className="gift-spark gift-spark--5" />
            <span className="gift-spark gift-spark--6" />
          </span>

          <span className="gift-box" aria-hidden="true">
            <span className="gift-box__lid">
              <span className="gift-box__bow">
                <span className="gift-box__loop gift-box__loop--left" />
                <span className="gift-box__loop gift-box__loop--right" />
                <span className="gift-box__knot" />
              </span>
              <span className="gift-box__lid-ribbon" />
            </span>
            <span className="gift-box__body">
              <span className="gift-box__ribbon-v" />
              <span className="gift-box__ribbon-h" />
              <span className="gift-box__glow" />
            </span>
          </span>

          <span className="gift-reveal__caption">{COPY.namamasko}</span>
        </button>
      ) : (
        <div className="qr-modal" role="dialog" aria-modal="true" aria-labelledby="qr-modal-title">
          <button
            ref={closeBtnRef}
            type="button"
            className="qr-modal__close"
            onClick={onClose}
            aria-label={COPY.qrClose}
            title={COPY.qrClose}
          >
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
              <path
                d="M6 6l12 12M18 6L6 18"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </button>

          <h2 id="qr-modal-title" className="qr-modal__eyebrow">
            {COPY.namamasko}
          </h2>

          <div className="qr-modal__frame">
            <img
              src={GCASH_QR_URL}
              alt="Pamasko QR code"
              className="qr-modal__img"
              decoding="async"
            />
          </div>

          <div className="qr-modal__actions">
            <a
              href={GCASH_QR_URL}
              download="pamasko-qr.jpeg"
              className="qr-modal__save"
              onClick={() => setSaved(true)}
            >
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
                {saved ? (
                  <path
                    d="M5 13l4 4L19 7"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                ) : (
                  <path
                    d="M12 4v11m0 0-4-4m4 4 4-4M5 19h14"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}
              </svg>
              <span>{saved ? 'Saved!' : COPY.qrSave}</span>
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
