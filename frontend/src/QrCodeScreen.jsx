import { useEffect, useRef, useState } from 'react';
import BrandLockup from './BrandLockup.jsx';

const IconCopy = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
    <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
  </svg>
);

export default function QrCodeScreen({ qrData, onBack, onDone }) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const handleCopy = async () => {
    const url = qrData?.access_url;
    if (!url) return;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
      } else {
        const ta = document.createElement('textarea');
        ta.value = url;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      setCopied(true);
      clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCopied(false), 2200);
    } catch {
      /* clipboard blocked */
    }
  };

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* header */}
      <header className="relative flex items-center justify-between px-3 pt-3 pb-2 shrink-0">
        <button className="icon-btn" onClick={onBack} aria-label="Back to editing" title="Back to editing">
          ‹
        </button>
        <BrandLockup size="compact" />
        <span style={{ width: 40 }} />
      </header>

      {/* main content: vertically and horizontally centered */}
      <main className="flex-1 overflow-y-auto scroll-hide px-4 py-2 flex flex-col items-center justify-center gap-3">
        <h2 className="hand text-3xl font-bold text-center leading-tight">
          Your Photo Strip is Ready!
        </h2>

        {/* QR Container */}
        <div className="note w-full max-w-[340px] p-4 flex flex-col items-center gap-3">
          {qrData?.qr_code ? (
            <div className="bg-white p-3 border-2 border-[#151515] rounded-xl shadow-sm">
              <img
                src={qrData.qr_code}
                alt="QR Code for Photo Strip"
                className="w-52 h-52 block object-contain mx-auto"
              />
            </div>
          ) : (
            <div className="w-52 h-52 flex items-center justify-center border-2 border-dashed border-[#151515]">
              <p className="hand text-lg">Generating QR...</p>
            </div>
          )}

          <p className="hand text-lg text-center leading-snug px-2 text-[#151515]">
            Scan this QR code using your phone to view and download your customized photo strip.
          </p>

          {/* Prominent highlighted Copy Link button */}
          {qrData?.access_url && (
            <button
              type="button"
              onClick={handleCopy}
              className={`copy-link-btn hand ${copied ? 'copied' : ''}`}
              title="Copy photo strip link"
            >
              {copied ? (
                <span>Link Copied! ✓</span>
              ) : (
                <>
                  <IconCopy />
                  <span>Copy Link</span>
                </>
              )}
            </button>
          )}

          {/* Expiration badge */}
          <div className="flex items-center justify-center gap-1.5 text-sm hand text-[#333] bg-[#fff] border-2 border-[#151515] px-3 py-1 rounded-full">
            <span>⏳</span>
            <span>This QR code will expire in 24 hours.</span>
          </div>
        </div>
      </main>

      {/* Done / Finish button */}
      <div className="shrink-0 flex flex-col items-center pb-4">
        <button
          className="btn font-marker text-xl"
          style={{ background: '#e6e6e6', padding: '0.3rem 2.8rem' }}
          onClick={onDone}
        >
          Done ✓
        </button>
      </div>
    </div>
  );
}
