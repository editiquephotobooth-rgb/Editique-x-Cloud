import { useEffect } from 'react';

export default function TermsModal({ open, onClose, onAgree, showAgreeButton = false }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="absolute inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="terms-modal-title"
      onClick={onClose}
    >
      <div
        className="note w-full max-w-[390px] max-h-[85%] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2 px-4 pt-3.5 pb-2 border-b-2 border-dashed border-[#151515]/25 shrink-0">
          <div>
            <h2 id="terms-modal-title" className="hand text-xl font-bold leading-tight">
              Terms of Use &amp; Privacy Policy
            </h2>
            <p className="text-xs text-[#555]">Effective Date: December 2026</p>
          </div>
          <button
            type="button"
            className="icon-btn sm shrink-0"
            onClick={onClose}
            aria-label="Close Terms of Use and Privacy Policy"
          >
            ✕
          </button>
        </div>

        <div className="flex-1 overflow-y-auto scroll-hide px-4 py-3 text-sm leading-relaxed text-[#151515] space-y-3 font-sans">
          <p>
            Welcome to the <strong>Cloud Coffee Photobooth</strong> (&ldquo;the App&rdquo;), developed by{' '}
            <strong>Editique</strong> for <strong>Cloud Coffee</strong>. By using our in-store tablet or web app, you
            agree to the following terms:
          </p>

          <section className="space-y-1">
            <h3 className="hand text-base font-bold">1. Shared Photo Ownership</h3>
            <p>
              <strong>Joint Rights:</strong> All photos and media captured through the App are jointly owned by you and
              Cloud Coffee.
            </p>
            <p>
              <strong>Your Use:</strong> You may freely download, print, and share your photos for personal use.
            </p>
            <p>
              <strong>Cloud Coffee&rsquo;s Use:</strong> Cloud Coffee has the right to display and share the photos on
              our in-store screens, website, and official social media pages for promotional and community purposes
              without compensation.
            </p>
            <p>
              <strong>Takedown Requests:</strong> If you prefer a photo not be shared publicly by Cloud Coffee, let our
              staff know or contact us to have it removed.
            </p>
          </section>

          <section className="space-y-1">
            <h3 className="hand text-base font-bold">2. Privacy &amp; Data</h3>
            <p>
              <strong>What We Collect:</strong> We collect the photos you take, optional contact info (such as
              email/phone) if you send a copy to yourself, and basic technical logs managed by Editique to keep the App
              running smoothly.
            </p>
            <p>
              <strong>How We Use It:</strong> Your data is used only to deliver your photos, run the photobooth gallery,
              and maintain the App. We never sell your personal information.
            </p>
            <p>
              <strong>Your Privacy Rights:</strong> Under the Philippine Data Privacy Act (RA 10173), you may request
              access to or deletion of your personal data and photos at any time.
            </p>
          </section>

          <section className="space-y-1">
            <h3 className="hand text-base font-bold">3. Acceptable Use &amp; Ownership</h3>
            <p>
              <strong>Conduct:</strong> Do not capture offensive, explicit, or unlawful content, and please handle the
              in-store tablet with care.
            </p>
            <p>
              <strong>Intellectual Property:</strong> The App software belongs to Editique, and all Cloud Coffee
              branding and photo frames belong to Cloud Coffee.
            </p>
            <p>
              <strong>No Liability:</strong> Please download your photos promptly. Cloud Coffee and Editique are not
              responsible for lost photos or technical interruptions.
            </p>
          </section>

          <section className="space-y-1">
            <h3 className="hand text-base font-bold">4. Contact &amp; Governing Law</h3>
            <p>
              These terms are governed by the laws of the Republic of the Philippines. For questions or photo removal
              requests, contact Cloud Coffee at{' '}
              <a href="mailto:cloudcoffee2024@gmail.com" className="underline font-semibold text-[#151515]">
                cloudcoffee2024@gmail.com
              </a>
              .
            </p>
          </section>
        </div>

        <div className="px-4 py-3 border-t-2 border-dashed border-[#151515]/25 flex items-center justify-end gap-2 shrink-0">
          {showAgreeButton ? (
            <>
              <button type="button" className="btn text-sm" style={{ minHeight: 38 }} onClick={onClose}>
                Close
              </button>
              <button
                type="button"
                className="btn text-sm font-bold"
                style={{ minHeight: 38, background: '#ffe066' }}
                onClick={() => {
                  onAgree?.();
                  onClose();
                }}
              >
                I Agree ✓
              </button>
            </>
          ) : (
            <button type="button" className="btn text-sm" style={{ minHeight: 38, background: '#e6e6e6' }} onClick={onClose}>
              Close
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
