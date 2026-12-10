import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, MapPin, MessageCircle } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { useCmsRuntime } from '../context/CmsEditorContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { MEDIA_ASSETS, buildWhatsAppUrl } from '../data/siteSettings';
import {
  EditableCtaLink,
  EditableImage,
  EditableSection,
  EditableText,
} from '../components/cms/EditablePrimitives';

export function CastingPage() {
  const { settings, castings, loadingContent } = useSite();
  const { cms, getOrderedPageSections, isEditor } = useCmsRuntime();

  useDocumentMeta({
    title: cms.seo.casting?.title || 'Casting & Auditions | ZSFilm Production Kolkata',
    description:
      cms.seo.casting?.description ||
      'View verified open casting calls or submit a general modelling enquiry to ZSFilm Production in Kolkata.',
  });

  const waUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Hello ${settings.brandName}! I am enquiring about Casting & Auditions opportunities.`
  );

  const sectionRenderers: Record<string, () => React.ReactNode> = {
    'casting-hero': () => (
      <EditableSection
        key="casting-hero"
        sectionId="casting-hero"
        defaultBgClass="bg-[var(--bg-dark-band)] text-[var(--text-on-dark)]"
        defaultSpacingClass="pt-12 pb-12 sm:pt-16 sm:pb-14 lg:pt-24 lg:pb-20"
        className="border-b border-[var(--border-on-dark)]"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-6">
            <EditableText
              textKey="casting.hero.kicker"
              fallback="CASTING & AUDITIONS"
              label="Casting Kicker"
              as="p"
              className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[var(--text-on-dark-muted)] mb-4"
            />
            <EditableText
              textKey="casting.hero.headline"
              fallback="YOUR NEXT CHAPTER STARTS HERE."
              label="Casting Headline"
              as="h1"
              className="font-editorial font-black uppercase text-4xl sm:text-6xl lg:text-7xl leading-[0.92] tracking-[-0.03em] mb-6"
            />
            <EditableText
              textKey="casting.hero.body"
              fallback="Interested in modelling or building your professional portfolio? Review verified open casting notices below or introduce yourself through our private model application workflow."
              label="Casting Intro"
              as="p"
              className="text-sm sm:text-base text-[var(--text-on-dark-muted)] leading-relaxed max-w-xl mb-8"
            />
            <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 sm:gap-4">
              <EditableCtaLink
                sectionId="casting-hero"
                slot="primary"
                fallbackLabel="Apply Now"
                fallbackLink="/apply"
                className="min-h-[48px] px-7 py-3.5 bg-[var(--accent-primary)] text-[var(--accent-text-on-primary)] text-xs font-bold uppercase tracking-[0.2em] hover:bg-[var(--accent-hover)] transition-colors inline-flex items-center justify-center gap-2"
              >
                {(label) => (
                  <>
                    <span>{label}</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </EditableCtaLink>
              <EditableCtaLink
                sectionId="casting-hero"
                slot="secondary"
                fallbackLabel="Enquire About Casting"
                fallbackLink="/contact?service=Casting+%26+Auditions+Enquiry"
                className="min-h-[48px] px-7 py-3.5 border border-white/35 text-[var(--text-on-dark)] text-xs font-semibold uppercase tracking-[0.2em] hover:bg-white hover:text-[#080808] transition-colors inline-flex items-center justify-center"
              />
              {waUrl && !isEditor && (
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[48px] px-6 py-3.5 border border-white/35 text-white text-xs font-semibold uppercase tracking-[0.2em] hover:bg-white hover:text-[#080808] transition-colors inline-flex items-center justify-center gap-2"
                >
                  <MessageCircle className="w-4 h-4 text-[#25D366]" />
                  <span>WhatsApp</span>
                </a>
              )}
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="aspect-[16/9] overflow-hidden border border-[var(--border-on-dark)] bg-[var(--bg-dark-band-elevated)]">
              <EditableImage
                imageKey="casting.hero.banner"
                fallbackUrl={MEDIA_ASSETS.castingBanner}
                fallbackAlt="High-fashion runway casting studio"
                fallbackTitle="ZSFILM CASTING"
                label="Casting Hero Image"
                priority
                className="w-full h-full theme-photo"
              />
            </div>
          </div>
        </div>
      </EditableSection>
    ),

    'casting-listings': () => (
      <EditableSection
        key="casting-listings"
        sectionId="casting-listings"
        defaultBgClass="bg-[var(--bg-canvas)] text-[var(--text-primary)]"
        defaultSpacingClass="py-14 sm:py-16 lg:py-24"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12">
          <div className="pb-6 border-b border-[var(--border-subtle)] mb-8 sm:mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <EditableText
                textKey="casting.listings.kicker"
                fallback="VERIFIED NOTICES"
                label="Casting Board Kicker"
                as="p"
                className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[var(--accent-kicker)] mb-2"
              />
              <EditableText
                textKey="casting.listings.headline"
                fallback="OPEN CASTING CALLS"
                label="Casting Board Headline"
                as="h2"
                className="font-editorial text-3xl sm:text-4xl font-black uppercase"
              />
            </div>
            <p className="text-xs text-[var(--text-muted)] max-w-md">
              ZSFilm Production publishes only verified notices here and does not guarantee
              selection, employment, or earnings.
            </p>
          </div>

          {loadingContent ? (
            <div className="h-44 bg-[var(--bg-surface-alt)] animate-pulse" />
          ) : castings.length === 0 ? (
            <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 sm:p-10 lg:p-14">
              <p className="font-editorial text-2xl sm:text-3xl font-bold uppercase tracking-tight mb-4">
                No active casting calls at the moment. You can submit a general enquiry.
              </p>
              <p className="text-sm text-[var(--text-secondary)] max-w-xl leading-relaxed mb-8">
                New casting notices are posted directly by our agency team when verified projects
                open. You may still submit your private model application or reach out regarding
                portfolio development.
              </p>
              <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 sm:gap-4">
                <Link
                  to="/contact?service=Casting+%26+Auditions+Enquiry"
                  onClick={(e) => isEditor && e.preventDefault()}
                  className="min-h-[46px] px-7 py-3.5 bg-[var(--accent-primary)] text-[var(--accent-text-on-primary)] text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[var(--accent-hover)] transition-colors inline-flex items-center justify-center"
                >
                  Submit General Enquiry
                </Link>
                <Link
                  to="/apply"
                  onClick={(e) => isEditor && e.preventDefault()}
                  className="min-h-[46px] px-7 py-3.5 border border-[var(--border-strong)] text-[var(--text-primary)] text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[var(--accent-primary)] hover:text-[var(--accent-text-on-primary)] transition-colors inline-flex items-center justify-center"
                >
                  Submit Model Application
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {castings.map((call) => (
                <article
                  key={call.id}
                  className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
                >
                  <div className="lg:col-span-8 space-y-4">
                    <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--text-muted)]">
                      <span className="uppercase tracking-[0.18em] font-semibold text-[var(--accent-kicker)]">
                        {call.category}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>Status: {call.status}</span>
                      {call.location && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5" />
                            {call.location}
                          </span>
                        </>
                      )}
                      {call.deadline && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5" />
                            Deadline: {call.deadline}
                          </span>
                        </>
                      )}
                    </div>

                    <h3 className="font-editorial text-2xl sm:text-3xl font-black uppercase">
                      {call.title}
                    </h3>
                    <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                      {call.description}
                    </p>

                    {call.requirements && (
                      <div className="pt-3 border-t border-[var(--border-subtle)]">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--accent-kicker)] mb-1.5">
                          REQUIREMENTS
                        </p>
                        <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                          {call.requirements}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="lg:col-span-4 flex lg:justify-end items-center">
                    <Link
                      to="/apply"
                      onClick={(e) => isEditor && e.preventDefault()}
                      className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-[var(--accent-primary)] text-[var(--accent-text-on-primary)] text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[var(--accent-hover)] transition-colors"
                    >
                      <span>Apply Now</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </EditableSection>
    ),
  };

  return (
    <div className="bg-[var(--bg-dark-band)] text-[var(--text-on-dark)] min-h-[80vh]">
      {getOrderedPageSections('casting').map((sec) => {
        const render = sectionRenderers[sec.id];
        return render ? render() : null;
      })}
    </div>
  );
}
