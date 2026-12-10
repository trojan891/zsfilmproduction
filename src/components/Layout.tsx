import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUp, ArrowUpRight, Contrast, Menu, Moon, Sun, X } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { useTheme } from '../context/ThemeContext';
import { useCmsRuntime } from '../context/CmsEditorContext';
import { BUSINESS_LISTING_STATS, buildMailtoUrl, buildTelUrl, buildWhatsAppUrl } from '../data/siteSettings';
import { ThemeSwitcher } from './ThemeSwitcher';
import { FloatingContactWidget } from './FloatingContactWidget';
import { LivePopupManager } from './PopupRenderer';
import { EditableText } from './cms/EditablePrimitives';

function SocialItem({
  label,
  url,
  className = '',
}: {
  label: string;
  url: string;
  className?: string;
}) {
  const safeUrl = url && /^https?:\/\//i.test(url) ? url : '';
  if (safeUrl) {
    return (
      <a
        href={safeUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={`hover:opacity-70 transition-opacity whitespace-nowrap ${className}`}
      >
        {label}
      </a>
    );
  }
  return (
    <Link
      to="/contact#social"
      title={`${label} link configurable in Contact Settings`}
      className={`hover:opacity-70 transition-opacity whitespace-nowrap ${className}`}
    >
      {label}
    </Link>
  );
}

export function Layout({
  children,
  embeddedPreview = false,
}: {
  children: React.ReactNode;
  embeddedPreview?: boolean;
}) {
  const { settings } = useSite();
  const { theme, cycleTheme } = useTheme();
  const { isEditor, cms, onSelectTarget } = useCmsRuntime();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    if (embeddedPreview) return;
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [location.pathname, embeddedPreview]);

  useEffect(() => {
    if (embeddedPreview) return;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 20);
      setShowBackToTop(y > 360);
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(maxScroll > 0 ? Math.min(1, Math.max(0, y / maxScroll)) : 0);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [embeddedPreview]);

  useEffect(() => {
    if (embeddedPreview) return;
    document.body.style.overflow = mobileMenuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen, embeddedPreview]);

  const nav = cms.navLabels;
  const leftLinks = [
    { key: 'home', to: '/', label: nav.home || 'HOME', end: true },
    { key: 'about', to: '/about', label: nav.about || 'ABOUT' },
    { key: 'models', to: '/models', label: nav.models || 'MODELS' },
    { key: 'services', to: '/services', label: nav.services || 'SERVICES' },
  ];

  const rightLinks = [
    { key: 'portfolio', to: '/portfolio', label: nav.portfolio || 'PORTFOLIO' },
    { key: 'casting', to: '/casting', label: nav.casting || 'CASTING' },
    { key: 'contact', to: '/contact', label: nav.contact || 'CONTACT' },
  ];

  const ThemeCycleIcon = theme === 'mono' ? Contrast : theme === 'light-color' ? Sun : Moon;
  const themeLabel =
    theme === 'mono' ? 'Monochrome' : theme === 'light-color' ? 'Light Color' : 'Dark Color';

  const mapsUrl = settings.googleMapsUrl || BUSINESS_LISTING_STATS.googleMapsDirectionsUrl;
  const telHref = buildTelUrl(settings.phoneNumber);
  const waHref = buildWhatsAppUrl(settings.whatsappNumber, settings.whatsappMessage);
  const mailHref = buildMailtoUrl(settings.email);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)] transition-colors duration-200">
      {/* Section 1: Thin Full-Width Announcement Bar + Theme Switcher */}
      <div className="hidden sm:block w-full bg-[var(--bg-dark-band)] text-[var(--text-on-dark)] border-b border-[var(--border-on-dark)]">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-12 h-10 flex items-center justify-between gap-6 text-[10px] tracking-[0.22em] uppercase">
          <EditableText
            textKey="global.announcement"
            fallback="KOLKATA BASED MODELLING & PORTFOLIO STUDIO"
            label="Announcement Bar Text"
            as="p"
            className="truncate font-medium text-white/90"
          />
          <div className="flex items-center gap-5 shrink-0">
            <div className="hidden md:flex items-center gap-3 text-white/85">
              <SocialItem label="INSTAGRAM" url={settings.instagramUrl} />
              <span aria-hidden="true" className="text-white/30">
                |
              </span>
              <SocialItem label="FACEBOOK" url={settings.facebookUrl} />
              <span aria-hidden="true" className="text-white/30">
                |
              </span>
              <SocialItem label="YOUTUBE" url={settings.youtubeUrl} />
            </div>
            {!embeddedPreview && <ThemeSwitcher variant="bar" />}
          </div>
        </div>
      </div>

      {/* Section 2: Sticky Minimalist Editorial Navigation */}
      <header
        className={`${embeddedPreview ? 'relative' : 'sticky top-0'} z-40 w-full transition-colors duration-200 border-b border-[var(--border-subtle)] ${
          scrolled
            ? 'bg-[var(--bg-canvas)]/95 backdrop-blur-md'
            : 'bg-[var(--bg-canvas)]'
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 h-14 sm:h-16 lg:h-[76px] grid grid-cols-[1fr_auto_1fr] items-center gap-3 sm:gap-4">
          {/* Left Navigation Links (Desktop) */}
          <nav aria-label="Primary Left" className="hidden lg:flex items-center gap-7">
            {leftLinks.map((item) =>
              isEditor ? (
                <button
                  key={item.key}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectTarget({ type: 'nav', id: item.key, label: `Nav: ${item.label}` });
                  }}
                  className="text-[11px] font-medium uppercase tracking-[0.18em] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:outline-1 hover:outline-dashed hover:outline-blue-400 whitespace-nowrap shrink-0"
                >
                  {item.label}
                </button>
              ) : (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `nav-underline text-[11px] font-medium uppercase tracking-[0.18em] whitespace-nowrap shrink-0 transition-colors ${
                      isActive
                        ? 'text-[var(--text-primary)]'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`
                  }
                  data-active={
                    item.end
                      ? location.pathname === '/'
                      : location.pathname.startsWith(item.to)
                  }
                >
                  {item.label}
                </NavLink>
              )
            )}
          </nav>

          {/* Mobile Hamburger Button (44px+ touch target) */}
          <div className="flex lg:hidden items-center">
            <button
              type="button"
              onClick={() => !embeddedPreview && setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="w-11 h-11 -ml-2 flex items-center justify-center text-[var(--text-primary)] hover:opacity-70 transition-opacity"
            >
              <Menu className="w-5 h-5" strokeWidth={1.7} />
            </button>
          </div>

          {/* Centre Brand Wordmark */}
          <Link
            to="/"
            onClick={(e) => embeddedPreview && e.preventDefault()}
            className="flex flex-col items-center justify-center text-center shrink-0 group"
            aria-label="ZSFilm Production Home"
          >
            <span className="font-editorial text-xl sm:text-2xl lg:text-[26px] font-black tracking-[0.14em] leading-none text-[var(--text-primary)]">
              {settings.displayLogo || 'ZSFILM'}
            </span>
            <span className="text-[8px] sm:text-[9px] uppercase tracking-[0.38em] text-[var(--accent-kicker)] mt-1 leading-none">
              PRODUCTION
            </span>
          </Link>

          {/* Right Navigation Links & JOIN US CTA */}
          <div className="flex items-center justify-end gap-4 lg:gap-7">
            <nav aria-label="Primary Right" className="hidden lg:flex items-center gap-7">
              {rightLinks.map((item) =>
                isEditor ? (
                  <button
                    key={item.key}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectTarget({ type: 'nav', id: item.key, label: `Nav: ${item.label}` });
                    }}
                    className="text-[11px] font-medium uppercase tracking-[0.18em] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:outline-1 hover:outline-dashed hover:outline-blue-400 whitespace-nowrap shrink-0"
                  >
                    {item.label}
                  </button>
                ) : (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) =>
                      `nav-underline text-[11px] font-medium uppercase tracking-[0.18em] whitespace-nowrap shrink-0 transition-colors ${
                        isActive
                          ? 'text-[var(--text-primary)]'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`
                    }
                    data-active={location.pathname.startsWith(item.to)}
                  >
                    {item.label}
                  </NavLink>
                )
              )}
            </nav>

            {isEditor ? (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectTarget({ type: 'nav', id: 'joinUs', label: 'Nav CTA: JOIN US' });
                }}
                className="min-h-[40px] sm:min-h-[42px] px-3.5 sm:px-5 py-2 inline-flex items-center justify-center bg-[var(--accent-primary)] text-[var(--accent-text-on-primary)] text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.18em] hover:outline-2 hover:outline-dashed hover:outline-blue-400 whitespace-nowrap shrink-0"
              >
                {nav.joinUs || 'JOIN US'}
              </button>
            ) : (
              <Link
                to="/apply"
                className="min-h-[40px] sm:min-h-[42px] px-3.5 sm:px-5 py-2 inline-flex items-center justify-center bg-[var(--accent-primary)] text-[var(--accent-text-on-primary)] text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.18em] hover:bg-[var(--accent-hover)] transition-colors whitespace-nowrap shrink-0"
              >
                {nav.joinUs || 'JOIN US'}
              </Link>
            )}
          </div>
        </div>

        {/* Scroll Progress Indicator Bar */}
        {!embeddedPreview && (
          <div className="h-[2.5px] w-full bg-[var(--border-subtle)] overflow-hidden">
            <div
              aria-hidden="true"
              className="h-full w-full origin-left theme-accent-bar will-change-transform"
              style={{ transform: `scaleX(${scrollProgress})` }}
            />
          </div>
        )}
      </header>

      {/* Mobile Full-Screen Editorial Overlay Menu */}
      {!embeddedPreview && (
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
              className="fixed inset-0 z-50 bg-[var(--bg-dark-band)] text-white flex flex-col justify-between p-6 sm:p-10 overflow-y-auto"
            >
              <div className="flex items-center justify-between border-b border-white/15 pb-5">
                <div>
                  <p className="font-editorial text-2xl font-black tracking-[0.14em]">
                    {settings.displayLogo || 'ZSFILM'}
                  </p>
                  <p className="text-[9px] uppercase tracking-[0.36em] text-white/60 mt-1">
                    PRODUCTION · KOLKATA
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="w-11 h-11 flex items-center justify-center text-white hover:opacity-70 transition-opacity"
                >
                  <X className="w-6 h-6" strokeWidth={1.5} />
                </button>
              </div>

              <nav aria-label="Mobile Navigation" className="flex flex-col gap-3 my-6">
                {[
                  { to: '/', label: nav.home || 'Home' },
                  { to: '/about', label: nav.about || 'About Us' },
                  { to: '/models', label: nav.models || 'Models' },
                  { to: '/services', label: nav.services || 'Services' },
                  { to: '/portfolio', label: nav.portfolio || 'Portfolio' },
                  { to: '/casting', label: nav.casting || 'Casting & Auditions' },
                  { to: '/contact', label: nav.contact || 'Contact Us' },
                ].map((item, idx) => (
                  <motion.div
                    key={item.to}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.03 * idx, duration: 0.22 }}
                  >
                    <Link
                      to={item.to}
                      onClick={() => setMobileMenuOpen(false)}
                      className="font-editorial text-2xl sm:text-3xl font-bold uppercase tracking-tight hover:text-white/70 transition-colors inline-flex items-center min-h-[44px]"
                    >
                      {item.label}
                    </Link>
                  </motion.div>
                ))}
              </nav>

              <div className="border-t border-white/15 pt-5 flex flex-col gap-5">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.22em] text-white/55 mb-2.5">
                    DISPLAY MODE
                  </p>
                  <ThemeSwitcher variant="drawer" />
                </div>

                <Link
                  to="/apply"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full min-h-[48px] py-3.5 flex items-center justify-center bg-white text-[#080808] text-xs font-bold uppercase tracking-[0.2em] hover:bg-[#E5E4DF] transition-colors"
                >
                  APPLY TO BECOME A MODEL
                </Link>

                <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.2em] text-white/60">
                  <span>Regent Park, Kolkata</span>
                  <div className="flex items-center gap-3">
                    <SocialItem label="IG" url={settings.instagramUrl} />
                    <span>·</span>
                    <SocialItem label="FB" url={settings.facebookUrl} />
                    <span>·</span>
                    <SocialItem label="YT" url={settings.youtubeUrl} />
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      )}

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Mobile Theme Quick Switcher (Bottom-Left on mobile so it never crowds Contact Widget) */}
      {!embeddedPreview && (
        <div className="fixed bottom-4 left-4 z-30 sm:hidden">
          <button
            type="button"
            onClick={cycleTheme}
            aria-label={`Switch visual mode (currently ${themeLabel})`}
            title={`Mode: ${themeLabel} — Tap to switch`}
            className="min-h-[46px] px-3.5 inline-flex items-center gap-2 bg-[var(--bg-dark-band)] text-white border border-white/25 shadow-md text-[10px] font-semibold uppercase tracking-[0.16em]"
          >
            <span
              aria-hidden="true"
              className="w-2.5 h-2.5 rounded-full shrink-0"
              style={{ background: 'var(--scroll-progress-bg)' }}
            />
            <ThemeCycleIcon className="w-3.5 h-3.5" />
            <span>{theme === 'mono' ? 'Mono' : theme === 'light-color' ? 'Light' : 'Dark'}</span>
          </button>
        </div>
      )}

      {/* Bottom-Right Stack: Scroll-to-Top + Floating Direct Contact Widget */}
      {!embeddedPreview && (
        <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-30 flex flex-col items-end gap-2.5">
          <AnimatePresence>
            {showBackToTop && (
              <motion.button
                type="button"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                transition={{ duration: 0.18 }}
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                aria-label="Scroll to top"
                className="w-11 h-11 flex items-center justify-center bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-strong)] shadow-sm hover:bg-[var(--accent-primary)] hover:text-white transition-colors"
              >
                <ArrowUp className="w-4 h-4" />
              </motion.button>
            )}
          </AnimatePresence>

          <FloatingContactWidget />
        </div>
      )}

      {/* Public Live Promotional Popup Manager */}
      {!embeddedPreview && !isEditor && <LivePopupManager />}

      {/* Section 14: Premium Footer */}
      <footer className="bg-[var(--bg-dark-band)] text-[var(--text-on-dark)] border-t border-[var(--border-on-dark)]">
        <div className="h-[3px] w-full theme-accent-bar" />
        <div className="max-w-[1440px] mx-auto px-5 sm:px-6 lg:px-12 pt-14 lg:pt-24 pb-10">
          {/* Oversized ZSFILM Wordmark Across Footer */}
          <div className="border-b border-white/15 pb-8 lg:pb-14 mb-10 lg:mb-16 overflow-hidden">
            <p
              aria-hidden="true"
              className="font-editorial font-black uppercase text-white tracking-[-0.04em] leading-[0.84] text-[18vw] sm:text-[15.5vw] xl:text-[210px] select-none text-center"
            >
              {settings.displayLogo || 'ZSFILM'}
            </p>
          </div>

          {/* Four Editorial Columns */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-10 lg:gap-12 pb-12 border-b border-white/15">
            <div>
              <h2 className="text-[11px] uppercase tracking-[0.24em] text-white/55 font-semibold mb-5">
                BRAND
              </h2>
              <ul className="space-y-3 text-sm text-white/85">
                <li>
                  <Link to="/about" className="hover:text-white transition-colors inline-block py-0.5">
                    About Us
                  </Link>
                </li>
                <li>
                  <Link to="/about#team" className="hover:text-white transition-colors inline-block py-0.5">
                    Our Team
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="hover:text-white transition-colors inline-block py-0.5">
                    Contact
                  </Link>
                </li>
                <li>
                  <Link to="/apply" className="hover:text-white transition-colors inline-block py-0.5">
                    Become a Model
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="text-[11px] uppercase tracking-[0.24em] text-white/55 font-semibold mb-5">
                EXPLORE
              </h2>
              <ul className="space-y-3 text-sm text-white/85">
                <li>
                  <Link to="/models" className="hover:text-white transition-colors inline-block py-0.5">
                    Models
                  </Link>
                </li>
                <li>
                  <Link to="/portfolio" className="hover:text-white transition-colors inline-block py-0.5">
                    Portfolio
                  </Link>
                </li>
                <li>
                  <Link to="/services" className="hover:text-white transition-colors inline-block py-0.5">
                    Services
                  </Link>
                </li>
                <li>
                  <Link to="/casting" className="hover:text-white transition-colors inline-block py-0.5">
                    Casting
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="text-[11px] uppercase tracking-[0.24em] text-white/55 font-semibold mb-5">
                CONNECT
              </h2>
              <ul className="space-y-3 text-sm text-white/85">
                {telHref && (
                  <li>
                    <a href={telHref} className="hover:text-white transition-colors inline-block py-0.5">
                      {settings.phoneNumber}
                    </a>
                  </li>
                )}
                {waHref && (
                  <li>
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-white transition-colors inline-block py-0.5"
                    >
                      WhatsApp Studio
                    </a>
                  </li>
                )}
                {mailHref && (
                  <li>
                    <a
                      href={mailHref}
                      className="hover:text-white transition-colors inline-block py-0.5 break-all"
                    >
                      {settings.email}
                    </a>
                  </li>
                )}
                <li className="pt-1 flex items-center gap-3 text-xs text-white/70">
                  <SocialItem label="IG" url={settings.instagramUrl} />
                  <span>·</span>
                  <SocialItem label="FB" url={settings.facebookUrl} />
                  <span>·</span>
                  <SocialItem label="YT" url={settings.youtubeUrl} />
                </li>
              </ul>
            </div>

            <div>
              <h2 className="text-[11px] uppercase tracking-[0.24em] text-white/55 font-semibold mb-5">
                VISIT US
              </h2>
              <ul className="space-y-3 text-sm text-white/85">
                <li>{BUSINESS_LISTING_STATS.locationShort}</li>
                <li className="text-white/65 text-xs leading-relaxed">{settings.workingHours}</li>
                <li>
                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-white hover:opacity-75 transition-opacity"
                  >
                    <span>Get Directions</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom Copyright, Theme Switcher & Legal */}
          <div className="pt-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-5 text-xs text-white/60">
            <EditableText
              textKey="global.footerCopyright"
              fallback={`© ${settings.brandName}. All rights reserved.`}
              label="Footer Copyright"
              as="p"
            />
            <div className="flex flex-wrap items-center gap-5 sm:gap-6">
              {!embeddedPreview && <ThemeSwitcher variant="bar" />}
              <Link to="/privacy-policy" className="hover:text-white transition-colors">
                Privacy Policy
              </Link>
              <Link to="/terms" className="hover:text-white transition-colors">
                Terms &amp; Conditions
              </Link>
              <Link to="/admin" className="hover:text-white transition-colors">
                Studio Admin
              </Link>
            </div>
          </div>

          {/* Subtle Developer Credit Below Copyright */}
          <div className="mt-6 pt-5 border-t border-white/10 text-center">
            <p className="text-[11px] tracking-[0.16em] text-white/45">
              Made by{' '}
              <a
                href="https://www.instagram.com/rizvee.uk/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-white/70 hover:text-white underline underline-offset-4 decoration-white/30 hover:decoration-white transition-colors font-medium"
              >
                Rizvee
              </a>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
