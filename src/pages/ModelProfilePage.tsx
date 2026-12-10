import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { EditorialImage } from '../components/EditorialImage';

export function ModelProfilePage() {
  const { slug } = useParams<{ slug: string }>();
  const { models } = useSite();
  const [activePhoto, setActivePhoto] = useState<string | null>(null);

  const model = models.find((m) => m.slug === slug || m.id === slug);

  useDocumentMeta({
    title: model
      ? `${model.name} | Models | ZSFilm Production`
      : 'Model Profile | ZSFilm Production',
    description: model
      ? `${model.name} (${model.category}) portfolio presentation at ZSFilm Production, Kolkata.`
      : 'Explore modelling profiles at ZSFilm Production, Kolkata.',
  });

  if (!model) {
    return (
      <div className="min-h-[65vh] bg-[var(--bg-canvas)] flex items-center justify-center px-5 py-20">
        <div className="max-w-md w-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-10 text-center">
          <p className="text-[11px] uppercase tracking-[0.22em] text-[var(--text-muted)] mb-3">
            PROFILE NOT FOUND
          </p>
          <h1 className="font-editorial text-2xl font-black uppercase mb-4">
            This model profile is unavailable.
          </h1>
          <Link
            to="/models"
            className="min-h-[44px] inline-flex items-center gap-2 px-6 py-3 bg-[var(--accent-primary)] text-[var(--accent-text-on-primary)] text-xs font-semibold uppercase tracking-[0.18em]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Models</span>
          </Link>
        </div>
      </div>
    );
  }

  const gallery =
    model.gallery && model.gallery.length > 0 ? model.gallery : [model.coverImage];

  return (
    <div className="bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 py-10 lg:py-16">
        <Link
          to="/models"
          className="inline-flex items-center gap-2 min-h-[44px] text-xs font-semibold uppercase tracking-[0.2em] text-[var(--text-secondary)] hover:text-[var(--accent-primary)] mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>All Models</span>
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <div className="lg:col-span-5">
            <div
              onClick={() => setActivePhoto(model.coverImage)}
              className="aspect-[3/4] bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] overflow-hidden cursor-pointer group"
            >
              <EditorialImage
                src={model.coverImage}
                alt={`${model.name} primary portrait`}
                fallbackTitle={model.name}
                priority
                className="w-full h-full object-cover object-top theme-photo group-hover:scale-[1.03]"
              />
            </div>
          </div>

          <div className="lg:col-span-7 space-y-8">
            <div className="border-b border-[var(--border-subtle)] pb-8">
              <p className="text-xs uppercase tracking-[0.22em] text-[var(--accent-kicker)] mb-3">
                <span>{model.category}</span>
                {model.location && (
                  <>
                    <span aria-hidden="true"> · </span>
                    <span>{model.location}</span>
                  </>
                )}
                {model.isDemo && (
                  <>
                    <span aria-hidden="true"> · </span>
                    <span>Demonstration Profile</span>
                  </>
                )}
              </p>
              <h1 className="font-editorial font-black uppercase text-4xl sm:text-5xl lg:text-6xl tracking-[-0.03em] leading-[0.95]">
                {model.name}
              </h1>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 border-b border-[var(--border-subtle)] pb-8">
              <div>
                <p className="text-[10px] uppercase tracking-[0.22em] text-[var(--text-muted)] mb-1">
                  PRIMARY DIVISION
                </p>
                <p className="font-editorial text-sm font-bold uppercase">{model.category}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-[0.22em] text-[var(--text-muted)] mb-1">
                  EXPERIENCE
                </p>
                <p className="font-editorial text-sm font-bold uppercase">{model.experience}</p>
              </div>
              {model.height && (
                <div>
                  <p className="text-[10px] uppercase tracking-[0.22em] text-[var(--text-muted)] mb-1">
                    STATURE
                  </p>
                  <p className="font-editorial text-sm font-bold uppercase">{model.height}</p>
                </div>
              )}
            </div>

            <div>
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--text-muted)] mb-3">
                BIOGRAPHY
              </h2>
              <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                {model.bio}
              </p>
            </div>

            {model.categories && model.categories.length > 0 && (
              <div>
                <h2 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--text-muted)] mb-2">
                  CATEGORIES
                </h2>
                <p className="text-sm text-[var(--text-primary)] font-medium">
                  {model.categories.join(' · ')}
                </p>
              </div>
            )}

            <div className="pt-2 flex flex-wrap items-center gap-4">
              <Link
                to={`/contact?service=${encodeURIComponent('Model Booking Enquiry')}&subject=${encodeURIComponent(model.name)}`}
                className="min-h-[48px] inline-flex items-center gap-3 px-8 py-4 bg-[var(--accent-primary)] text-[var(--accent-text-on-primary)] text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[var(--accent-hover)] transition-colors"
              >
                <span>Booking Enquiry</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/apply"
                className="min-h-[48px] inline-flex items-center gap-2 px-6 py-4 border border-[var(--border-strong)] text-[var(--text-primary)] text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[var(--accent-primary)] hover:text-white transition-colors"
              >
                <span>Apply as a Model</span>
              </Link>
            </div>
          </div>
        </div>

        <section className="mt-16 lg:mt-20 pt-10 border-t border-[var(--border-subtle)]">
          <div className="flex items-end justify-between mb-8">
            <div>
              <p className="text-[11px] uppercase tracking-[0.24em] text-[var(--accent-kicker)] mb-2">
                PORTFOLIO BOOK
              </p>
              <h2 className="font-editorial text-2xl sm:text-3xl font-black uppercase">
                SELECTED FRAMES
              </h2>
            </div>
            <p className="text-xs text-[var(--text-muted)] tabular-nums">{gallery.length} frames</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {gallery.map((photo, index) => (
              <button
                key={`${photo}-${index}`}
                type="button"
                onClick={() => setActivePhoto(photo)}
                className="group aspect-[3/4] bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] overflow-hidden text-left"
              >
                <EditorialImage
                  src={photo}
                  alt={`${model.name} portfolio frame ${index + 1}`}
                  fallbackTitle={model.name}
                  className="w-full h-full object-cover object-top theme-photo group-hover:scale-105"
                />
              </button>
            ))}
          </div>
        </section>
      </div>

      {activePhoto && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setActivePhoto(null)}
          className="fixed inset-0 z-50 bg-[#080808]/95 flex items-center justify-center p-6"
        >
          <button
            type="button"
            onClick={() => setActivePhoto(null)}
            aria-label="Close photograph preview"
            className="absolute top-6 right-6 w-11 h-11 border border-white/30 text-white flex items-center justify-center hover:bg-white hover:text-[#080808] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          <EditorialImage
            src={activePhoto}
            alt={`${model.name} expanded photograph`}
            className="max-h-[85vh] max-w-[90vw] object-contain theme-photo"
          />
        </div>
      )}
    </div>
  );
}
