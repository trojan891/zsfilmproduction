import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Check, Copy, X } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { computeEffectivePopupStatus, getRealCountdown } from '../lib/popupSchedule';
import { recordPopupEvent } from '../lib/apiClient';
import { sanitizeHref } from '../data/siteSettings';
import type { PromotionalPopup } from '../types';

function CountdownStrip({
  popup,
  lightText,
}: {
  popup: PromotionalPopup;
  lightText: boolean;
}) {
  const [nowMs, setNowMs] = useState(() => Date.now());
  const parts = getRealCountdown(popup, nowMs);

  useEffect(() => {
    if (!popup.showCountdown || !popup.endDate) return;
    const timer = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [popup.showCountdown, popup.endDate]);

  if (!parts) return null;

  const boxCls = lightText
    ? 'border border-white/25 bg-white/10 text-white'
    : 'border border-[#080808]/25 bg-white/75 text-[#080808]';

  return (
    <div className="flex items-center gap-2 my-4" aria-label="Offer countdown">
      {[
        { label: 'D', value: parts.days },
        { label: 'H', value: parts.hours },
        { label: 'M', value: parts.minutes },
        { label: 'S', value: parts.seconds },
      ].map((unit) => (
        <div key={unit.label} className={`px-2.5 py-1.5 text-center min-w-[46px] ${boxCls}`}>
          <p className="font-editorial text-sm font-black tabular-nums leading-none">
            {String(unit.value).padStart(2, '0')}
          </p>
          <p className="text-[9px] uppercase tracking-[0.18em] opacity-70 mt-1">{unit.label}</p>
        </div>
      ))}
    </div>
  );
}

interface PopupModalCardProps {
  popup: PromotionalPopup;
  isMobileViewport?: boolean;
  previewMode?: boolean;
  onClose: () => void;
  onCtaClick?: () => void;
}

export function PopupModalCard({
  popup,
  isMobileViewport = false,
  previewMode = false,
  onClose,
  onCtaClick,
}: PopupModalCardProps) {
  const [copiedCode, setCopiedCode] = useState(false);

  const widthClass =
    popup.dimension === 'compact'
      ? 'max-w-md'
      : popup.dimension === 'wide'
        ? 'max-w-3xl'
        : 'max-w-xl';

  const activeImage =
    isMobileViewport && popup.mobileImageUrl ? popup.mobileImageUrl : popup.imageUrl;

  const safeLink = sanitizeHref(popup.ctaLink);
  const isExternal = /^(https?:|mailto:|tel:)/i.test(safeLink);

  const handleCopyCode = () => {
    if (!popup.promoCode) return;
    void navigator.clipboard?.writeText(popup.promoCode).then(() => {
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 1800);
    });
  };

  const renderCta = (buttonClasses: string) => {
    if (previewMode) {
      return (
        <button type="button" onClick={onCtaClick} className={buttonClasses}>
          <span>{popup.ctaLabel}</span>
          <ArrowRight className="w-4 h-4 shrink-0" />
        </button>
      );
    }
    if (isExternal) {
      return (
        <a
          href={safeLink}
          target={safeLink.startsWith('http') ? '_blank' : undefined}
          rel={safeLink.startsWith('http') ? 'noopener noreferrer' : undefined}
          onClick={onCtaClick}
          className={buttonClasses}
        >
          <span>{popup.ctaLabel}</span>
          <ArrowRight className="w-4 h-4 shrink-0" />
        </a>
      );
    }
    return (
      <Link to={safeLink} onClick={onCtaClick} className={buttonClasses}>
        <span>{popup.ctaLabel}</span>
        <ArrowRight className="w-4 h-4 shrink-0" />
      </Link>
    );
  };

  // TEMPLATE 1: Luxury Editorial Split-Screen
  if (popup.template === 'editorial-split') {
    const bg = popup.backgroundColor || '#080808';
    const fg = popup.textColor || '#FFFFFF';
    return (
      <div
        className={`relative w-full ${widthClass} grid grid-cols-1 ${
          isMobileViewport ? '' : 'md:grid-cols-12'
        } border border-white/20 shadow-2xl overflow-hidden`}
        style={{ backgroundColor: bg, color: fg }}
      >
        {popup.showCloseButton && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close promotional popup"
            className="absolute top-3 right-3 z-20 w-9 h-9 bg-black/70 text-white border border-white/25 flex items-center justify-center hover:bg-white hover:text-[#080808] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        )}

        {activeImage && (
          <div className={`${isMobileViewport ? 'h-48' : 'md:col-span-5 min-h-[240px] md:min-h-[420px]'} bg-[#141414]`}>
            <img
              src={activeImage}
              alt={popup.heading}
              className="w-full h-full object-cover object-top"
            />
          </div>
        )}

        <div
          className={`${
            activeImage && !isMobileViewport ? 'md:col-span-7' : 'col-span-12'
          } p-6 sm:p-9 flex flex-col justify-between gap-5`}
        >
          <div>
            {popup.badgeText && (
              <p className="text-[10px] font-semibold uppercase tracking-[0.28em] opacity-70 mb-3">
                {popup.badgeText}
              </p>
            )}
            <h2 className="font-editorial text-2xl sm:text-3xl font-black uppercase leading-[0.98] tracking-[-0.02em]">
              {popup.heading}
            </h2>
            {popup.subheading && (
              <p className="text-sm font-semibold uppercase tracking-[0.12em] opacity-90 mt-3">
                {popup.subheading}
              </p>
            )}
            {popup.discountBadge && (
              <div className="inline-block mt-3 px-3 py-1 border border-current text-[11px] font-bold uppercase tracking-[0.2em]">
                {popup.discountBadge}
              </div>
            )}
            {popup.description && (
              <p className="text-xs sm:text-sm opacity-80 leading-relaxed mt-3">
                {popup.description}
              </p>
            )}
            <CountdownStrip popup={popup} lightText={fg.toUpperCase() === '#FFFFFF'} />
            {popup.promoCode && (
              <div className="mt-3 inline-flex items-center gap-2 border border-white/25 px-3 py-1.5 text-xs">
                <span className="opacity-70 uppercase tracking-[0.14em] text-[10px]">Code:</span>
                <span className="font-mono font-bold tracking-wider">{popup.promoCode}</span>
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="ml-1 opacity-80 hover:opacity-100"
                  aria-label="Copy promo code"
                >
                  {copiedCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            )}
          </div>

          <div className="pt-2">
            {renderCta(
              'w-full min-h-[48px] px-6 py-3.5 bg-white text-[#080808] text-xs font-bold uppercase tracking-[0.2em] hover:bg-[#E5E4DF] transition-colors inline-flex items-center justify-center gap-2'
            )}
          </div>
        </div>
      </div>
    );
  }

  // TEMPLATE 2: Minimal Promotional Popup (Warm Off-White #E5E4DF)
  if (popup.template === 'minimal-center') {
    const bg = popup.backgroundColor || '#E5E4DF';
    const fg = popup.textColor || '#080808';
    return (
      <div
        className={`relative w-full ${widthClass} border border-[#080808] shadow-2xl p-7 sm:p-10 text-center`}
        style={{ backgroundColor: bg, color: fg }}
      >
        {popup.showCloseButton && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close promotional popup"
            className="absolute top-3 right-3 w-9 h-9 border border-[#080808]/25 flex items-center justify-center hover:bg-[#080808] hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        )}

        {popup.badgeText && (
          <p className="text-[10px] font-semibold uppercase tracking-[0.28em] opacity-70 mb-3">
            {popup.badgeText}
          </p>
        )}

        <h2 className="font-editorial text-4xl sm:text-5xl font-black uppercase leading-[0.95] tracking-[-0.03em]">
          {popup.heading}
        </h2>

        {popup.subheading && (
          <p className="font-editorial text-sm sm:text-base font-bold uppercase tracking-[0.12em] mt-3">
            {popup.subheading}
          </p>
        )}

        {popup.discountBadge && popup.discountBadge !== popup.heading && (
          <div className="inline-block mt-3 px-3 py-1 bg-[#080808] text-white text-[10px] font-bold uppercase tracking-[0.2em]">
            {popup.discountBadge}
          </div>
        )}

        {popup.description && (
          <p className="text-xs sm:text-sm opacity-75 leading-relaxed mt-3 max-w-sm mx-auto">
            {popup.description}
          </p>
        )}

        <div className="flex justify-center">
          <CountdownStrip popup={popup} lightText={false} />
        </div>

        {popup.promoCode && (
          <div className="mt-3 inline-flex items-center gap-2 border border-[#080808]/30 bg-white/70 px-3 py-1.5 text-xs">
            <span className="uppercase tracking-[0.14em] text-[10px] opacity-70">Code:</span>
            <span className="font-mono font-bold tracking-wider">{popup.promoCode}</span>
            <button
              type="button"
              onClick={handleCopyCode}
              className="ml-1 opacity-80 hover:opacity-100"
              aria-label="Copy promo code"
            >
              {copiedCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>
        )}

        <div className="mt-6">
          {renderCta(
            'w-full min-h-[48px] px-6 py-3.5 bg-[#080808] text-white text-xs font-bold uppercase tracking-[0.2em] hover:bg-[#202020] transition-colors inline-flex items-center justify-center gap-2'
          )}
        </div>
      </div>
    );
  }

  // TEMPLATE 3: Cinematic Campaign Popup
  return (
    <div
      className={`relative w-full ${widthClass} min-h-[380px] sm:min-h-[430px] border border-white/25 shadow-2xl overflow-hidden flex items-end`}
      style={{
        backgroundColor: popup.backgroundColor || '#080808',
        color: popup.textColor || '#FFFFFF',
      }}
    >
      {activeImage && (
        <img
          src={activeImage}
          alt={popup.heading}
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
      )}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/55 to-black/30"
      />

      {popup.showCloseButton && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Close promotional popup"
          className="absolute top-3 right-3 z-20 w-9 h-9 bg-black/70 text-white border border-white/30 flex items-center justify-center hover:bg-white hover:text-[#080808] transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      )}

      <div className="relative z-10 p-7 sm:p-10 w-full">
        {popup.badgeText && (
          <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-white/80 mb-3">
            {popup.badgeText}
          </p>
        )}
        <h2 className="font-editorial text-3xl sm:text-5xl font-black uppercase leading-[0.94] tracking-[-0.03em] text-white">
          {popup.heading}
        </h2>
        {popup.subheading && (
          <p className="text-xs sm:text-sm uppercase tracking-[0.16em] text-white/85 mt-3">
            {popup.subheading}
          </p>
        )}
        {popup.description && (
          <p className="text-xs sm:text-sm text-white/75 leading-relaxed mt-3 max-w-lg">
            {popup.description}
          </p>
        )}
        <CountdownStrip popup={popup} lightText />
        <div className="mt-6 flex flex-wrap items-center gap-3">
          {renderCta(
            'min-h-[48px] px-7 py-3.5 bg-white text-[#080808] text-xs font-bold uppercase tracking-[0.2em] hover:bg-[#E5E4DF] transition-colors inline-flex items-center justify-center gap-2'
          )}
          {popup.promoCode && (
            <button
              type="button"
              onClick={handleCopyCode}
              className="min-h-[48px] px-4 py-3 border border-white/35 text-white text-xs font-mono tracking-wider inline-flex items-center gap-2 hover:bg-white/10"
            >
              <span>{popup.promoCode}</span>
              {copiedCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function getStorageKey(popupId: string) {
  return `zsfilm_popup_dismiss_${popupId}`;
}

function isPopupSuppressedByFrequency(popup: PromotionalPopup): boolean {
  try {
    const key = getStorageKey(popup.id);
    if (popup.frequency === 'every_visit') return false;
    if (popup.frequency === 'session') {
      return sessionStorage.getItem(key) === '1';
    }
    if (popup.frequency === 'daily') {
      const stored = localStorage.getItem(key);
      if (!stored) return false;
      const lastMs = Number(stored);
      return Number.isFinite(lastMs) && Date.now() - lastMs < 24 * 60 * 60 * 1000;
    }
  } catch {
    return false;
  }
  return false;
}

function markPopupDismissed(popup: PromotionalPopup) {
  try {
    const key = getStorageKey(popup.id);
    if (popup.frequency === 'session') {
      sessionStorage.setItem(key, '1');
    } else if (popup.frequency === 'daily') {
      localStorage.setItem(key, String(Date.now()));
    }
  } catch {
    // ignore storage errors
  }
}

/**
 * Renders at most one eligible active promotional popup on the public website
 * based on Asia/Kolkata scheduling, priority, device targeting, target pages,
 * trigger condition, and dismissal frequency.
 */
export function LivePopupManager() {
  const { popups } = useSite();
  const location = useLocation();
  const [visiblePopup, setVisiblePopup] = useState<PromotionalPopup | null>(null);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  const shownIdsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const candidatePopup = useMemo(() => {
    if (location.pathname.startsWith('/admin')) return null;

    const nowMs = Date.now();
    const eligible = popups
      .filter((p) => {
        if (computeEffectivePopupStatus(p, nowMs) !== 'Active') return false;
        if (p.deviceTarget === 'mobile' && !isMobile) return false;
        if (p.deviceTarget === 'desktop' && isMobile) return false;
        const targets = p.targetPages?.length ? p.targetPages : ['all'];
        const matchesPage =
          targets.includes('all') || targets.includes(location.pathname);
        if (!matchesPage) return false;
        if (isPopupSuppressedByFrequency(p)) return false;
        if (shownIdsRef.current.has(p.id)) return false;
        return true;
      })
      .sort((a, b) => (a.priority ?? 10) - (b.priority ?? 10));

    return eligible[0] ?? null;
  }, [popups, location.pathname, isMobile]);

  useEffect(() => {
    setVisiblePopup(null);
    if (!candidatePopup) return;

    const triggerOpen = () => {
      if (shownIdsRef.current.has(candidatePopup.id)) return;
      shownIdsRef.current.add(candidatePopup.id);
      setVisiblePopup(candidatePopup);
      void recordPopupEvent(candidatePopup.id, 'impression');
    };

    if (candidatePopup.triggerType === 'immediate') {
      const id = window.setTimeout(triggerOpen, 350);
      return () => window.clearTimeout(id);
    }

    if (candidatePopup.triggerType === 'delay') {
      const ms = Math.max(0, (candidatePopup.triggerDelaySeconds ?? 4) * 1000);
      const id = window.setTimeout(triggerOpen, ms);
      return () => window.clearTimeout(id);
    }

    if (candidatePopup.triggerType === 'scroll') {
      const threshold = Math.max(5, Math.min(95, candidatePopup.triggerScrollPercent ?? 35)) / 100;
      const onScroll = () => {
        const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
        const pct = maxScroll > 0 ? window.scrollY / maxScroll : 0;
        if (pct >= threshold) {
          triggerOpen();
          window.removeEventListener('scroll', onScroll);
        }
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      return () => window.removeEventListener('scroll', onScroll);
    }
  }, [candidatePopup]);

  const handleClose = () => {
    if (visiblePopup) {
      markPopupDismissed(visiblePopup);
      void recordPopupEvent(visiblePopup.id, 'dismiss');
    }
    setVisiblePopup(null);
  };

  const handleCtaClick = () => {
    if (visiblePopup) {
      markPopupDismissed(visiblePopup);
      void recordPopupEvent(visiblePopup.id, 'click');
    }
    setVisiblePopup(null);
  };

  const motionVariants =
    visiblePopup?.animation === 'slide-up'
      ? { initial: { opacity: 0, y: 28 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: 20 } }
      : visiblePopup?.animation === 'fade'
        ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
        : {
            initial: { opacity: 0, scale: 0.94 },
            animate: { opacity: 1, scale: 1 },
            exit: { opacity: 0, scale: 0.96 },
          };

  return (
    <AnimatePresence>
      {visiblePopup && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          role="dialog"
          aria-modal="true"
          aria-label={visiblePopup.heading}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-[2px] flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
          onClick={handleClose}
        >
          <motion.div
            {...motionVariants}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full flex justify-center my-auto"
          >
            <PopupModalCard
              popup={visiblePopup}
              isMobileViewport={isMobile}
              onClose={handleClose}
              onCtaClick={handleCtaClick}
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
