import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';
import type { PortfolioCategory, PortfolioItem } from '../types';
import { EditorialImage } from './EditorialImage';

const PORTFOLIO_CATEGORIES: Array<'All' | PortfolioCategory> = [
  'All',
  'Fashion',
  'Portraits',
  'Studio',
  'Editorial',
  'Behind the Scenes',
];

interface PortfolioGallerySectionProps {
  items: PortfolioItem[];
  usingDemoPortfolio: boolean;
  compact?: boolean;
}

export function PortfolioGallerySection({
  items,
  usingDemoPortfolio,
  compact = false,
}: PortfolioGallerySectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | PortfolioCategory>('All');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const filteredItems = useMemo(() => {
    const base =
      selectedCategory === 'All'
        ? items
        : items.filter((item) => item.category === selectedCategory);
    return compact ? base.slice(0, 6) : base;
  }, [items, selectedCategory, compact]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % Math.max(filteredItems.length, 1)
        );
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + Math.max(filteredItems.length, 1)) % Math.max(filteredItems.length, 1)
        );
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [lightboxIndex, filteredItems.length]);

  const activeLightboxItem =
    lightboxIndex !== null && filteredItems[lightboxIndex] ? filteredItems[lightboxIndex] : null;

  return (
    <div>
      {/* Touch-Friendly Scrollable Category Filter Bar */}
      <div
        role="tablist"
        aria-label="Filter portfolio by category"
        className="editorial-scroll-x flex items-center gap-2 sm:gap-3 pb-3 mb-7 lg:mb-10"
      >
        {PORTFOLIO_CATEGORIES.map((category) => {
          const isActive = selectedCategory === category;
          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => {
                setSelectedCategory(category);
                setLightboxIndex(null);
              }}
              className={`min-h-[44px] px-4 py-2 text-[11px] font-medium uppercase tracking-[0.18em] transition-colors whitespace-nowrap shrink-0 border ${
                isActive
                  ? 'bg-[var(--accent-primary)] text-[var(--accent-text-on-primary)] border-[var(--accent-primary)]'
                  : 'bg-transparent text-[var(--text-secondary)] border-[var(--border-subtle)] hover:border-[var(--accent-primary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      {usingDemoPortfolio && (
        <p className="text-xs text-[var(--text-muted)] mb-6 leading-relaxed">
          Editorial showcase preview — clearly marked demonstration photographs are displayed until
          verified ZSFilm Production studio archives are published through the admin dashboard.
        </p>
      )}

      {/* Masonry-Style Editorial Grid */}
      {filteredItems.length === 0 ? (
        <div className="border border-[var(--border-subtle)] p-12 text-center bg-[var(--bg-surface)]">
          <p className="text-sm text-[var(--text-secondary)]">
            No portfolio frames match the selected category yet.
          </p>
        </div>
      ) : (
        <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
          {filteredItems.map((item, idx) => (
            <motion.article
              key={item.id}
              layout
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28 }}
              className="break-inside-avoid group cursor-pointer bg-[var(--bg-surface)] border border-[var(--border-subtle)] overflow-hidden"
              onClick={() => setLightboxIndex(idx)}
            >
              <div className="relative overflow-hidden bg-[var(--bg-surface-alt)]">
                <EditorialImage
                  src={item.imageUrl}
                  alt={`${item.title} — ${item.category} photography at ZSFilm Production`}
                  fallbackTitle={item.title}
                  className="w-full h-auto object-cover theme-photo group-hover:scale-[1.04]"
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors duration-300 flex items-end justify-between p-5 opacity-0 group-hover:opacity-100">
                  <span className="text-[11px] uppercase tracking-[0.2em] text-white font-medium">
                    View Full Frame
                  </span>
                  <Maximize2 className="w-4 h-4 text-white" strokeWidth={1.6} />
                </div>
              </div>

              <div className="p-4 sm:p-5 flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <h3 className="font-editorial text-sm font-bold uppercase tracking-[0.04em] text-[var(--text-primary)] truncate">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[var(--text-muted)] mt-1">
                    <span>{item.category}</span>
                    {item.isDemo && (
                      <>
                        <span aria-hidden="true"> · </span>
                        <span>Demonstration Visual</span>
                      </>
                    )}
                  </p>
                </div>
                <span className="text-[11px] tabular-nums text-[var(--accent-kicker)] shrink-0 font-medium">
                  {String(idx + 1).padStart(2, '0')}
                </span>
              </div>
            </motion.article>
          ))}
        </div>
      )}

      {/* Full-Screen Editorial Lightbox */}
      <AnimatePresence>
        {activeLightboxItem && lightboxIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            role="dialog"
            aria-modal="true"
            aria-label={`Lightbox preview: ${activeLightboxItem.title}`}
            className="fixed inset-0 z-50 bg-[#080808]/95 text-white flex flex-col justify-between p-4 sm:p-8"
            onClick={() => setLightboxIndex(null)}
          >
            <div
              className="flex items-center justify-between gap-4 border-b border-white/15 pb-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="min-w-0">
                <p className="font-editorial text-sm sm:text-base font-bold uppercase tracking-[0.1em] truncate">
                  {activeLightboxItem.title}
                </p>
                <p className="text-xs text-white/65 mt-0.5">
                  {activeLightboxItem.category}
                  {activeLightboxItem.isDemo ? ' · Demonstration Visual' : ' · Verified Archive'}
                  {' · '}
                  <span className="tabular-nums">
                    {lightboxIndex + 1} / {filteredItems.length}
                  </span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label="Close full-screen preview"
                className="w-11 h-11 flex items-center justify-center border border-white/25 hover:bg-white hover:text-[#080808] transition-colors shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div
              className="flex-1 flex items-center justify-center relative my-4 min-h-0"
              onClick={(e) => e.stopPropagation()}
            >
              {filteredItems.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex(
                      (lightboxIndex - 1 + filteredItems.length) % filteredItems.length
                    )
                  }
                  aria-label="Previous photograph"
                  className="absolute left-0 sm:left-2 z-10 w-11 h-11 flex items-center justify-center bg-black/70 border border-white/25 hover:bg-white hover:text-[#080808] transition-colors"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
              )}

              <motion.div
                key={activeLightboxItem.id}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.22 }}
                className="max-h-[72vh] max-w-[85vw] flex items-center justify-center"
              >
                <EditorialImage
                  src={activeLightboxItem.imageUrl}
                  alt={activeLightboxItem.title}
                  className="max-h-[72vh] max-w-full w-auto h-auto object-contain theme-photo"
                />
              </motion.div>

              {filteredItems.length > 1 && (
                <button
                  type="button"
                  onClick={() => setLightboxIndex((lightboxIndex + 1) % filteredItems.length)}
                  aria-label="Next photograph"
                  className="absolute right-0 sm:right-2 z-10 w-11 h-11 flex items-center justify-center bg-black/70 border border-white/25 hover:bg-white hover:text-[#080808] transition-colors"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              )}
            </div>

            <div
              className="border-t border-white/15 pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-white/75"
              onClick={(e) => e.stopPropagation()}
            >
              <p className="max-w-2xl">{activeLightboxItem.caption || activeLightboxItem.title}</p>
              {activeLightboxItem.credits && (
                <p className="text-white/55 shrink-0">{activeLightboxItem.credits}</p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
